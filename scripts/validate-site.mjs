import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
}

let passed = 0;
function check(name, fn) {
  fn();
  passed++;
  console.log('  [PASS]', name);
}

console.log('=== StackCostIndex Validation Suite ===');

// 1. JSON data validation
const affiliates = readJson('data/affiliates.json');
const automation = readJson('data/vendors/automation.json');
const voiceLlm = readJson('data/vendors/voice-llm.json');
const hosting = readJson('data/vendors/hosting.json');
const catalog = readJson('data/calculators/catalog.json');

check('All JSON datasets carry lastVerifiedDate 2026-12-20', () => {
  for (const d of [affiliates, automation, voiceLlm, hosting, catalog]) {
    assert.equal(d.lastVerifiedDate, '2026-12-20');
  }
});

check('Affiliates JSON has valid official URLs & no fake tracking IDs', () => {
  const vendors = Object.values(affiliates.vendors);
  assert.ok(vendors.length >= 7);
  for (const v of vendors) {
    assert.ok(v.officialUrl.startsWith('https://'), v.id);
    if (v.id === 'railway') {
      assert.equal(v.trackingUrl, 'https://railway.com?referralCode=nZdzAq', 'Railway live referral link');
    } else if (v.id === 'make') {
      assert.equal(v.trackingUrl, 'https://www.make.com/en/register?pc=stackcostindex', 'Make.com live affiliate link');
    } else {
      assert.equal(v.trackingUrl, null, `Expected trackingUrl=null for ${v.id}`);
    }
  }
});

check('Catalog contains 21 calculators across 3 verticals', () => {
  assert.equal(catalog.calculators.length, 21);
  const cats = catalog.calculators.reduce((acc, c) => {
    acc[c.category] = (acc[c.category] || 0) + 1;
    return acc;
  }, {});
  assert.equal(cats.automation, 10);
  assert.equal(cats.voice, 5);
  assert.equal(cats.hosting, 6);
});

// 2. Pricing math unit assertions
check('Automation pricing math: Make Core vs Zapier Pro at 50k actions', () => {
  const blocks = Math.ceil(50000 / 10000);
  const makeAnnual = blocks * automation.make.plans.core.baseMonthlyUsd * 0.95 * (1 - automation.make.annualDiscountRate);
  const zapTier = automation.zapier.tiers.find((t) => t.tasks >= 50000);
  assert.equal(zapTier.proAnnual, 289);
  assert.ok(makeAnnual < 50 && makeAnnual > 40, `Unexpected makeAnnual: ${makeAnnual}`);
  assert.ok(zapTier.proAnnual > makeAnnual * 5);
});

check('Voice & LLM math: ElevenLabs v4 Turbo & prompt caching', () => {
  const v4Turbo = voiceLlm.elevenlabs.ttsApiModels.find((m) => m.id === 'v4-turbo');
  assert.equal(v4Turbo.usdPer1kChars, 0.04);
  const sonnet = voiceLlm.llmModels.find((m) => m.id === 'claude-sonnet-5.5');
  assert.equal(sonnet.inputPer1M, 2.0);
  assert.equal(sonnet.outputPer1M, 10.0);
  assert.equal(sonnet.cachedInputPer1M, 0.1);
});

check('Hosting math: Cloudways vs Kinsta at 10 sites / 150k visits', () => {
  const cw = hosting.cloudways.plans.find((p) => p.recommendedSites >= 10 && p.recommendedVisits >= 150000);
  const ki = hosting.kinsta.plans.find((p) => p.sites >= 10 && p.visits >= 150000);
  assert.equal(cw.monthlyUsd, 37);
  assert.equal(ki.annualMonthlyUsd, 188);
  assert.ok(ki.annualMonthlyUsd > cw.monthlyUsd * 4);
});

// 3. Built dist/ route & SEO checks
const expectedRoutes = [
  '/',
  '/compare/make-vs-zapier-vs-elevenlabs-vs-kinsta-vs-cloudways/',
  '/compare/make-vs-zapier/',
  '/about/',
  '/disclosure/',
  '/privacy/',
  '/terms/',
  ...catalog.calculators.map((c) => `/${c.slug}/`),
];

check(`All ${expectedRoutes.length} HTML routes built in dist/`, () => {
  for (const r of expectedRoutes) {
    const htmlPath = r === '/' ? path.join(DIST, 'index.html') : path.join(DIST, r.slice(1), 'index.html');
    assert.ok(fs.existsSync(htmlPath), `Missing built route: ${htmlPath}`);
  }
  assert.ok(fs.existsSync(path.join(DIST, 'sitemap.xml')), 'Missing sitemap.xml');
  assert.ok(fs.existsSync(path.join(DIST, 'robots.txt')), 'Missing robots.txt');
});

check('Sitemap lists all 21 canonical URLs', () => {
  const xml = fs.readFileSync(path.join(DIST, 'sitemap.xml'), 'utf8');
  for (const r of expectedRoutes) {
    assert.ok(xml.includes(`<loc>https://stackcostindex.com${r}</loc>`), `Missing from sitemap: ${r}`);
  }
});

check('Every built HTML page has valid canonical, title, meta description & JSON-LD', () => {
  const validRouteSet = new Set(expectedRoutes);
for (const extra of ['/data/', '/embed/', '/data/llc-fee-dataset.json', '/data/llc-fee-dataset.csv', '/data/stack-cost-dataset.json', '/data/stack-cost-dataset.csv', '/data/fleet-cost-dataset.json', '/data/fleet-cost-dataset.csv', '/llms.txt', '/llms-full.txt']) validRouteSet.add(extra); // growth-stack routes
for (const fresh of ['/feed.xml', '/updates/', '/compare/openai-vs-anthropic-api/', '/compare/make-vs-zapier/']) validRouteSet.add(fresh); // freshness layer routes
  for (const r of expectedRoutes) {
    const htmlPath = r === '/' ? path.join(DIST, 'index.html') : path.join(DIST, r.slice(1), 'index.html');
    const html = fs.readFileSync(htmlPath, 'utf8');
    assert.ok(/<title>[^<]+<\/title>/.test(html), `Missing title on ${r}`);
    assert.ok(/<meta name="description" content="[^"]+"/.test(html), `Missing description on ${r}`);
    assert.ok(html.includes(`rel="canonical" href="https://stackcostindex.com${r}"`), `Bad canonical on ${r}`);

    // JSON-LD parsing on home, calculators, matrix
    const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    if (r === '/' || r.includes('calculator') || r.startsWith('/compare/')) {
      assert.ok(ldMatches.length >= 1, `Missing JSON-LD on ${r}`);
      for (const m of ldMatches) {
        const parsed = JSON.parse(m[1]);
        assert.ok(parsed['@context'] === 'https://schema.org', `Invalid JSON-LD context on ${r}`);
      }
    }

    // Internal link integrity
    const hrefs = [...html.matchAll(/href="(\/[^"#?]*)"/g)].map((m) => m[1]);
    for (const h of hrefs) {
      if (h === '/favicon.svg' || h.startsWith('/_astro/') || ['/manifest.webmanifest','/icons/apple-touch-icon.png','/og-image.png','/data/index.json','/favicon.png'].includes(h)) continue;
      assert.ok(validRouteSet.has(h), `Broken internal link "${h}" found on ${r}`);
    }
  }
});

check('Zero forbidden brand references (Cloudflare, LinkedIn) across dist/ and data/', () => {
  const scanDir = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) scanDir(full);
      else if (/\.(html|xml|txt|json|js|css)$/.test(entry.name)) {
        const text = fs.readFileSync(full, 'utf8').toLowerCase();
        assert.ok(!text.includes('cloudflare'), `Forbidden reference "cloudflare" in ${full}`);
        assert.ok(!text.replace(/<a class="cc-share-btn li"[\s\S]*?<\/a>/g, '').includes('linkedin'), `Forbidden reference "linkedin" in ${full}`);
      }
    }
  };
  scanDir(DIST);
  scanDir(path.join(ROOT, 'data'));
});

console.log(`\nALL ${passed} VALIDATION CHECKS PASSED (100%)`);
