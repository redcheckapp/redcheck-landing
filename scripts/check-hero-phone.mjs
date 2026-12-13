// Checks the hero on phones and its demo button (spec
// specs/landing-hero-phone.md). At 360, 390 and 430 wide, in both languages
// and after the pen ends; every task is one line, the check is on screen and
// covers neither the first day nor the second task, and the page does not
// scroll sideways. At 1440 the demo button is hecho with mesa text in both
// themes. Also saves the spec's screenshots into .screenshots/. Serves dist/
// itself, like the other checks (run `npm run build` first), and drives the
// page in Playwright's Chromium. Prints one line per failure and exits 1, or
// prints "ok" and exits 0.
import { existsSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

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
mkdirSync('.screenshots', { recursive: true });

// The pen ends at about 2s and the struck task dims by 2.3s
const PEN_MS = 2600;

const SHOTS = {
    '360-es-light': '.screenshots/hero-360-light.png',
    '360-es-dark': '.screenshots/hero-360-dark.png',
    '390-en-dark': '.screenshots/hero-390-en-dark.png',
};

const measure = (page) =>
    page.evaluate(() => {
        const rule = parseFloat(getComputedStyle(document.querySelector('.hero-paper')).getPropertyValue('--rule'));
        const rows = [...document.querySelectorAll('.hero-row')];
        const tasks = rows.map((row) => {
            const r = row.querySelector('.hero-task').getBoundingClientRect();
            return { height: r.height, left: r.left, right: r.right, top: r.top, bottom: r.bottom };
        });
        // Each day's shown text, not its box (spec
        // specs/landing-hero-phone-days.md)
        const days = rows.map((row) => {
            const shown = [...row.querySelectorAll('.hero-day > span')].find((s) => getComputedStyle(s).display !== 'none');
            const range = document.createRange();
            range.selectNodeContents(shown);
            return range.getBoundingClientRect().toJSON();
        });
        const check = document.querySelector('.hero-check path').getBoundingClientRect().toJSON();
        return {
            rule,
            tasks,
            rowHeights: rows.map((row) => row.getBoundingClientRect().height),
            days,
            day: days[0],
            check,
            pageWidth: document.documentElement.scrollWidth,
            viewport: innerWidth,
        };
    });

const overlap = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;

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

    for (const width of [360, 390, 430]) {
        for (const scheme of ['light', 'dark']) {
            const context = await browser.newContext({ locale: 'es-ES', viewport: { width, height: 800 }, colorScheme: scheme, hasTouch: true, isMobile: true });
            const page = await context.newPage();
            await page.goto(base, { waitUntil: 'load' });
            for (const lang of ['es', 'en']) {
                const label = `${width} ${lang} ${scheme}`;
                if (lang === 'en') {
                    // Through the DOM: below 1024px it is in the closed menu (spec specs/landing-nav-menu.md)
                    await page.evaluate(() => document.querySelector('#lang-toggle').click());
                    await page.waitForFunction(() => document.documentElement.lang === 'en');
                    await page.waitForTimeout(300);
                } else {
                    await page.waitForTimeout(PEN_MS);
                }
                const m = await measure(page);
                m.tasks.forEach((t, i) => {
                    if (Math.abs(t.height - m.rule) > 1) fail(`${label}; task ${i + 1} is ${t.height.toFixed(1)}px tall, not one ${m.rule}px line`);
                    if (Math.abs(m.rowHeights[i] - m.rule) > 1) fail(`${label}; row ${i + 1} is ${m.rowHeights[i].toFixed(1)}px tall, not one ${m.rule}px line`);
                    const d = m.days[i];
                    if (d.top < t.top - 1 || d.bottom > t.bottom + 1) fail(`${label}; day ${i + 1} (${d.top.toFixed(0)} to ${d.bottom.toFixed(0)}px) is not on its task's line (${t.top.toFixed(0)} to ${t.bottom.toFixed(0)}px)`);
                    if (d.left < t.right + 12) fail(`${label}; day ${i + 1} starts ${(d.left - t.right).toFixed(0)}px after its task, under 12px`);
                    if (d.right > m.viewport) fail(`${label}; day ${i + 1} ends at ${d.right.toFixed(0)}px, outside the viewport`);
                });
                if (m.check.left < 0 || m.check.right > m.viewport) fail(`${label}; the check spans ${m.check.left.toFixed(0)} to ${m.check.right.toFixed(0)}px, outside the ${m.viewport}px viewport`);
                if (overlap(m.check, m.day)) fail(`${label}; the check covers the first day`);
                if (overlap(m.check, m.tasks[1])) fail(`${label}; the check covers the second task`);
                if (m.pageWidth !== m.viewport) fail(`${label}; the page is ${m.pageWidth}px wide, wider than the viewport`);
                const shot = SHOTS[`${width}-${lang}-${scheme}`];
                if (shot) await page.locator('section.hero-fit').screenshot({ path: shot });
            }
            await context.close();
        }
    }

    // The demo button at 1440, both themes
    for (const scheme of ['light', 'dark']) {
        const context = await browser.newContext({ locale: 'es-ES', viewport: { width: 1440, height: 900 }, colorScheme: scheme });
        const page = await context.newPage();
        await page.goto(base, { waitUntil: 'load' });
        const colors = await page.evaluate(() => {
            const link = document.querySelector('.hero-ctas a');
            const s = getComputedStyle(link);
            return { bg: s.backgroundColor, text: s.color };
        });
        if (colors.bg !== 'rgb(0, 184, 124)') fail(`1440 ${scheme}; the demo button is ${colors.bg}, not hecho`);
        if (colors.text !== 'rgb(11, 17, 32)') fail(`1440 ${scheme}; the demo button's text is ${colors.text}, not mesa`);
        if (scheme === 'light') {
            await page.waitForTimeout(PEN_MS);
            await page.screenshot({ path: '.screenshots/hero-1440-light.png' });
        }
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
