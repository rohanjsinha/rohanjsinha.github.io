#!/usr/bin/env node
/**
 * Automated SEO & Social Media Manager for MyTrainLive
 * Zero external dependencies — uses only Node.js built-ins.
 *
 * Commands:
 *   node scripts/seo-social-manager.mjs audit   # Validate SEO, OG, Twitter, JSON-LD, sitemap, robots & manifest
 *   node scripts/seo-social-manager.mjs sync    # Update sitemap <lastmod> to today (UTC)
 *   node scripts/seo-social-manager.mjs social  # Generate UTM-tagged social media drafts in reports/
 *   node scripts/seo-social-manager.mjs all     # Run sync, audit, and social
 */

import fs from 'node:fs'
import path from 'node:path'

const ROOT = process.cwd()
const SITE_URL = 'https://rohanjsinha.github.io/'
const TODAY = new Date().toISOString().slice(0, 10)
const REPORTS_DIR = path.join(ROOT, 'reports')

const readText = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8')
const exists = (rel) => fs.existsSync(path.join(ROOT, rel))

function extractTag(html, regex) {
  const m = html.match(regex)
  return m ? m[1].trim() : ''
}

function metaContent(html, attr, key) {
  const esc = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return extractTag(
    html,
    new RegExp(`<meta\\s+[^>]*${attr}="${esc}"[^>]*content="([^"]*)"[^>]*>`, 'i'),
  )
}

function linkHref(html, rel, extra = '') {
  return extractTag(
    html,
    new RegExp(`<link\\s+[^>]*rel="${rel}"${extra}[^>]*href="([^"]*)"[^>]*>`, 'i'),
  )
}

function utmUrl(source, campaign = 'weekly_update') {
  const u = new URL(SITE_URL)
  u.searchParams.set('utm_source', source)
  u.searchParams.set('utm_medium', 'social')
  u.searchParams.set('utm_campaign', campaign)
  return u.toString()
}

function runAudit() {
  const checks = []
  const push = (name, ok, detail) => checks.push({ name, ok, detail })

  if (!exists('index.html')) {
    throw new Error('index.html not found in repository root')
  }
  const html = readText('index.html')

  const title = extractTag(html, /<title>([^<]*)<\/title>/i)
  const description = metaContent(html, 'name', 'description')
  const keywords = metaContent(html, 'name', 'keywords')
  const robots = metaContent(html, 'name', 'robots')
  const referrer = metaContent(html, 'name', 'referrer')
  const author = metaContent(html, 'name', 'author')
  const canonical = linkHref(html, 'canonical')
  const hreflangIn = extractTag(
    html,
    /<link\s+[^>]*rel="alternate"[^>]*hreflang="en-IN"[^>]*href="([^"]*)"[^>]*>/i,
  )

  push('title present', Boolean(title), title || 'Missing <title>')
  push(
    'title length (<= 75)',
    title.length > 0 && title.length <= 75,
    `${title.length} chars`,
  )
  push(
    'description present & length (80-190)',
    description.length >= 80 && description.length <= 190,
    `${description.length} chars`,
  )
  push('keywords present', Boolean(keywords), keywords ? `${keywords.split(',').length} terms` : 'Missing')
  push('robots meta present', /index/i.test(robots) && /follow/i.test(robots), robots || 'Missing')
  push('referrer meta present', Boolean(referrer), referrer || 'Missing')
  push('author meta present', Boolean(author), author || 'Missing')
  push('canonical matches site URL', canonical === SITE_URL, canonical || 'Missing')
  push('hreflang en-IN present', hreflangIn === SITE_URL, hreflangIn || 'Missing')

  // Open Graph checks
  for (const prop of [
    'og:type',
    'og:locale',
    'og:site_name',
    'og:title',
    'og:description',
    'og:url',
    'og:image',
    'og:image:alt',
    'og:image:width',
    'og:image:height',
  ]) {
    const val = metaContent(html, 'property', prop)
    push(prop, Boolean(val), val || 'Missing')
  }

  // Twitter Card checks
  for (const name of [
    'twitter:card',
    'twitter:site',
    'twitter:creator',
    'twitter:title',
    'twitter:description',
    'twitter:image',
    'twitter:image:alt',
  ]) {
    const val = metaContent(html, 'name', name)
    push(name, Boolean(val), val || 'Missing')
  }

  // JSON-LD structured data
  const jsonLdRaw = extractTag(
    html,
    /<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/i,
  )
  let jsonLdOk = false
  let schemaTypes = []
  if (jsonLdRaw) {
    try {
      const parsed = JSON.parse(jsonLdRaw)
      const graph = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed]
      schemaTypes = graph.map((n) => n?.['@type']).filter(Boolean)
      jsonLdOk =
        schemaTypes.includes('WebSite') &&
        schemaTypes.includes('WebApplication') &&
        schemaTypes.includes('Person')
    } catch {
      jsonLdOk = false
    }
  }
  push('JSON-LD @graph (WebSite, WebApplication, Person)', jsonLdOk, schemaTypes.join(', ') || 'Invalid/Missing')

  // robots.txt
  const robotsTxt = exists('public/robots.txt') ? readText('public/robots.txt') : ''
  push(
    'public/robots.txt has Sitemap',
    /Sitemap:\s*https:\/\/rohanjsinha\.github\.io\/sitemap\.xml/i.test(robotsTxt),
    robotsTxt ? 'Found' : 'Missing file',
  )

  // sitemap.xml
  const sitemapXml = exists('public/sitemap.xml') ? readText('public/sitemap.xml') : ''
  const lastmod = extractTag(sitemapXml, /<lastmod>([^<]*)<\/lastmod>/i)
  push(
    'public/sitemap.xml valid & has lastmod',
    sitemapXml.includes(`<loc>${SITE_URL}</loc>`) && /^\d{4}-\d{2}-\d{2}$/.test(lastmod),
    lastmod ? `lastmod=${lastmod}` : 'Missing lastmod',
  )

  // site.webmanifest
  let manifestOk = false
  let manifestDetail = 'Missing file'
  if (exists('public/site.webmanifest')) {
    try {
      const manifest = JSON.parse(readText('public/site.webmanifest'))
      const missingIcons = (manifest.icons || [])
        .map((i) => String(i.src || '').split('?')[0].replace(/^\//, ''))
        .filter((f) => f && !exists(path.join('public', f)))
      manifestOk = Boolean(manifest.name && manifest.description && missingIcons.length === 0)
      manifestDetail = missingIcons.length
        ? `Missing icons: ${missingIcons.join(', ')}`
        : `${(manifest.icons || []).length} icons verified`
    } catch {
      manifestDetail = 'Invalid JSON'
    }
  }
  push('public/site.webmanifest & icons', manifestOk, manifestDetail)

  // preview.png
  push('public/preview.png exists', exists('public/preview.png'), exists('public/preview.png') ? 'Present' : 'Missing')

  const passed = checks.filter((c) => c.ok).length
  const failed = checks.filter((c) => !c.ok)
  const score = Math.round((passed / checks.length) * 100)

  return {
    generatedAt: new Date().toISOString(),
    siteUrl: SITE_URL,
    title,
    description,
    score,
    passed,
    total: checks.length,
    failedCount: failed.length,
    checks,
  }
}

function runSync() {
  const sitemapPath = path.join(ROOT, 'public/sitemap.xml')
  if (!fs.existsSync(sitemapPath)) {
    throw new Error('public/sitemap.xml not found')
  }
  const before = fs.readFileSync(sitemapPath, 'utf8')
  let after = before
  if (/<lastmod>[^<]*<\/lastmod>/i.test(before)) {
    after = before.replace(/<lastmod>[^<]*<\/lastmod>/i, `<lastmod>${TODAY}</lastmod>`)
  } else {
    after = before.replace(
      /<loc>([^<]*)<\/loc>/i,
      `<loc>$1</loc>\n    <lastmod>${TODAY}</lastmod>`,
    )
  }
  if (after !== before) {
    fs.writeFileSync(sitemapPath, after, 'utf8')
    console.log(`Updated public/sitemap.xml lastmod -> ${TODAY}`)
  } else {
    console.log(`public/sitemap.xml already up to date (${TODAY})`)
  }
}

function readSnapshotStats() {
  try {
    const snapPath = path.join(ROOT, 'public/data/snapshot.json')
    if (!fs.existsSync(snapPath)) return null
    const data = JSON.parse(fs.readFileSync(snapPath, 'utf8'))
    const trains = Array.isArray(data?.trains)
      ? data.trains.length
      : Array.isArray(data?.runs)
        ? data.runs.length
        : null
    return { trains }
  } catch {
    return null
  }
}

function runSocial(audit) {
  fs.mkdirSync(REPORTS_DIR, { recursive: true })
  const stats = readSnapshotStats()
  const countNote = stats?.trains ? `${stats.trains.toLocaleString('en-IN')}+ live trains` : 'live Indian Railways trains'
  const campaign = `update_${TODAY.replace(/-/g, '')}`

  const drafts = `# MyTrainLive — Automated Social Media Drafts (${TODAY})

> Generated automatically by \`scripts/seo-social-manager.mjs\`. Review before publishing.
> **SEO Score:** ${audit.score}/100 (${audit.passed}/${audit.total} checks passed)

---

## 1. X / Twitter Post
Track ${countNote} across India in real time on **MyTrainLive**!

- Live Top-Speed leaderboard
- PNR Status check (Passenger, Berth, Fare & Charting)
- Station Delays & Nearby GPS finder
- Coach Positions, Seat Maps & 3D Views
- Personal Rail Passport journey log

Try it free: ${utmUrl('x', campaign)}

#IndianRailways #TrainTracking #PNRStatus #MyTrainLive #Railfanning

---

## 2. LinkedIn Post
Building **MyTrainLive** — an interactive live map for Indian Railways designed to work smoothly across desktop and mobile.

What’s inside:
• Real-time tracking for ${countNote}
• Structured PNR status cards (Train, Boarding Point, Berth, Quota, Fare, Chart status)
• Live Top-Speed board & station delay insights
• Interactive coach layouts, seat maps, and 3D train views
• Local-first Rail Passport that maps your rail journeys right in the browser

Explore it live: ${utmUrl('linkedin', campaign)}

#WebDev #React #MapLibre #ThreeJS #IndianRailways #OpenSource

---

## 3. Instagram / Telegram Caption
Track Indian Railways live on an interactive map!
Check PNR status, see the fastest trains running right now, explore coach positions & seat maps, and save your trips in Rail Passport.

Open MyTrainLive: ${utmUrl('telegram', campaign)}

#IndianRailways #TrainsOfIndia #MyTrainLive #PNRCheck #TravelIndia #Railfan

---

## 4. WhatsApp / Quick Share
Check out **MyTrainLive** — track ${countNote}, check PNR status with berth/fare details, see station delays & seat maps, and map your train journeys in Rail Passport!
${utmUrl('whatsapp', campaign)}

---

## 5. Reddit / IndieHackers Blurb
**Title:** MyTrainLive — Interactive live map of Indian Railways with PNR status, seat maps, 3D views & Rail Passport

I built a browser-based Indian Railways explorer using React, MapLibre GL, and Three.js. It tracks ${countNote}, checks PNR status in structured cards, highlights live top-speed trains, shows station delays and coach seat maps, and logs journeys locally in a personal Rail Passport.

Live demo: ${utmUrl('reddit', campaign)}
`

  const reportPath = path.join(REPORTS_DIR, 'seo-social-report.json')
  const draftsPath = path.join(REPORTS_DIR, 'social-drafts.md')
  fs.writeFileSync(reportPath, JSON.stringify({ ...audit, campaign, generatedDate: TODAY }, null, 2) + '\n', 'utf8')
  fs.writeFileSync(draftsPath, drafts, 'utf8')
  console.log(`Generated ${path.relative(ROOT, reportPath)} and ${path.relative(ROOT, draftsPath)}`)
}

function printAudit(audit) {
  console.log(`\nSEO Audit Score: ${audit.score}/100 (${audit.passed}/${audit.total} passed)`)
  for (const c of audit.checks) {
    console.log(`  ${c.ok ? 'PASS' : 'FAIL'}  ${c.name} — ${c.detail}`)
  }
  console.log('')
}

const cmd = (process.argv[2] || 'all').toLowerCase()

if (cmd === 'sync') {
  runSync()
} else if (cmd === 'audit') {
  const audit = runAudit()
  printAudit(audit)
  if (audit.failedCount > 0) process.exitCode = 1
} else if (cmd === 'social') {
  const audit = runAudit()
  runSocial(audit)
} else if (cmd === 'all') {
  runSync()
  const audit = runAudit()
  printAudit(audit)
  runSocial(audit)
  if (audit.failedCount > 0) process.exitCode = 1
} else {
  console.error(`Unknown command: ${cmd}. Use: audit | sync | social | all`)
  process.exit(1)
}
