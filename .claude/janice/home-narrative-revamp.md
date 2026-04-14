# Home page narrative revamp (2026-04-13)

## Problem
Pre-revamp home felt fragmented: howItWorks told the Free/ChatGPT story, then
ValuePillars implied persistent memory (Pro), then pricing was buried at the
bottom. New users couldn't tell which story applied to them.

## New linear arc
1. Hero (unchanged)
2. WhatItIs — one-paragraph framing: AI coach + workout player that talk to each other
3. SampleWorkout — try-now proof, no commitment
4. HowItWorks — relabelled "How Free works", ChatGPT-centric flow
5. ProSection — embedded coach, 4 pillars (knows body, adapts, one-tap, real memory),
   plus the honest "you can DIY with Free + ChatGPT but you'll be tab-switching"
   intro paragraph
6. WhoItsFor (unchanged)
7. PricingSection — now contains a 12-row side-by-side comparison table for scan-readers
8. FAQ
9. TrustSignals — moved to bottom as final reassurance
10. Bottom dual CTA (unchanged)

## Decisions
- ValuePillars standalone removed; pillars folded into ProSection with new copy
- "TrustSignals at bottom" rationale: stats are reassurance, not narrative — they
  belong after the questions are answered, right before the closer CTA
- Comparison table uses textual values ("Yes", "—", "Copy + paste") not icons —
  scan-readers want to read, and "Copy + paste" vs "One tap" tells the Pro story
  better than a checkmark vs an X
- Kept hero exactly as-is per user instruction
- howItWorks.label/heading/subheading rewritten in en to frame the section as
  "How Free works" — Mia will retranslate; old translations remain in place and
  still pass the parity test (only key parity is enforced, not value freshness)

## Files
- client/src/pages/Home.tsx (section order, lazy imports)
- client/src/components/home/WhatItIsSection.tsx (new)
- client/src/components/home/ProSection.tsx (new)
- client/src/components/home/PricingSection.tsx (added ComparisonTable)
- client/src/locales/en/home.json (new keys + howItWorks reframe)
- client/src/locales/{ja,zh-CN,zh-TW}/home.json (en placeholder for new keys)

## i18n completeness
33/33 parity tests green.
