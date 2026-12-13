// Checks the Story band on /about (spec specs/landing-about-story-phone.md):
// on phones the photo comes right after the greeting and is square, from
// 1024 up it sits left of the heading at 3 to 4, and Story.astro has one
// figure and one image. Serves dist/ itself, like the other checks (run
// `npm run build` first), and drives the page in Playwright's Chromium.
// Prints one line per failure and exits 1, or prints "ok" and exits 0.
import { existsSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

if (!existsSync('dist/about/index.html')) {
    console.error('dist/about/index.html is missing; run npm run build first');
    process.exit(1);
}

const failures = [];
const fail = (msg) => failures.push(msg);

const source = readFileSync('src/components/Story.astro', 'utf8');
const count = (re) => (source.match(re) ?? []).length;
if (count(/<figure\b/g) !== 1) fail(`Story.astro has ${count(/<figure\b/g)} <figure elements, not 1`);
if (count(/<img\b/g) !== 1) fail(`Story.astro has ${count(/<img\b/g)} <img elements, not 1`);

const TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.webp': 'image/webp',
    '.jpg': 'image/jpeg',
    '.woff2': 'font/woff2',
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
const origin = `http://127.0.0.1:${server.address().port}`;

const measure = (page) =>
    page.evaluate(() => {
        const box = (sel) => document.querySelector(sel)?.getBoundingClientRect().toJSON() ?? null;
        return {
            heading: box('#story .story-heading'),
            hello: box('#story .story-hello'),
            next: box('#story .story-rest p'),
            figure: box('#story figure'),
            img: box('#story figure img'),
            scroll: document.documentElement.scrollWidth,
            viewport: innerWidth,
        };
    });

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

    for (const width of [360, 390, 1024, 1440]) {
        const phone = width < 768;
        const context = await browser.newContext({ viewport: { width, height: 900 }, ...(phone ? { hasTouch: true, isMobile: true } : {}) });
        const page = await context.newPage();
        await page.goto(origin + '/about/', { waitUntil: 'load' });
        await page.evaluate(() => document.fonts.ready);

        for (const lang of ['es', 'en']) {
            const l = `${width} ${lang}`;
            if (lang === 'en') {
                await page.click('#lang-toggle');
                await page.waitForTimeout(100);
            }
            const m = await measure(page);
            const missing = ['heading', 'hello', 'next', 'figure', 'img'].filter((k) => !m[k]);
            if (missing.length) { fail(`${l}; missing ${missing.join(', ')}`); continue; }
            if (m.scroll > m.viewport) fail(`${l}; the page overflows (${m.scroll} > ${m.viewport})`);
            if (phone) {
                if (m.figure.top < m.hello.bottom) fail(`${l}; the photo starts at ${m.figure.top.toFixed(0)}, above the greeting's bottom ${m.hello.bottom.toFixed(0)}`);
                if (m.figure.bottom > m.next.top) fail(`${l}; the photo ends at ${m.figure.bottom.toFixed(0)}, below the next paragraph's top ${m.next.top.toFixed(0)}`);
                if (Math.abs(m.img.width - m.img.height) > 1) fail(`${l}; the photo is ${m.img.width.toFixed(0)} by ${m.img.height.toFixed(0)}, not square`);
            } else {
                if (m.figure.right > m.heading.left) fail(`${l}; the photo is not left of the heading`);
                if (Math.abs(m.figure.top - m.heading.top) > 8) fail(`${l}; the photo's top ${m.figure.top.toFixed(0)} is not within 8px of the heading's ${m.heading.top.toFixed(0)}`);
                if (Math.abs(m.img.height - (m.img.width * 4) / 3) > 1) fail(`${l}; the photo is ${m.img.width.toFixed(0)} by ${m.img.height.toFixed(0)}, not 3 to 4`);
            }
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
