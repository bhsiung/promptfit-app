//! animation-migrate — copy exercise animation frames into promptfit-app
//!
//! Naming convention (input files must match):
//!   animation_{exercise_id}_{bilateral|left|right}_stage{n}_f{n}.png
//!
//! Usage:
//!   animation-migrate [OPTIONS] <file1> [file2 ...]
//!   animation-migrate [OPTIONS] --from <dir>
//!
//! Options:
//!   --dest  <dir>    Destination dir  [default: client/public/images/exercises]
//!   --stage <n>      Only copy files from stage N (e.g. --stage 3)
//!   --from  <dir>    Scan all matching files in source directory
//!   --dry-run        Preview without copying
//!   --help           Show this message

use std::collections::BTreeMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::process;

// ─── Parsed frame metadata ────────────────────────────────────────────────────

#[derive(Debug)]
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

// ─── Tests ───────────────────────────────────────────────────────────────────

#[cfg(test)]
mod tests {
    use super::*;

    // ── split_last ────────────────────────────────────────────────────────────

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

    // ── parse_filename — valid bilateral ─────────────────────────────────────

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
        let f = parse_filename(Path::new("animation_mountain_climber_bilateral_stage2_f2.png")).unwrap();
        assert_eq!(f.exercise_id, "mountain_climber");
        assert_eq!(f.lateral, "bilateral");
        assert_eq!(f.stage, 2);
        assert_eq!(f.frame, 2);
    }

    // ── parse_filename — valid unilateral ─────────────────────────────────────

    #[test]
    fn parse_unilateral_left() {
        let f = parse_filename(Path::new("animation_reverse_lunge_left_stage3_f3.png")).unwrap();
        assert_eq!(f.exercise_id, "reverse_lunge");
        assert_eq!(f.lateral, "left");
        assert_eq!(f.stage, 3);
        assert_eq!(f.frame, 3);
    }

    #[test]
    fn parse_unilateral_right() {
        let f = parse_filename(Path::new("animation_reverse_lunge_right_stage3_f4.png")).unwrap();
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

    // ── parse_filename — invalid inputs ──────────────────────────────────────

    #[test]
    fn parse_missing_animation_prefix() {
        assert!(parse_filename(Path::new("dead_bug_bilateral_stage3_f1.png")).is_none());
    }

    #[test]
    fn parse_wrong_extension() {
        assert!(parse_filename(Path::new("animation_dead_bug_bilateral_stage3_f1.jpg")).is_none());
    }

    #[test]
    fn parse_unknown_lateral() {
        // "center" is not a valid lateral type
        assert!(parse_filename(Path::new("animation_dead_bug_center_stage3_f1.png")).is_none());
    }

    #[test]
    fn parse_non_numeric_stage() {
        assert!(parse_filename(Path::new("animation_dead_bug_bilateral_stageX_f1.png")).is_none());
    }

    #[test]
    fn parse_non_numeric_frame() {
        assert!(parse_filename(Path::new("animation_dead_bug_bilateral_stage3_fa.png")).is_none());
    }

    #[test]
    fn parse_attempt_suffix_rejected() {
        // Old iteration files like _f2_attempt4 should not match
        assert!(parse_filename(Path::new(
            "animation_dead_bug_bilateral_stage2_f2_attempt4.png"
        ))
        .is_none());
    }
}

// ─── CLI arg parsing ──────────────────────────────────────────────────────────

struct Opts {
    dest: PathBuf,
    stage_filter: Option<u32>,
    from_dir: Option<PathBuf>,
    dry_run: bool,
    inputs: Vec<PathBuf>,
}

fn parse_args() -> Opts {
    let args: Vec<String> = std::env::args().skip(1).collect();

    if args.is_empty() || args.iter().any(|a| a == "--help") {
        print_help();
        process::exit(0);
    }

    let mut opts = Opts {
        dest: PathBuf::from("client/public/images/exercises"),
        stage_filter: None,
        from_dir: None,
        dry_run: false,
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
            "--dry-run" => {
                opts.dry_run = true;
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
        "animation-migrate — copy exercise animation frames into promptfit-app\n\
         \n\
         USAGE:\n\
         \x20 animation-migrate [OPTIONS] <file1> [file2 ...]\n\
         \x20 animation-migrate [OPTIONS] --from <dir>\n\
         \n\
         OPTIONS:\n\
         \x20 --dest  <dir>    Destination  [default: client/public/images/exercises]\n\
         \x20 --stage <n>      Only copy files from stage N\n\
         \x20 --from  <dir>    Scan all matching files in source directory\n\
         \x20 --dry-run        Preview without copying\n\
         \x20 --help           Show this message\n\
         \n\
         EXAMPLES:\n\
         \x20 # Copy all stage-3 frames from promptfit-internal\n\
         \x20 animation-migrate --stage 3 \\\n\
         \x20   --from ../promptfit-internal/client/public/images/exercises\n\
         \n\
         \x20 # Dry-run first\n\
         \x20 animation-migrate --dry-run --stage 3 \\\n\
         \x20   --from ../promptfit-internal/client/public/images/exercises\n\
         \n\
         \x20 # Specific files\n\
         \x20 animation-migrate animation_dead_bug_bilateral_stage3_f3.png"
    );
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

    // Resolve destination (may not exist yet)
    let dest_dir = if opts.dest.is_absolute() {
        opts.dest.clone()
    } else {
        std::env::current_dir().unwrap().join(&opts.dest)
    };

    if !opts.dry_run {
        fs::create_dir_all(&dest_dir).unwrap_or_else(|e| {
            eprintln!("Cannot create destination {}: {e}", dest_dir.display());
            process::exit(1);
        });
    }

    // Process files
    let mut copied: Vec<Frame> = Vec::new();
    let mut skipped_stage: Vec<String> = Vec::new();
    let mut invalid: Vec<String> = Vec::new();

    for src in sources {
        let src = if src.is_absolute() {
            src
        } else {
            std::env::current_dir().unwrap().join(&src)
        };

        match parse_filename(&src) {
            None => {
                invalid.push(src.file_name().unwrap_or_default().to_string_lossy().into_owned());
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
                if !opts.dry_run {
                    let dest_path = dest_dir.join(&frame.basename);
                    fs::copy(&src, &dest_path).unwrap_or_else(|e| {
                        eprintln!("Failed to copy {}: {e}", frame.basename);
                        process::exit(1);
                    });
                }
                copied.push(frame);
            }
        }
    }

    // ── Report ────────────────────────────────────────────────────────────────
    let tag = if opts.dry_run { "[dry-run] " } else { "" };

    if !invalid.is_empty() {
        println!("\n⚠️  Skipped (name doesn't match convention):");
        for f in &invalid {
            println!("   {f}");
        }
    }

    if !skipped_stage.is_empty() {
        println!("\n⏭  Skipped (stage filter):");
        for f in &skipped_stage {
            println!("   {f}");
        }
    }

    if copied.is_empty() {
        println!("\nNothing to copy.");
        return;
    }

    // Group by exercise/lateral for summary
    let mut by_exercise: BTreeMap<String, Vec<u32>> = BTreeMap::new();
    for f in &copied {
        by_exercise
            .entry(format!("{}/{}", f.exercise_id, f.lateral))
            .or_default()
            .push(f.frame);
    }
    for frames in by_exercise.values_mut() {
        frames.sort_unstable();
    }

    println!(
        "\n{}✅ Copied {} file(s) → {}\n",
        tag,
        copied.len(),
        dest_dir.display()
    );
    for (key, frames) in &by_exercise {
        let frame_list: Vec<String> = frames.iter().map(|n| n.to_string()).collect();
        println!("   {}  frames [{}]", key, frame_list.join(", "));
    }

    // ── imageAssets.ts hint ───────────────────────────────────────────────────
    println!("\n─── imageAssets.ts entries to add/verify ─────────────────────────\n");

    let mut entries: BTreeMap<String, (String, String, Vec<(u32, String)>)> = BTreeMap::new();
    for f in &copied {
        let key = format!("{}__{}", f.exercise_id, f.lateral);
        entries
            .entry(key)
            .or_insert_with(|| (f.exercise_id.clone(), f.lateral.clone(), Vec::new()))
            .2
            .push((f.frame, f.basename.clone()));
    }
    for (_, _, frames) in entries.values_mut() {
        frames.sort_unstable_by_key(|(n, _)| *n);
    }

    for (_, (exercise_id, lateral, frames)) in &entries {
        if lateral == "bilateral" {
            println!("  {exercise_id}: {{");
            for (n, basename) in frames {
                println!("    frame{n}: placeholderSet('/images/exercises/{basename}'),");
            }
            println!("  }},\n");
        } else {
            println!("  // {exercise_id} — {lateral}");
            for (n, basename) in frames {
                println!("    frame{n}: placeholderSet('/images/exercises/{basename}'),");
            }
            println!();
        }
    }
}
