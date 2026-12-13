// Checks that the hero fits the first screen (spec specs/landing-hero-fit.md).
// Serves dist/ itself (run `npm run build` first; astro preview runs as a
// detached daemon, so a script cannot stop it), opens it in Playwright's
// Chromium at every desktop size the spec lists, in Spanish and in English,
// and measures the hero once the pen has finished. Prints one line per
// failure and exits 1, or prints "ok" and exits 0.
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

const SIZES = [
    [1024, 768],
    [1280, 720],
    [1366, 768],
    [1440, 900],
    [1536, 864],
    [1920, 1080],
    [2560, 1440],
];
const MIN_HEADLINE = 72;
const MIN_TASK = 28;
const PEN_DONE_MS = 2500;

if (!existsSync('dist/index.html')) {
    console.error('dist/index.html is missing; run npm run build first');
    process.exit(1);
}

// A minimal static server for dist/, on a free port of localhost
const TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.gif': 'image/gif',
    '.jpg': 'image/jpeg',
    '.woff2': 'font/woff2',
    '.json': 'application/json',
    '.txt': 'text/plain',
};
const server = createServer(async (req, res) => {
    let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
    if (path.endsWith('/')) path += 'index.html';
    try {
        const body = await readFile(join('dist', path));
        res.writeHead(200, { 'content-type': TYPES[extname(path)] ?? 'application/octet-stream' });
        res.end(body);
    } catch {
        res.writeHead(404);
        res.end();
    }
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const base = `http://127.0.0.1:${server.address().port}/`;
const stop = () => server.close();

// Runs in the page; returns what the checks need, in CSS pixels
const measure = () => {
    const hero = document.querySelector('.hero-fit');
    const paper = document.querySelector('.hero-paper');
    const check = document.querySelector('.hero-check');
    const title = document.querySelector('.hero-title');
    const tasks = [...document.querySelectorAll('.hero-task')];
    const rows = [...document.querySelectorAll('.hero-row')];
    const rule = parseFloat(getComputedStyle(paper).getPropertyValue('--rule'));
    const paperTop = paper.getBoundingClientRect().top;
    return {
        viewport: window.innerHeight,
        heroHeight: hero.getBoundingClientRect().height,
        paperBottom: paper.getBoundingClientRect().bottom,
        checkBottom: check.getBoundingClientRect().bottom,
        headline: parseFloat(getComputedStyle(title).fontSize),
        taskSizes: tasks.map((t) => parseFloat(getComputedStyle(t).fontSize)),
        rule,
        // Each row should start on its own rule: one empty line, then a blank
        // line between rows, so row i starts at (1 + 2i) rules
        rowOffsets: rows.map((r) => r.getBoundingClientRect().top - paperTop),
    };
};

const failures = [];

function judge(label, m) {
    const fail = (msg) => failures.push(`${label}: ${msg}`);
    if (m.paperBottom > m.viewport + 0.5) fail(`the paper ends at ${m.paperBottom.toFixed(1)}px, below the ${m.viewport}px screen`);
    if (m.checkBottom > m.viewport + 0.5) fail(`the check ends at ${m.checkBottom.toFixed(1)}px, below the ${m.viewport}px screen`);
    if (m.heroHeight < m.viewport - 0.5) fail(`the hero is ${m.heroHeight.toFixed(1)}px tall, shorter than the ${m.viewport}px screen`);
    if (m.headline < MIN_HEADLINE - 0.01) fail(`the headline is ${m.headline}px, under ${MIN_HEADLINE}px`);
    m.taskSizes.forEach((s, i) => {
        if (s < MIN_TASK - 0.01) fail(`task ${i + 1} is ${s.toFixed(1)}px, under ${MIN_TASK}px`);
    });
    m.rowOffsets.forEach((off, i) => {
        const want = m.rule * (1 + 2 * i);
        if (Math.abs(off - want) > 1) fail(`row ${i + 1} starts ${off.toFixed(1)}px into the paper, not on its rule at ${want.toFixed(1)}px`);
    });
}

let browser;
try {
    try {
        browser = await chromium.launch();
    } catch (err) {
        console.error('Playwright could not start Chromium; run npx playwright install chromium');
        console.error(String(err.message).split('\n')[0]);
        stop();
        process.exit(1);
    }

    // Part 11 (specs/landing-pen-no-dot.md): nothing of the check or the
    // strike shows before it draws, all of it after, and the strike of the
    // language laid aside never
    {
        const context = await browser.newContext({ locale: 'es-ES', viewport: { width: 1440, height: 900 } });
        const page = await context.newPage();
        await page.goto(base, { waitUntil: 'domcontentloaded' });
        await page.waitForTimeout(300);
        const strokes = () =>
            page.evaluate(() => {
                const shown = (sel) => [...document.querySelectorAll(sel)].map((p) => getComputedStyle(p).visibility === 'visible');
                return {
                    check: shown('.hero-check path'),
                    // From 640px up only the full texts show; the short ones
                    // are for phones (spec specs/landing-hero-phone.md)
                    strike: shown('.hero-lang-es .hero-len-full .hero-word-strike path'),
                    other: shown('.hero-lang-en .hero-word-strike path'),
                };
            });
        const early = await strokes();
        if (early.check.some(Boolean)) failures.push('1440x900: the check shows 300ms after load, before it draws');
        if (early.strike.some(Boolean)) failures.push('1440x900: part of the strike shows 300ms after load, before it draws');
        await page.waitForTimeout(PEN_DONE_MS);
        const late = await strokes();
        if (!late.check.length || !late.check.every(Boolean)) failures.push('1440x900: the check is not shown once the pen is done');
        if (!late.strike.length || !late.strike.every(Boolean)) failures.push('1440x900: the strike is not all shown once the pen is done');
        if (late.other.some(Boolean)) failures.push('1440x900: the strike of the English task shows on the Spanish page');
        await context.close();
    }

    for (const [width, height] of SIZES) {
        const context = await browser.newContext({ locale: 'es-ES', viewport: { width, height } });
        const page = await context.newPage();
        await page.goto(base, { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(PEN_DONE_MS);
        judge(`${width}x${height} es`, await page.evaluate(measure));

        // Through the DOM: below 1024px it is in the closed menu (spec specs/landing-nav-menu.md)
        await page.evaluate(() => document.querySelector('#lang-toggle').click());
        await page.waitForFunction(() => document.documentElement.lang === 'en');
        judge(`${width}x${height} en`, await page.evaluate(measure));
        await context.close();
    }
} finally {
    if (browser) await browser.close();
    stop();
}

if (failures.length) {
    for (const f of failures) console.log(f);
    process.exit(1);
}
console.log('ok');
