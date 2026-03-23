---
description: Create a GitHub issue with consistent formatting for PromptFit.
---

Create a GitHub issue on `bhsiung/promptfit-app`.

## Arguments

The user will describe the issue. Infer the following from their description:

- **Title**: Short, imperative (e.g., "Add OG meta tags to index.html")
- **Labels**: One or more of: `bug`, `enhancement`, `seo`, `a11y`, `performance`, `geo`, `documentation`
- **Priority**: P0 (blocker), P1 (serious), P2 (minor) — include in body, not title

## Issue body format

Use this template:

```markdown
## Problem

{What's wrong or missing — 1-2 sentences}

## Details

{Specific files, line numbers, and code snippets affected}

## Suggested fix

{Concrete implementation steps}

## Priority

{P0/P1/P2} — {one-line justification}
```

## Steps

1. **Draft** the issue title and body from the user's description
2. **Show** the draft to the user for review (unless they said to just create it)
3. **Create** using:
   ```bash
   gh issue create --repo bhsiung/promptfit-app \
     --title "the title" \
     --label "label1,label2" \
     --body "$(cat <<'EOF'
   issue body here
   EOF
   )"
   ```
4. **Report** the issue URL back to the user

## Notes

- Always check `gh issue list` first to avoid duplicates
- Group related small fixes into a single issue when appropriate
- Reference specific file paths and line numbers when possible
