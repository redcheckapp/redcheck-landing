// Checks that Features plays on its own (spec specs/landing-features-autoplay.md).
// Serves dist/ itself, like check-hero-fit.mjs (run `npm run build` first),
// and drives the page in Playwright's Chromium. Prints one line per failure
// and exits 1, or prints "ok" and exits 0.
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

// A little over one 7s interval, and a little over two
const ONE_TURN = 8000;
const TWO_TURNS = 15000;

if (!existsSync('dist/index.html')) {
    console.error('dist/index.html is missing; run npm run build first');
    process.exit(1);
}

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

const failures = [];
const fail = (msg) => failures.push(msg);

// The index of the selected title, from 0
const selected = (page) =>
    page.evaluate(() =>
        [...document.querySelectorAll('#features-index [role="tab"]')].findIndex((t) => t.getAttribute('aria-selected') === 'true'),
    );

async function open(browser, options) {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    await page.goto(base, { waitUntil: 'load' });
    // Keep the pointer away from the index, then bring the index into view
    await page.mouse.move(5, 5);
    await page.evaluate(() => document.getElementById('features-index').scrollIntoView({ block: 'center' }));
    return { context, page };
}

let browser;
try {
    try {
        browser = await chromium.launch();
    } catch (err) {
        console.error('Playwright could not start Chromium; run npx playwright install chromium');
        console.error(String(err.message).split('\n')[0]);
        server.close();
        process.exit(1);
    }
    const desktop = { viewport: { width: 1440, height: 900 } };

    // It advances on its own
    {
        const { context, page } = await open(browser, desktop);
        await page.waitForTimeout(ONE_TURN);
        const now = await selected(page);
        if (now !== 1) fail(`after ${ONE_TURN}ms in view, title ${now + 1} is selected, not title 2`);
        await context.close();
    }

    // The pointer over the index pauses it
    {
        const { context, page } = await open(browser, desktop);
        await page.hover('#features-index .features-panels');
        const before = await selected(page);
        await page.waitForTimeout(ONE_TURN);
        const after = await selected(page);
        if (after !== before) fail(`with the pointer over the index, the selection moved from title ${before + 1} to ${after + 1}`);
        await context.close();
    }

    // Choosing a title stops it for good
    {
        const { context, page } = await open(browser, desktop);
        await page.click('#features-index [role="tab"]:nth-child(3)');
        await page.mouse.move(5, 5);
        await page.waitForTimeout(TWO_TURNS);
        const now = await selected(page);
        if (now !== 2) fail(`after choosing title 3 and waiting ${TWO_TURNS}ms, title ${now + 1} is selected`);
        await context.close();
    }

    // Reduced motion never starts it
    {
        const { context, page } = await open(browser, { ...desktop, reducedMotion: 'reduce' });
        await page.waitForTimeout(ONE_TURN);
        const now = await selected(page);
        if (now !== 0) fail(`with reduced motion, title ${now + 1} is selected after ${ONE_TURN}ms, not title 1`);
        await context.close();
    }

    // Phones get the index too, playing, and the band keeps its height
    // (spec specs/landing-features-mobile.md)
    const phone = { viewport: { width: 360, height: 800 } };
    const bandHeight = (page) => page.evaluate(() => document.getElementById('features').getBoundingClientRect().height);
    {
        const { context, page } = await open(browser, phone);
        const visibleTabs = await page.evaluate(
            () => [...document.querySelectorAll('#features-index [role="tab"]')].filter((t) => t.getClientRects().length > 0).length,
        );
        if (visibleTabs !== 4) fail(`at 360 wide, ${visibleTabs} titles show as tabs, not 4`);
        const before = await bandHeight(page);
        await page.waitForTimeout(ONE_TURN);
        const now = await selected(page);
        if (now !== 1) fail(`at 360 wide, after ${ONE_TURN}ms in view, title ${now + 1} is selected, not title 2`);
        const after = await bandHeight(page);
        if (Math.abs(after - before) > 1) fail(`at 360 wide, the band went from ${before.toFixed(1)}px to ${after.toFixed(1)}px tall when the feature changed`);
        await context.close();
    }
    {
        const { context, page } = await open(browser, { ...phone, reducedMotion: 'reduce' });
        await page.waitForTimeout(ONE_TURN);
        const now = await selected(page);
        if (now !== 0) fail(`at 360 wide with reduced motion, title ${now + 1} is selected after ${ONE_TURN}ms, not title 1`);
        await context.close();
    }
} finally {
    if (browser) await browser.close();
    server.close();
}

if (failures.length) {
    for (const f of failures) console.log(f);
    process.exit(1);
}
console.log('ok');
