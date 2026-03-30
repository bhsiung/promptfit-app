import { describe, it, expect } from 'vitest';
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const ROOT = path.resolve(__dirname, '../../..');

/**
 * Scan TSX files for likely hardcoded English strings.
 * Returns array of {file, line, text} for each suspicious string found.
 */
function findHardcodedStrings(): Array<{ file: string; line: number; text: string }> {
  const results: Array<{ file: string; line: number; text: string }> = [];

  // Files to scan — pages and components (skip Proto pages, test files)
  const output = execSync(
    `find client/src/pages client/src/components -name "*.tsx" | grep -v Proto | grep -v test | grep -v Showcase | grep -v Compiler`,
    { cwd: ROOT, encoding: 'utf8' }
  ).trim();

  const files = output.split('\n').filter(Boolean);

  // Patterns that indicate hardcoded English in JSX:
  // 1. >{English text}< (text between JSX tags)
  // 2. >"English text"< (quoted text in JSX)
  // But we need to exclude:
  // - CSS/style values
  // - className strings
  // - import/export statements
  // - Comments
  // - aria-label (we'll check these separately)
  // - Technical strings (URLs, IDs, CSS selectors)

  const HARDCODED_PATTERNS = [
    // Common hardcoded English labels found during i18n work
    />\s*(?:Loading|Start|Browse|Try|Skip|Preview|Submit|Send|Cancel|Close|Save|Delete|Edit|Back|Next|Previous)\s*</,
    />\s*(?:Exercise|Workout|Program|Library|Coach|Trainer|Equipment|Primary|Secondary|Category)\s*</,
    />\s*(?:Free|Beginner|Intermediate|Advanced|None)\s*</,
    />\s*(?:Error|Warning|Success|Info|Not Found|Invalid)\b[^{]*</,
    // Quoted strings that look like user-facing text (3+ words)
    /[{=]\s*['"](?:[A-Z][a-z]+\s){2,}[A-Za-z]+['"]/,
  ];

  // Known safe patterns to ignore
  const SAFE_PATTERNS = [
    /style\s*=/, /className/, /import /, /export /, /\/\//, /console\./,
    /data-testid/, /aria-/, /key=/, /type=/, /role=/, /\.test\./,
    /fontFamily/, /animation/, /transition/, /background/, /border/,
    /src=/, /href=/, /alt=/, /id=/, /name=/, /placeholder/,
    /^\s*\*/, /^\s*\/\*/, // JSDoc comments
  ];

  for (const relFile of files) {
    const filePath = path.join(ROOT, relFile);
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');

    lines.forEach((line, i) => {
      // Skip lines that are clearly not user-facing
      if (SAFE_PATTERNS.some(p => p.test(line))) return;

      for (const pattern of HARDCODED_PATTERNS) {
        if (pattern.test(line)) {
          results.push({ file: relFile, line: i + 1, text: line.trim() });
          break; // one match per line is enough
        }
      }
    });
  }

  return results;
}

describe('Hardcoded English string scanner', () => {
  it('no hardcoded English strings in pages and components', () => {
    const findings = findHardcodedStrings();

    if (findings.length > 0) {
      const report = findings
        .map(f => `  ${f.file}:${f.line}: ${f.text}`)
        .join('\n');

      expect.fail(
        `Found ${findings.length} likely hardcoded English strings:\n${report}\n\n` +
        `These should use useTranslation() hooks instead of hardcoded text.`
      );
    }
  });
});
