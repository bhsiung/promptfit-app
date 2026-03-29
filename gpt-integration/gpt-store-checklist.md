# GPT Store Publishing Checklist

Steps to publish the PromptFit GPT from "Anyone with link" to the GPT Store.

## Prerequisites

- [ ] ChatGPT Plus/Team/Enterprise account
- [ ] Builder Profile completed (Settings → Builder Profile)

## Domain Verification (recommended method)

1. [ ] Go to ChatGPT Settings → Builder Profile
2. [ ] Enter `promptfit.coach` (no https://)
3. [ ] Copy the TXT record OpenAI provides: `openai-domain-verification=dv-xxxxxxxx`
4. [ ] Add TXT record in Cloudflare DNS for `promptfit.coach`
5. [ ] Return to Builder Profile and click Verify
6. [ ] Confirm verification succeeded

## GPT Configuration

7. [ ] Open GPT Editor for PromptFit GPT
8. [ ] Ensure Actions have Privacy Policy URL: `https://promptfit.coach/privacy`
9. [ ] Update conversation starters (see system-prompt.md → Recommended Conversation Starters)
10. [ ] Update system prompt with latest version from this repo

## Publish

11. [ ] Change visibility from "Anyone with a link" → **"Everyone"**
12. [ ] Select category: "Lifestyle" or "Health & Fitness"
13. [ ] Save and wait for automated review (minutes to days)
14. [ ] Verify GPT appears in GPT Store search

## Post-Publish

15. [ ] Test the GPT Store listing link works
16. [ ] Add Store link to promptfit.coach website
17. [ ] Update issue #61 with the published URL
