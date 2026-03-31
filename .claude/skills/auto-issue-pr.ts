#!/usr/bin/env npx tsx
/**
 * auto-issue-pr — Create/update GitHub PRs for production issues
 * Deduplicates using search-key to avoid PR bloat
 *
 * Usage:
 *   npx tsx auto-issue-pr.ts --type tts_conflict --title "..." --severity high --search-key "tts-zh" ...
 */

import { execSync } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

interface IssueOptions {
  type: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  searchKey: string;
  description?: string;
  data?: Record<string, any>;
  dashboardUrl?: string;
  dryRun?: boolean;
}

interface IssueResult {
  action: 'created' | 'updated' | 'reopened' | 'duplicate' | 'dry-run';
  pr_number?: number;
  url?: string;
  message: string;
  timestamp: string;
}

// Parse CLI arguments
function parseArgs(): IssueOptions {
  const args = process.argv.slice(2);
  const opts: any = { data: {} };

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--type') opts.type = args[++i];
    else if (arg === '--title') opts.title = args[++i];
    else if (arg === '--severity') opts.severity = args[++i];
    else if (arg === '--search-key') opts.searchKey = args[++i];
    else if (arg === '--description') opts.description = args[++i];
    else if (arg === '--data') {
      try {
        opts.data = JSON.parse(args[++i]);
      } catch (e) {
        console.error('Invalid JSON in --data:', e);
        process.exit(1);
      }
    }
    else if (arg === '--dashboard-url') opts.dashboardUrl = args[++i];
    else if (arg === '--dry-run') opts.dryRun = true;
  }

  if (!opts.type || !opts.title || !opts.severity || !opts.searchKey) {
    console.error('Required args: --type --title --severity --search-key');
    process.exit(1);
  }

  return opts as IssueOptions;
}

// Find existing PRs with this search-key
function findExistingPR(searchKey: string): { number: number; state: 'open' | 'closed'; closedAt?: string } | null {
  try {
    const output = execSync(
      `gh pr list --search "label:auto-issue-${searchKey}" --state all --json number,state,closedAt`,
      { encoding: 'utf8' }
    );
    const prs = JSON.parse(output);
    if (prs.length > 0) {
      const pr = prs[0];
      return { number: pr.number, state: pr.state, closedAt: pr.closedAt };
    }
  } catch (e) {
    // No PRs found or gh not available
  }
  return null;
}

// Create new PR
function createPR(opts: IssueOptions): IssueResult {
  const timestamp = new Date().toISOString();
  const branchName = `auto/${opts.type}-${Date.now()}`;
  const title = `[AUTO-${opts.severity.toUpperCase()}] ${opts.type} — ${opts.title}`;

  const body = buildPRBody(opts, timestamp);

  try {
    if (opts.dryRun) {
      return {
        action: 'dry-run',
        message: `Would create PR: "${title}"`,
        timestamp,
      };
    }

    // Create branch from main
    execSync(`git checkout -b ${branchName} origin/main`, { stdio: 'ignore' });

    // Create a marker file to show PR was auto-generated
    const markerFile = `.auto-issues/${opts.type}-${opts.searchKey}.json`;
    const markerDir = path.dirname(markerFile);
    if (!fs.existsSync(markerDir)) fs.mkdirSync(markerDir, { recursive: true });
    fs.writeFileSync(markerFile, JSON.stringify({ timestamp, searchKey: opts.searchKey, type: opts.type }, null, 2));

    // Commit and push
    execSync(`git add ${markerFile}`);
    execSync(`git commit -m "Auto-issue: ${opts.type} — ${opts.title}"`);
    execSync(`git push origin ${branchName}`);

    // Create PR
    const prOutput = execSync(
      `gh pr create --title "${title}" --body "${body.replace(/"/g, '\\"')}" --label auto-issue --label auto-issue-${opts.searchKey} --label severity-${opts.severity} --label type-${opts.type}`,
      { encoding: 'utf8' }
    );

    const prUrl = prOutput.trim();
    const prNumber = parseInt(prUrl.split('/').pop() || '0');

    return {
      action: 'created',
      pr_number: prNumber,
      url: prUrl,
      message: `Created PR #${prNumber} for ${opts.type}. Severity: ${opts.severity}`,
      timestamp,
    };
  } catch (e) {
    console.error('Failed to create PR:', e);
    process.exit(1);
  }
}

// Update existing PR with comment
function updatePR(prNumber: number, opts: IssueOptions): IssueResult {
  const timestamp = new Date().toISOString();
  const comment = `## Update — ${timestamp}\n\n${buildCommentBody(opts)}`;

  try {
    if (opts.dryRun) {
      return {
        action: 'dry-run',
        pr_number: prNumber,
        message: `Would comment on PR #${prNumber}`,
        timestamp,
      };
    }

    execSync(`gh pr comment ${prNumber} --body "${comment.replace(/"/g, '\\"')}"`, { stdio: 'ignore' });

    return {
      action: 'updated',
      pr_number: prNumber,
      url: `https://github.com/bhsiung/promptfit-app/pull/${prNumber}`,
      message: `Updated PR #${prNumber} with latest findings`,
      timestamp,
    };
  } catch (e) {
    console.error('Failed to update PR:', e);
    process.exit(1);
  }
}

// Reopen closed PR
function reopenPR(prNumber: number, opts: IssueOptions): IssueResult {
  const timestamp = new Date().toISOString();

  try {
    if (opts.dryRun) {
      return {
        action: 'dry-run',
        pr_number: prNumber,
        message: `Would reopen PR #${prNumber}`,
        timestamp,
      };
    }

    execSync(`gh pr reopen ${prNumber}`, { stdio: 'ignore' });
    const comment = `## Issue Recurred — ${timestamp}\n\n${buildCommentBody(opts)}`;
    execSync(`gh pr comment ${prNumber} --body "${comment.replace(/"/g, '\\"')}"`, { stdio: 'ignore' });

    return {
      action: 'reopened',
      pr_number: prNumber,
      url: `https://github.com/bhsiung/promptfit-app/pull/${prNumber}`,
      message: `Reopened PR #${prNumber} — issue recurred`,
      timestamp,
    };
  } catch (e) {
    console.error('Failed to reopen PR:', e);
    process.exit(1);
  }
}

// Build PR body
function buildPRBody(opts: IssueOptions, timestamp: string): string {
  return `
## 🚨 Production Issue Auto-Report

**Type:** \`${opts.type}\`
**Severity:** **${opts.severity.toUpperCase()}**
**Detected:** ${timestamp}
**Search Key:** \`${opts.searchKey}\`

## Summary
${opts.description || opts.title}

## Diagnostic Data
\`\`\`json
${JSON.stringify(opts.data, null, 2)}
\`\`\`

${opts.dashboardUrl ? `## Dashboard\n[View in monitoring](${opts.dashboardUrl})` : ''}

---
_This PR was auto-generated by cron job. Review findings and close when resolved._
_If this issue recurs within 24h, a comment will be added. After 24h, a new PR will be created._
`;
}

// Build comment body
function buildCommentBody(opts: IssueOptions): string {
  return `
**Diagnostic Data:**
\`\`\`json
${JSON.stringify(opts.data, null, 2)}
\`\`\`

${opts.dashboardUrl ? `[View in monitoring](${opts.dashboardUrl})` : ''}
`;
}

// Main
async function main() {
  const opts = parseArgs();

  // Check if PR already exists
  const existing = findExistingPR(opts.searchKey);

  let result: IssueResult;

  if (!existing) {
    // Create new PR
    result = createPR(opts);
  } else if (existing.state === 'open') {
    // Update existing open PR
    result = updatePR(existing.number, opts);
  } else if (existing.closedAt) {
    // Check if recently closed (< 24h)
    const closedTime = new Date(existing.closedAt).getTime();
    const now = Date.now();
    const hoursSinceClosed = (now - closedTime) / (1000 * 60 * 60);

    if (hoursSinceClosed < 24) {
      // Reopen
      result = reopenPR(existing.number, opts);
    } else {
      // Create new PR (issue resolved and stale)
      result = createPR(opts);
    }
  } else {
    result = { action: 'duplicate', message: 'Issue already exists', timestamp: new Date().toISOString() };
  }

  console.log(JSON.stringify(result, null, 2));
  process.exit(0);
}

main().catch(e => {
  console.error('Fatal error:', e);
  process.exit(1);
});
