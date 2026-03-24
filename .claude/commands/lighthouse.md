---
description: Run PageSpeed Insights (Lighthouse) against promptfit.coach and report scores.
---

Run Google PageSpeed Insights against the live site and report results.

## What to do

1. Read the PSI API key from `.dev.vars` (line starting with `PSI_API_KEY=`)
2. Run the PSI check using this bash command:

```bash
PSI_KEY=$(grep PSI_API_KEY .dev.vars | cut -d= -f2 | tr -d ' "'"'"'')
curl -s "https://www.googleapis.com/pagespeedonline/v5/runPagespeed?url=https://promptfit.coach/&strategy=mobile&category=performance&category=accessibility&category=best-practices&category=seo&key=${PSI_KEY}" -o /tmp/psi-latest.json
```

3. Parse the results with:

```bash
node -e "
const r = require('/tmp/psi-latest.json');
if (r.error) { console.error('PSI Error:', r.error.message); process.exit(1); }
const cats = r.lighthouseResult.categories;
const scores = {};
for (const [k,v] of Object.entries(cats)) scores[k] = Math.round(v.score * 100);
console.log(JSON.stringify(scores, null, 2));

const fails = [];
const audits = r.lighthouseResult.audits;
for (const [id, a] of Object.entries(audits)) {
  if (a.score !== null && a.score < 1 && a.scoreDisplayMode === 'numeric') {
    fails.push({ id, score: a.score, display: a.displayValue || '', title: a.title });
  }
}
fails.sort((a,b) => a.score - b.score);
if (fails.length) {
  console.log('\nFailing audits:');
  fails.forEach(f => console.log('  ' + f.id + ': ' + f.display + ' (score: ' + Math.round(f.score*100) + ')'));
}

const any90 = Object.entries(scores).filter(([,s]) => s < 90);
if (any90.length) {
  console.log('\n⚠️  Below 90:', any90.map(([k,s]) => k + '=' + s).join(', '));
  process.exit(1);
} else {
  console.log('\n✅ All scores ≥ 90');
}
"
```

4. Present the scores in a table. If any category is below 90, flag it with ⚠️.
5. List the top 3 failing audits with their scores and what to fix.

## Arguments

If the user passes a URL argument (e.g., `/lighthouse https://promptfit.coach/library`), use that URL instead of the default homepage.
