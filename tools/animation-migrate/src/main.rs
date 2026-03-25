//! animation-migrate — deploy exercise animation frames into promptfit-app
//!
//! Drop-in replacement for deploy_to_app.py.
//!
//! Naming convention (input files must match):
//!   animation_{exercise_id}_{bilateral|left|right}_stage{n}_f{n}.png
//!
//! Usage:
//!   animation-migrate [OPTIONS] <file1> [file2 ...]
//!   animation-migrate [OPTIONS] --from <dir>
//!
//! Options:
//!   --dest  <dir>    Destination dir  [default: assets/exercises]
//!   --stage <n>      Only copy files from stage N (e.g. --stage 3)
//!   --from  <dir>    Scan all matching files in source directory
//!   --apply          Actually execute changes (default is dry-run)
//!   --dry-run        Explicit dry-run (backward-compat no-op, same as default)
//!   --app-root <dir> Path to promptfit-app root [default: auto-detect]
//!   --help           Show this message

use regex::Regex;
use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::{self, Command};

// ─── Parsed frame metadata ────────────────────────────────────────────────────

#[derive(Debug, Clone)]
struct Frame {
    exercise_id: String,
    lateral: String, // "bilateral" | "left" | "right"
    stage: u32,
    frame: u32,
    basename: String,
}

/// Parse a filename matching:
///   animation_{exercise_id}_{bilateral|left|right}_stage{n}_f{n}.png
fn parse_filename(path: &Path) -> Option<Frame> {
    let basename = path.file_name()?.to_str()?;

    let stem = basename.strip_prefix("animation_")?.strip_suffix(".png")?;

    // Split from the right: `_f{n}` → `_stage{n}` → `_(bilateral|left|right)`
    let (rest, frame_str) = split_last(stem, "_f")?;
    let frame: u32 = frame_str.parse().ok()?;

    let (rest, stage_str) = split_last(rest, "_stage")?;
    let stage: u32 = stage_str.parse().ok()?;

    let lateral = ["_bilateral", "_left", "_right"]
        .iter()
        .find(|&&suffix| rest.ends_with(suffix))?
        .trim_start_matches('_');

    let exercise_id = rest[..rest.len() - lateral.len() - 1].to_string();

    Some(Frame {
        exercise_id,
        lateral: lateral.to_string(),
        stage,
        frame,
        basename: basename.to_string(),
    })
}

/// Split on the *last* occurrence of `sep`, returning (before, after).
fn split_last<'a>(s: &'a str, sep: &str) -> Option<(&'a str, &'a str)> {
    let pos = s.rfind(sep)?;
    Some((&s[..pos], &s[pos + sep.len()..]))
}

// ─── Anchor constants ────────────────────────────────────────────────────────

const BILATERAL_ANCHOR: &str =
    "  // ─── DEPLOY_ANCHOR ─────────────────────────────────────────────────────────";
const UNILATERAL_ANCHOR: &str =
    "  // ─── UNILATERAL_DEPLOY_ANCHOR ──────────────────────────────────────────────";
const EXTRA_FRAMES_ANCHOR: &str =
    "  // ─── EXTRA_FRAMES_DEPLOY_ANCHOR ──────────────────────────────────────────────";

// ─── Exercise deploy plan ────────────────────────────────────────────────────

#[derive(Debug, Clone, PartialEq)]
enum ExerciseKind {
    Bilateral,
    Unilateral,
}

#[derive(Debug, Clone)]
struct ExerciseDeployPlan {
    exercise_id: String,
    kind: ExerciseKind,
    /// All frames grouped by lateral, sorted by frame number
    frames: Vec<Frame>,
    /// Max frame number across all laterals
    max_frame: u32,
}

impl ExerciseDeployPlan {
    /// Get frames for a specific lateral
    fn frames_for(&self, lateral: &str) -> Vec<&Frame> {
        self.frames.iter().filter(|f| f.lateral == lateral).collect()
    }

    /// Check if there are extra frames (f3+)
    fn has_extra_frames(&self) -> bool {
        self.max_frame > 2
    }

    /// Get extra frames (f3+) for a lateral
    fn extra_frames_for(&self, lateral: &str) -> Vec<&Frame> {
        self.frames
            .iter()
            .filter(|f| f.lateral == lateral && f.frame > 2)
            .collect()
    }

    /// Count total extra frames
    fn extra_frame_count(&self) -> usize {
        self.frames.iter().filter(|f| f.frame > 2).count()
    }

    /// All basenames to copy (deduplicated)
    fn all_basenames(&self) -> Vec<&str> {
        self.frames.iter().map(|f| f.basename.as_str()).collect()
    }
}

/// Group parsed frames into per-exercise deploy plans.
fn group_frames(frames: Vec<Frame>) -> Vec<ExerciseDeployPlan> {
    let mut by_exercise: BTreeMap<String, Vec<Frame>> = BTreeMap::new();
    for f in frames {
        by_exercise
            .entry(f.exercise_id.clone())
            .or_default()
            .push(f);
    }

    let mut plans = Vec::new();
    for (exercise_id, mut frames) in by_exercise {
        frames.sort_by(|a, b| a.lateral.cmp(&b.lateral).then(a.frame.cmp(&b.frame)));

        let has_left = frames.iter().any(|f| f.lateral == "left");
        let has_right = frames.iter().any(|f| f.lateral == "right");
        let kind = if has_left || has_right {
            ExerciseKind::Unilateral
        } else {
            ExerciseKind::Bilateral
        };

        let max_frame = frames.iter().map(|f| f.frame).max().unwrap_or(0);

        plans.push(ExerciseDeployPlan {
            exercise_id,
            kind,
            frames,
            max_frame,
        });
    }
    plans
}

// ─── TS file analysis ────────────────────────────────────────────────────────

struct TsAnalysis {
    in_bilateral: bool,
    in_unilateral: bool,
    in_extra_frames: bool,
    has_animation: bool,
    has_unilateral_flag: bool,
}

fn analyze_exercise(
    exercise_id: &str,
    assets_content: &str,
    exercises_content: &str,
) -> TsAnalysis {
    TsAnalysis {
        in_bilateral: is_in_bilateral(exercise_id, assets_content),
        in_unilateral: is_in_unilateral(exercise_id, assets_content),
        in_extra_frames: is_in_extra_frames(exercise_id, assets_content),
        has_animation: has_flag(exercise_id, "hasAnimation", exercises_content),
        has_unilateral_flag: has_flag(exercise_id, "unilateral", exercises_content),
    }
}

fn is_in_bilateral(exercise_id: &str, content: &str) -> bool {
    // Match exercise_id at start of line (with leading whitespace) followed by colon
    // But NOT inside UNILATERAL_REAL or EXTRA_FRAMES sections
    let re = Regex::new(&format!(
        r"(?m)^\s+{}\s*:",
        regex::escape(exercise_id)
    ))
    .unwrap();

    // Find the BILATERAL_REAL section boundaries
    if let Some(bilateral_start) = content.find("BILATERAL_REAL") {
        if let Some(anchor_pos) = content.find(BILATERAL_ANCHOR) {
            let section = &content[bilateral_start..anchor_pos];
            return re.is_match(section);
        }
    }
    false
}

fn is_in_unilateral(exercise_id: &str, content: &str) -> bool {
    let re = Regex::new(&format!(
        r"(?m)^\s+{}\s*:",
        regex::escape(exercise_id)
    ))
    .unwrap();

    if let Some(uni_start) = content.find("UNILATERAL_REAL") {
        if let Some(anchor_pos) = content.find(UNILATERAL_ANCHOR) {
            let section = &content[uni_start..anchor_pos];
            return re.is_match(section);
        }
    }
    false
}

fn is_in_extra_frames(exercise_id: &str, content: &str) -> bool {
    let re = Regex::new(&format!(
        r"(?m)^\s+{}\s*:",
        regex::escape(exercise_id)
    ))
    .unwrap();

    if let Some(extra_start) = content.find("EXTRA_FRAMES") {
        if let Some(anchor_pos) = content.find(EXTRA_FRAMES_ANCHOR) {
            // Find the actual EXTRA_FRAMES definition (the const, not just any mention)
            let section = &content[extra_start..anchor_pos];
            return re.is_match(section);
        }
    }
    false
}

fn has_flag(exercise_id: &str, flag: &str, content: &str) -> bool {
    // Find the exercise block starting from exercise_id: '{id}' up to the next exercise_id: or end of array
    let start_re = Regex::new(&format!(
        r"exercise_id:\s*'{}'",
        regex::escape(exercise_id),
    ))
    .unwrap();

    if let Some(start_match) = start_re.find(content) {
        let after = &content[start_match.start()..];
        // Find the end of this exercise block (next `exercise_id:` or closing `];`)
        let block_end = Regex::new(r"\n\s*\},?\s*\n")
            .unwrap()
            .find(after)
            .map(|m| m.end())
            .unwrap_or(after.len());
        let block = &after[..block_end];
        let flag_re = Regex::new(&format!(r"{}:\s*true", regex::escape(flag))).unwrap();
        return flag_re.is_match(block);
    }
    false
}

// ─── TS editing helpers ──────────────────────────────────────────────────────

fn build_bilateral_entry(exercise_id: &str) -> String {
    let pad_len = if exercise_id.len() < 25 {
        25 - exercise_id.len()
    } else {
        1
    };
    let pad = " ".repeat(pad_len);
    format!("  {exercise_id}:{pad}bilateralPair('{exercise_id}'),")
}

fn build_unilateral_entry(exercise_id: &str) -> String {
    let pad_len = if exercise_id.len() < 25 {
        25 - exercise_id.len()
    } else {
        1
    };
    let pad = " ".repeat(pad_len);
    format!(
        "  {exercise_id}:{pad}{{ left: unilateralSidePair('{exercise_id}', 'left'),    right: unilateralSidePair('{exercise_id}', 'right') }},",
    )
}

fn build_extra_frames_entry(plan: &ExerciseDeployPlan) -> Option<String> {
    if !plan.has_extra_frames() {
        return None;
    }

    match plan.kind {
        ExerciseKind::Bilateral => {
            let extras = plan.extra_frames_for("bilateral");
            if extras.is_empty() {
                return None;
            }
            let mut lines = Vec::new();
            lines.push(format!("  {}: {{", plan.exercise_id));
            lines.push("    neutral: [".to_string());
            for f in &extras {
                lines.push(format!(
                    "      localSet('{}', 'bilateral', {}),",
                    plan.exercise_id, f.frame
                ));
            }
            lines.push("    ],".to_string());
            lines.push("  },".to_string());
            Some(lines.join("\n"))
        }
        ExerciseKind::Unilateral => {
            let left_extras = plan.extra_frames_for("left");
            let right_extras = plan.extra_frames_for("right");
            if left_extras.is_empty() && right_extras.is_empty() {
                return None;
            }
            let mut lines = Vec::new();
            lines.push(format!("  {}: {{", plan.exercise_id));
            if !left_extras.is_empty() {
                lines.push("    left: [".to_string());
                for f in &left_extras {
                    lines.push(format!(
                        "      localSet('{}', 'left', {}),",
                        plan.exercise_id, f.frame
                    ));
                }
                lines.push("    ],".to_string());
            }
            if !right_extras.is_empty() {
                lines.push("    right: [".to_string());
                for f in &right_extras {
                    lines.push(format!(
                        "      localSet('{}', 'right', {}),",
                        plan.exercise_id, f.frame
                    ));
                }
                lines.push("    ],".to_string());
            }
            lines.push("  },".to_string());
            Some(lines.join("\n"))
        }
    }
}

fn insert_before_anchor(content: &str, anchor: &str, entries: &[String]) -> String {
    if entries.is_empty() {
        return content.to_string();
    }
    let block = entries.join("\n") + "\n" + anchor;
    content.replacen(anchor, &block, 1)
}

fn remove_from_bilateral(exercise_id: &str, content: &str) -> String {
    let re = Regex::new(&format!(
        r"\n\s+{}\s*:\s*[^\n]+",
        regex::escape(exercise_id)
    ))
    .unwrap();
    // Only remove within BILATERAL_REAL section
    if let Some(start) = content.find("BILATERAL_REAL") {
        if let Some(anchor_pos) = content.find(BILATERAL_ANCHOR) {
            let section = &content[start..anchor_pos];
            if let Some(m) = re.find(section) {
                let abs_start = start + m.start();
                let abs_end = start + m.end();
                let mut result = String::with_capacity(content.len());
                result.push_str(&content[..abs_start]);
                result.push_str(&content[abs_end..]);
                return result;
            }
        }
    }
    eprintln!("  WARNING: could not remove {exercise_id} from BILATERAL_REAL");
    content.to_string()
}

fn set_exercise_flag(exercise_id: &str, flag: &str, content: &str) -> String {
    // Try flipping false → true first
    let re_flip = Regex::new(&format!(
        r"(?s)(exercise_id:\s*'{}'.*?{}:\s*)false",
        regex::escape(exercise_id),
        regex::escape(flag),
    ))
    .unwrap();

    if let Some(caps) = re_flip.captures(content) {
        let full_match = caps.get(0).unwrap();
        let prefix = caps.get(1).unwrap();
        let mut result = String::with_capacity(content.len());
        result.push_str(&content[..prefix.end()]);
        result.push_str("true");
        result.push_str(&content[full_match.end()..]);
        return result;
    }

    // Field doesn't exist — insert after hasAnimation: true
    let re_insert = Regex::new(&format!(
        r"(?s)(exercise_id:\s*'{}'.*?hasAnimation:\s*true,)",
        regex::escape(exercise_id),
    ))
    .unwrap();

    if let Some(caps) = re_insert.captures(content) {
        let m = caps.get(1).unwrap();
        let mut result = String::with_capacity(content.len() + 30);
        result.push_str(&content[..m.end()]);
        result.push_str(&format!(" {flag}: true,"));
        result.push_str(&content[m.end()..]);
        return result;
    }

    eprintln!("  WARNING: could not set {flag} for {exercise_id} in exercises.ts");
    content.to_string()
}

// ─── CLI arg parsing ─────────────────────────────────────────────────────────

struct Opts {
    dest: PathBuf,
    stage_filter: Option<u32>,
    from_dir: Option<PathBuf>,
    apply: bool,
    app_root: Option<PathBuf>,
    inputs: Vec<PathBuf>,
}

fn parse_args() -> Opts {
    let args: Vec<String> = std::env::args().skip(1).collect();

    if args.is_empty() || args.iter().any(|a| a == "--help") {
        print_help();
        process::exit(0);
    }

    let mut opts = Opts {
        dest: PathBuf::from("assets/exercises"),
        stage_filter: None,
        from_dir: None,
        apply: false,
        app_root: None,
        inputs: Vec::new(),
    };

    let mut i = 0;
    while i < args.len() {
        match args[i].as_str() {
            "--dest" => {
                i += 1;
                opts.dest = PathBuf::from(&args[i]);
            }
            "--stage" => {
                i += 1;
                opts.stage_filter = Some(args[i].parse().unwrap_or_else(|_| {
                    eprintln!("--stage requires a number");
                    process::exit(1);
                }));
            }
            "--from" => {
                i += 1;
                opts.from_dir = Some(PathBuf::from(&args[i]));
            }
            "--apply" => {
                opts.apply = true;
            }
            "--dry-run" => {
                // backward-compat no-op (dry-run is already the default)
            }
            "--app-root" => {
                i += 1;
                opts.app_root = Some(PathBuf::from(&args[i]));
            }
            arg if arg.starts_with("--") => {
                eprintln!("Unknown option: {arg}");
                process::exit(1);
            }
            _ => {
                opts.inputs.push(PathBuf::from(&args[i]));
            }
        }
        i += 1;
    }

    opts
}

fn print_help() {
    println!(
        "animation-migrate — deploy exercise animation frames into promptfit-app\n\
         \n\
         USAGE:\n\
         \x20 animation-migrate [OPTIONS] <file1> [file2 ...]\n\
         \x20 animation-migrate [OPTIONS] --from <dir>\n\
         \n\
         OPTIONS:\n\
         \x20 --dest  <dir>      Destination  [default: assets/exercises]\n\
         \x20 --stage <n>        Only copy files from stage N\n\
         \x20 --from  <dir>      Scan all matching files in source directory\n\
         \x20 --apply            Execute changes (default is dry-run)\n\
         \x20 --dry-run          Explicit dry-run (backward-compat, same as default)\n\
         \x20 --app-root <dir>   Path to promptfit-app root [default: auto-detect]\n\
         \x20 --help             Show this message\n\
         \n\
         EXAMPLES:\n\
         \x20 # Dry-run preview (default)\n\
         \x20 animation-migrate --stage 3 \\\n\
         \x20   --from ../promptfit-internal/client/public/images/exercises\n\
         \n\
         \x20 # Actually apply changes\n\
         \x20 animation-migrate --apply --stage 3 \\\n\
         \x20   --from ../promptfit-internal/client/public/images/exercises\n\
         \n\
         \x20 # Specific files\n\
         \x20 animation-migrate --apply animation_dead_bug_bilateral_stage3_f3.png"
    );
}

/// Detect the promptfit-app root directory.
/// Tries: --app-root flag, then walks up from CWD looking for tools/resize-frames.mjs.
fn detect_app_root(explicit: Option<&Path>) -> PathBuf {
    if let Some(root) = explicit {
        let root = if root.is_absolute() {
            root.to_path_buf()
        } else {
            std::env::current_dir().unwrap().join(root)
        };
        if root.join("client/src/lib/imageAssets.ts").exists() {
            return root;
        }
        eprintln!(
            "ERROR: --app-root {} does not contain client/src/lib/imageAssets.ts",
            root.display()
        );
        process::exit(1);
    }

    // Walk up from CWD
    let mut dir = std::env::current_dir().unwrap();
    loop {
        if dir.join("tools/resize-frames.mjs").exists()
            && dir.join("client/src/lib/imageAssets.ts").exists()
        {
            return dir;
        }
        if !dir.pop() {
            break;
        }
    }

    // Fallback: ~/promptfit-app
    let home = dirs_fallback();
    let fallback = home.join("promptfit-app");
    if fallback.join("client/src/lib/imageAssets.ts").exists() {
        return fallback;
    }

    eprintln!("ERROR: Cannot detect promptfit-app root. Use --app-root <dir>.");
    process::exit(1);
}

fn dirs_fallback() -> PathBuf {
    std::env::var("HOME")
        .map(PathBuf::from)
        .unwrap_or_else(|_| PathBuf::from("/tmp"))
}

// ─── Tests ───────────────────────────────────────────────────────────────────

#[cfg(test)]
mod tests {
    use super::*;

    // ── split_last ──────────────────────────────────────────────────────────

    #[test]
    fn split_last_basic() {
        assert_eq!(split_last("foo_stage3_f1", "_f"), Some(("foo_stage3", "1")));
    }

    #[test]
    fn split_last_picks_rightmost() {
        // "_f" appears twice — should split on the last one
        assert_eq!(split_last("a_f2_stage3_f4", "_f"), Some(("a_f2_stage3", "4")));
    }

    #[test]
    fn split_last_missing_sep() {
        assert_eq!(split_last("no_separator_here", "_f"), None);
    }

    // ── parse_filename — valid bilateral ─────────────────────────────────

    #[test]
    fn parse_bilateral_2_frames() {
        let f = parse_filename(Path::new("animation_dead_bug_bilateral_stage3_f1.png")).unwrap();
        assert_eq!(f.exercise_id, "dead_bug");
        assert_eq!(f.lateral, "bilateral");
        assert_eq!(f.stage, 3);
        assert_eq!(f.frame, 1);
        assert_eq!(f.basename, "animation_dead_bug_bilateral_stage3_f1.png");
    }

    #[test]
    fn parse_bilateral_4th_frame() {
        let f = parse_filename(Path::new("animation_dead_bug_bilateral_stage3_f4.png")).unwrap();
        assert_eq!(f.frame, 4);
        assert_eq!(f.exercise_id, "dead_bug");
        assert_eq!(f.lateral, "bilateral");
    }

    #[test]
    fn parse_bilateral_multi_word_id() {
        let f = parse_filename(Path::new(
            "animation_mountain_climber_bilateral_stage2_f2.png",
        ))
        .unwrap();
        assert_eq!(f.exercise_id, "mountain_climber");
        assert_eq!(f.lateral, "bilateral");
        assert_eq!(f.stage, 2);
        assert_eq!(f.frame, 2);
    }

    // ── parse_filename — valid unilateral ────────────────────────────────

    #[test]
    fn parse_unilateral_left() {
        let f =
            parse_filename(Path::new("animation_reverse_lunge_left_stage3_f3.png")).unwrap();
        assert_eq!(f.exercise_id, "reverse_lunge");
        assert_eq!(f.lateral, "left");
        assert_eq!(f.stage, 3);
        assert_eq!(f.frame, 3);
    }

    #[test]
    fn parse_unilateral_right() {
        let f =
            parse_filename(Path::new("animation_reverse_lunge_right_stage3_f4.png")).unwrap();
        assert_eq!(f.exercise_id, "reverse_lunge");
        assert_eq!(f.lateral, "right");
        assert_eq!(f.frame, 4);
    }

    #[test]
    fn parse_full_path_strips_to_basename() {
        let f = parse_filename(Path::new(
            "/some/long/path/animation_squat_jump_bilateral_stage3_f2.png",
        ))
        .unwrap();
        assert_eq!(f.exercise_id, "squat_jump");
        assert_eq!(f.frame, 2);
        assert_eq!(f.basename, "animation_squat_jump_bilateral_stage3_f2.png");
    }

    // ── parse_filename — invalid inputs ──────────────────────────────────

    #[test]
    fn parse_missing_animation_prefix() {
        assert!(parse_filename(Path::new("dead_bug_bilateral_stage3_f1.png")).is_none());
    }

    #[test]
    fn parse_wrong_extension() {
        assert!(
            parse_filename(Path::new("animation_dead_bug_bilateral_stage3_f1.jpg")).is_none()
        );
    }

    #[test]
    fn parse_unknown_lateral() {
        assert!(
            parse_filename(Path::new("animation_dead_bug_center_stage3_f1.png")).is_none()
        );
    }

    #[test]
    fn parse_non_numeric_stage() {
        assert!(
            parse_filename(Path::new("animation_dead_bug_bilateral_stageX_f1.png")).is_none()
        );
    }

    #[test]
    fn parse_non_numeric_frame() {
        assert!(
            parse_filename(Path::new("animation_dead_bug_bilateral_stage3_fa.png")).is_none()
        );
    }

    #[test]
    fn parse_attempt_suffix_rejected() {
        assert!(parse_filename(Path::new(
            "animation_dead_bug_bilateral_stage2_f2_attempt4.png"
        ))
        .is_none());
    }

    // ── group_frames ─────────────────────────────────────────────────────

    #[test]
    fn group_bilateral_exercise() {
        let frames = vec![
            make_frame("chin_up", "bilateral", 3, 1),
            make_frame("chin_up", "bilateral", 3, 2),
        ];
        let plans = group_frames(frames);
        assert_eq!(plans.len(), 1);
        assert_eq!(plans[0].exercise_id, "chin_up");
        assert_eq!(plans[0].kind, ExerciseKind::Bilateral);
        assert_eq!(plans[0].max_frame, 2);
        assert!(!plans[0].has_extra_frames());
    }

    #[test]
    fn group_unilateral_exercise() {
        let frames = vec![
            make_frame("kb_snatch", "left", 3, 1),
            make_frame("kb_snatch", "left", 3, 2),
            make_frame("kb_snatch", "right", 3, 1),
            make_frame("kb_snatch", "right", 3, 2),
        ];
        let plans = group_frames(frames);
        assert_eq!(plans.len(), 1);
        assert_eq!(plans[0].exercise_id, "kb_snatch");
        assert_eq!(plans[0].kind, ExerciseKind::Unilateral);
        assert_eq!(plans[0].max_frame, 2);
    }

    #[test]
    fn group_bilateral_with_extra_frames() {
        let frames = vec![
            make_frame("burpee", "bilateral", 3, 1),
            make_frame("burpee", "bilateral", 3, 2),
            make_frame("burpee", "bilateral", 3, 3),
            make_frame("burpee", "bilateral", 3, 4),
            make_frame("burpee", "bilateral", 3, 5),
        ];
        let plans = group_frames(frames);
        assert_eq!(plans.len(), 1);
        assert_eq!(plans[0].max_frame, 5);
        assert!(plans[0].has_extra_frames());
        assert_eq!(plans[0].extra_frame_count(), 3);
        assert_eq!(plans[0].extra_frames_for("bilateral").len(), 3);
    }

    #[test]
    fn group_multiple_exercises() {
        let frames = vec![
            make_frame("chin_up", "bilateral", 3, 1),
            make_frame("chin_up", "bilateral", 3, 2),
            make_frame("plank", "bilateral", 3, 1),
            make_frame("plank", "bilateral", 3, 2),
        ];
        let plans = group_frames(frames);
        assert_eq!(plans.len(), 2);
        assert_eq!(plans[0].exercise_id, "chin_up");
        assert_eq!(plans[1].exercise_id, "plank");
    }

    // ── TS analysis ──────────────────────────────────────────────────────

    fn sample_assets() -> String {
        r#"const BILATERAL_REAL: Record<string, ExerciseFramePair> = {
  chin_up:                     bilateralPair('chin_up'),
  plank:                       bilateralPair('plank'),
  // ─── DEPLOY_ANCHOR ─────────────────────────────────────────────────────────
};
const UNILATERAL_REAL: Record<string, { left: ExerciseFramePair; right: ExerciseFramePair }> = {
  kb_snatch:                { left: unilateralSidePair('kb_snatch', 'left'),    right: unilateralSidePair('kb_snatch', 'right') },
  // ─── UNILATERAL_DEPLOY_ANCHOR ──────────────────────────────────────────────
};
const EXTRA_FRAMES: Record<string, {}> = {
  burpee: {
    neutral: [
      localSet('burpee', 'bilateral', 3),
    ],
  },
  // ─── EXTRA_FRAMES_DEPLOY_ANCHOR ──────────────────────────────────────────────
};"#
            .to_string()
    }

    fn sample_exercises() -> String {
        r#"export const EXERCISES: ExerciseInfo[] = [
  {
    exercise_id: 'chin_up', name: 'Chin-Up', category: 'pull', met: 4.5,
    hasAnimation: true,
  },
  {
    exercise_id: 'db_row', name: 'DB Row', category: 'pull', met: 4.0,
    hasAnimation: false,
  },
  {
    exercise_id: 'kb_snatch', name: 'KB Snatch', category: 'conditioning', met: 7.0,
    hasAnimation: true, unilateral: true,
  },
];"#
        .to_string()
    }

    #[test]
    fn detect_existing_bilateral() {
        let assets = sample_assets();
        assert!(is_in_bilateral("chin_up", &assets));
        assert!(is_in_bilateral("plank", &assets));
        assert!(!is_in_bilateral("db_row", &assets));
        assert!(!is_in_bilateral("kb_snatch", &assets)); // in unilateral, not bilateral
    }

    #[test]
    fn detect_existing_unilateral() {
        let assets = sample_assets();
        assert!(is_in_unilateral("kb_snatch", &assets));
        assert!(!is_in_unilateral("chin_up", &assets));
    }

    #[test]
    fn detect_existing_extra_frames() {
        let assets = sample_assets();
        assert!(is_in_extra_frames("burpee", &assets));
        assert!(!is_in_extra_frames("chin_up", &assets));
    }

    #[test]
    fn detect_has_animation_flag() {
        let exercises = sample_exercises();
        assert!(has_flag("chin_up", "hasAnimation", &exercises));
        assert!(!has_flag("db_row", "hasAnimation", &exercises));
    }

    #[test]
    fn detect_unilateral_flag() {
        let exercises = sample_exercises();
        assert!(has_flag("kb_snatch", "unilateral", &exercises));
        assert!(!has_flag("chin_up", "unilateral", &exercises));
    }

    // ── TS editing ───────────────────────────────────────────────────────

    #[test]
    fn insert_bilateral_before_anchor() {
        let content = sample_assets();
        let entry = build_bilateral_entry("db_row");
        let result = insert_before_anchor(&content, BILATERAL_ANCHOR, &[entry]);
        assert!(result.contains("db_row:"));
        assert!(result.contains("bilateralPair('db_row')"));
        // Entry appears before anchor
        let entry_pos = result.find("db_row:").unwrap();
        let anchor_pos = result.find(BILATERAL_ANCHOR).unwrap();
        assert!(entry_pos < anchor_pos);
    }

    #[test]
    fn insert_unilateral_before_anchor() {
        let content = sample_assets();
        let entry = build_unilateral_entry("single_arm_db_row");
        let result = insert_before_anchor(&content, UNILATERAL_ANCHOR, &[entry]);
        assert!(result.contains("single_arm_db_row:"));
        assert!(result.contains("unilateralSidePair('single_arm_db_row', 'left')"));
    }

    #[test]
    fn remove_bilateral_entry() {
        let content = sample_assets();
        assert!(is_in_bilateral("plank", &content));
        let result = remove_from_bilateral("plank", &content);
        assert!(!is_in_bilateral("plank", &result));
        // Other entries still there
        assert!(is_in_bilateral("chin_up", &result));
    }

    #[test]
    fn set_has_animation_false_to_true() {
        let exercises = sample_exercises();
        assert!(!has_flag("db_row", "hasAnimation", &exercises));
        let result = set_exercise_flag("db_row", "hasAnimation", &exercises);
        assert!(has_flag("db_row", "hasAnimation", &result));
    }

    #[test]
    fn set_unilateral_flag_insert() {
        let exercises = sample_exercises();
        // chin_up has hasAnimation: true but no unilateral flag
        let result = set_exercise_flag("chin_up", "unilateral", &exercises);
        assert!(has_flag("chin_up", "unilateral", &result));
    }

    #[test]
    fn build_extra_frames_bilateral() {
        let frames = vec![
            make_frame("burpee", "bilateral", 3, 1),
            make_frame("burpee", "bilateral", 3, 2),
            make_frame("burpee", "bilateral", 3, 3),
            make_frame("burpee", "bilateral", 3, 4),
            make_frame("burpee", "bilateral", 3, 5),
        ];
        let plans = group_frames(frames);
        let entry = build_extra_frames_entry(&plans[0]).unwrap();
        assert!(entry.contains("localSet('burpee', 'bilateral', 3)"));
        assert!(entry.contains("localSet('burpee', 'bilateral', 4)"));
        assert!(entry.contains("localSet('burpee', 'bilateral', 5)"));
        assert!(entry.contains("neutral:"));
    }

    #[test]
    fn build_extra_frames_unilateral() {
        let frames = vec![
            make_frame("reverse_lunge", "left", 3, 1),
            make_frame("reverse_lunge", "left", 3, 2),
            make_frame("reverse_lunge", "left", 3, 3),
            make_frame("reverse_lunge", "right", 3, 1),
            make_frame("reverse_lunge", "right", 3, 2),
            make_frame("reverse_lunge", "right", 3, 3),
        ];
        let plans = group_frames(frames);
        let entry = build_extra_frames_entry(&plans[0]).unwrap();
        assert!(entry.contains("localSet('reverse_lunge', 'left', 3)"));
        assert!(entry.contains("localSet('reverse_lunge', 'right', 3)"));
        assert!(entry.contains("left:"));
        assert!(entry.contains("right:"));
    }

    // ── Test helpers ─────────────────────────────────────────────────────

    fn make_frame(exercise_id: &str, lateral: &str, stage: u32, frame: u32) -> Frame {
        Frame {
            exercise_id: exercise_id.to_string(),
            lateral: lateral.to_string(),
            stage,
            frame,
            basename: format!(
                "animation_{exercise_id}_{lateral}_stage{stage}_f{frame}.png"
            ),
        }
    }
}

// ─── Main ─────────────────────────────────────────────────────────────────────

fn main() {
    let opts = parse_args();

    // Collect source paths
    let mut sources: Vec<PathBuf> = opts.inputs.clone();

    if let Some(dir) = &opts.from_dir {
        let dir = dir.canonicalize().unwrap_or_else(|_| {
            eprintln!("Source directory not found: {}", dir.display());
            process::exit(1);
        });
        let entries = fs::read_dir(&dir).unwrap_or_else(|e| {
            eprintln!("Cannot read {}: {e}", dir.display());
            process::exit(1);
        });
        for entry in entries.flatten() {
            let path = entry.path();
            if path.extension().and_then(|e| e.to_str()) == Some("png") {
                sources.push(path);
            }
        }
    }

    if sources.is_empty() {
        eprintln!("No input files. Pass file paths or use --from <dir>.");
        process::exit(1);
    }

    // Detect app root
    let app_root = detect_app_root(opts.app_root.as_deref());
    let dest_dir = if opts.dest.is_absolute() {
        opts.dest.clone()
    } else {
        app_root.join(&opts.dest)
    };
    let image_assets_path = app_root.join("client/src/lib/imageAssets.ts");
    let exercises_ts_path = app_root.join("client/src/lib/exercises.ts");

    // Parse and filter frames
    let mut parsed_frames: Vec<Frame> = Vec::new();
    let mut skipped_stage: Vec<String> = Vec::new();
    let mut invalid: Vec<String> = Vec::new();
    let mut source_paths: BTreeMap<String, PathBuf> = BTreeMap::new(); // basename → source path

    for src in sources {
        let src = if src.is_absolute() {
            src
        } else {
            std::env::current_dir().unwrap().join(&src)
        };

        match parse_filename(&src) {
            None => {
                invalid.push(
                    src.file_name()
                        .unwrap_or_default()
                        .to_string_lossy()
                        .into_owned(),
                );
            }
            Some(frame) => {
                if let Some(f) = opts.stage_filter {
                    if frame.stage != f {
                        skipped_stage.push(format!(
                            "{}  (stage {}, want {})",
                            frame.basename, frame.stage, f
                        ));
                        continue;
                    }
                }
                source_paths.insert(frame.basename.clone(), src);
                parsed_frames.push(frame);
            }
        }
    }

    // Report skipped/invalid
    if !invalid.is_empty() {
        println!("\nSkipped (name doesn't match convention):");
        for f in &invalid {
            println!("   {f}");
        }
    }

    if !skipped_stage.is_empty() {
        println!("\nSkipped (stage filter):");
        for f in &skipped_stage {
            println!("   {f}");
        }
    }

    if parsed_frames.is_empty() {
        println!("\nNothing to deploy.");
        return;
    }

    // Group into exercise plans
    let plans = group_frames(parsed_frames);

    // Read TS files for analysis
    let assets_content = fs::read_to_string(&image_assets_path).unwrap_or_else(|e| {
        eprintln!(
            "Cannot read {}: {e}",
            image_assets_path.display()
        );
        process::exit(1);
    });
    let exercises_content = fs::read_to_string(&exercises_ts_path).unwrap_or_else(|e| {
        eprintln!(
            "Cannot read {}: {e}",
            exercises_ts_path.display()
        );
        process::exit(1);
    });

    // Analyze and print plan
    let prefix = if opts.apply { "" } else { "DRY RUN -- " };
    println!(
        "\n{prefix}Plan for {} exercise(s):\n",
        plans.len()
    );

    struct ActionPlan {
        plan: ExerciseDeployPlan,
        analysis: TsAnalysis,
    }

    let mut actions: Vec<ActionPlan> = Vec::new();

    for plan in plans {
        let analysis = analyze_exercise(&plan.exercise_id, &assets_content, &exercises_content);

        let extra_count = plan.extra_frame_count();
        let extra_suffix = if extra_count > 0 {
            format!(", +{extra_count} extra frame(s)")
        } else {
            String::new()
        };

        let kind_str = match plan.kind {
            ExerciseKind::Bilateral => "bilateral",
            ExerciseKind::Unilateral => "unilateral",
        };
        println!(
            "  {} ({kind_str}{extra_suffix})",
            plan.exercise_id
        );

        // Print files to copy
        for basename in plan.all_basenames() {
            let extra_tag = if parse_filename(Path::new(basename))
                .map(|f| f.frame > 2)
                .unwrap_or(false)
            {
                "  [extra]"
            } else {
                ""
            };
            println!("    copy -> {basename}{extra_tag}");
        }

        // imageAssets.ts status
        let already_done = match plan.kind {
            ExerciseKind::Bilateral => analysis.in_bilateral,
            ExerciseKind::Unilateral => analysis.in_unilateral,
        };

        if already_done {
            println!("    imageAssets.ts: already exists (skip)");
        } else if plan.kind == ExerciseKind::Unilateral && analysis.in_bilateral {
            println!("    imageAssets.ts: MOVE from BILATERAL_REAL -> UNILATERAL_REAL");
        } else if plan.kind == ExerciseKind::Unilateral {
            println!("    imageAssets.ts: ADD to UNILATERAL_REAL");
        } else {
            println!("    imageAssets.ts: ADD to BILATERAL_REAL");
        }

        if extra_count > 0 {
            let extra_status = if analysis.in_extra_frames {
                "already exists"
            } else {
                "ADD to EXTRA_FRAMES"
            };
            println!("    imageAssets.ts: EXTRA_FRAMES {extra_status}");
        }

        // exercises.ts status
        let anim_status = if analysis.has_animation {
            "already true"
        } else {
            "SET true"
        };
        print!("    exercises.ts  : hasAnimation {anim_status}");
        if plan.kind == ExerciseKind::Unilateral {
            let uni_status = if analysis.has_unilateral_flag {
                ", unilateral already true"
            } else {
                ", unilateral SET true"
            };
            print!("{uni_status}");
        }
        println!();

        actions.push(ActionPlan { plan, analysis });
    }

    if !opts.apply {
        println!("\nAfter --apply, will also run resize-frames.mjs to generate WebP variants.");
        println!("Run with --apply to execute.");
        return;
    }

    // ─── Apply ───────────────────────────────────────────────────────────────

    // Create destination directory
    fs::create_dir_all(&dest_dir).unwrap_or_else(|e| {
        eprintln!("Cannot create destination {}: {e}", dest_dir.display());
        process::exit(1);
    });

    let mut assets_content = assets_content;
    let mut exercises_content = exercises_content;
    let mut bilateral_entries: Vec<String> = Vec::new();
    let mut unilateral_entries: Vec<String> = Vec::new();
    let mut extra_frames_entries: Vec<String> = Vec::new();
    let mut exercise_ids_to_resize: Vec<String> = Vec::new();

    println!();

    for action in &actions {
        let plan = &action.plan;
        let analysis = &action.analysis;
        let eid = &plan.exercise_id;

        // 1. Copy PNGs
        for frame in &plan.frames {
            if let Some(src_path) = source_paths.get(&frame.basename) {
                let dest_path = dest_dir.join(&frame.basename);
                fs::copy(src_path, &dest_path).unwrap_or_else(|e| {
                    eprintln!("Failed to copy {}: {e}", frame.basename);
                    process::exit(1);
                });
                let extra_tag = if frame.frame > 2 { "  [extra]" } else { "" };
                println!("  Copied {}{extra_tag}", frame.basename);
            }
        }

        // 2. imageAssets.ts entries
        let already_done = match plan.kind {
            ExerciseKind::Bilateral => analysis.in_bilateral,
            ExerciseKind::Unilateral => analysis.in_unilateral,
        };

        if !already_done {
            match plan.kind {
                ExerciseKind::Unilateral => {
                    if analysis.in_bilateral {
                        assets_content = remove_from_bilateral(eid, &assets_content);
                    }
                    unilateral_entries.push(build_unilateral_entry(eid));
                }
                ExerciseKind::Bilateral => {
                    bilateral_entries.push(build_bilateral_entry(eid));
                }
            }
        }

        // 2b. EXTRA_FRAMES
        if !analysis.in_extra_frames {
            if let Some(entry) = build_extra_frames_entry(plan) {
                extra_frames_entries.push(entry);
            }
        }

        // 3. exercises.ts flags
        if !analysis.has_animation {
            exercises_content = set_exercise_flag(eid, "hasAnimation", &exercises_content);
        }
        if plan.kind == ExerciseKind::Unilateral && !analysis.has_unilateral_flag {
            exercises_content = set_exercise_flag(eid, "unilateral", &exercises_content);
        }

        exercise_ids_to_resize.push(eid.clone());
    }

    // 4. Insert entries into imageAssets.ts
    assets_content =
        insert_before_anchor(&assets_content, BILATERAL_ANCHOR, &bilateral_entries);
    assets_content =
        insert_before_anchor(&assets_content, UNILATERAL_ANCHOR, &unilateral_entries);
    assets_content = insert_before_anchor(
        &assets_content,
        EXTRA_FRAMES_ANCHOR,
        &extra_frames_entries,
    );

    fs::write(&image_assets_path, &assets_content).unwrap_or_else(|e| {
        eprintln!("Failed to write {}: {e}", image_assets_path.display());
        process::exit(1);
    });
    fs::write(&exercises_ts_path, &exercises_content).unwrap_or_else(|e| {
        eprintln!("Failed to write {}: {e}", exercises_ts_path.display());
        process::exit(1);
    });

    let total_main = bilateral_entries.len() + unilateral_entries.len();
    println!(
        "\nUpdated imageAssets.ts ({total_main} main entries, {} extra-frames entries added)",
        extra_frames_entries.len()
    );
    println!("Updated exercises.ts");

    // 5. Run resize-frames.mjs for each exercise
    exercise_ids_to_resize.sort();
    exercise_ids_to_resize.dedup();
    println!(
        "\nGenerating WebP variants for {} exercise(s)...",
        exercise_ids_to_resize.len()
    );

    for eid in &exercise_ids_to_resize {
        let result = Command::new("node")
            .args(["tools/resize-frames.mjs", "--force", eid])
            .current_dir(&app_root)
            .output();

        match result {
            Ok(output) => {
                if !output.status.success() {
                    let stderr = String::from_utf8_lossy(&output.stderr);
                    eprintln!("  ERROR resizing {eid}: {}", stderr.trim());
                } else {
                    let stdout = String::from_utf8_lossy(&output.stdout);
                    for line in stdout.lines() {
                        let trimmed = line.trim();
                        if !trimmed.is_empty() {
                            println!("  {trimmed}");
                        }
                    }
                }
            }
            Err(e) => {
                eprintln!("  ERROR running resize-frames.mjs for {eid}: {e}");
            }
        }
    }

    println!("\nDone!");
}
