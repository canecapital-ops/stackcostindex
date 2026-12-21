# StackCostIndex (`stackcostindex.com`)

**Entity:** Cane Capital LLC  
**Niche:** AI Workflow Automation, Voice Agents, LLM APIs & Managed Cloud Cost Comparator  
**Framework:** Astro 5 Static Site Export (Zero Cloudflare anywhere)  
**Verified Pricing Date:** December 20, 2026

## Live Architecture & Zero-Cloudflare Stack
- **Domain & DNS:** Porkbun (`stackcostindex.com`; verified backups: `cloudtcoindex.com`, `workflowcostindex.com`)
- **Repository:** GitHub
- **Hosting & SSL:** Vercel (free tier) or GitHub Pages
- **Indexing:** Google Search Console + Bing Webmaster Tools / IndexNow

## Local Development & Verification
```bash
npm install
npm run dev        # Local preview
npm run build      # Static build to dist/
npm run validate   # Full data, math, route, JSON-LD, link & compliance suite
```

## Deploying to Vercel or GitHub Pages
1. Push this repository to GitHub.
2. **Vercel:** Import repo, Framework Preset `Astro`, Build Command `npm run build`, Output Directory `dist`, attach custom domain `stackcostindex.com` via Porkbun DNS A/CNAME records.
3. **GitHub Pages (alt):** Enable Pages via GitHub Actions uploading `dist/`, add `CNAME` record at Porkbun.
4. Submit `https://stackcostindex.com/sitemap.xml` to Google Search Console and Bing Webmaster Tools.

## Turning On Affiliate Tracking (Day 2)
Edit `data/affiliates.json` and replace `"trackingUrl": null` with each approved affiliate program link (Make, ElevenLabs, Kinsta, Cloudways, WP Engine). Outbound buttons automatically append page-level SubID tags (`<pageSlug>_<placement>`) for conversion attribution.

## Nightly Publishing Routine (1 Page / Night)
1. Add verified primary-source rate cards to `data/vendors/*.json` with updated `lastVerifiedDate`.
2. Append the new calculator entry to `data/calculators/catalog.json`.
3. Add the matching Astro route under `src/pages/<slug>.astro` and config in `CalculatorPage.astro`.
4. Run `npm run build && npm run validate`, commit, and push to trigger automatic deploy.
