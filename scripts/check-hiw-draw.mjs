// Checks that HowItWorks draws itself (spec specs/landing-hiw-draw.md): its
// numbers in boli and, from md up, its two arrows in hecho, hidden until the
// steps are scrolled into view and drawn 3s after, or drawn at once under
// reduced motion. Serves dist/ itself, like the other checks (run
// `npm run build` first), and drives the page in Playwright's Chromium.
// Prints one line per failure and exits 1, or prints "ok" and exits 0.
import { existsSync } from 'node:fs';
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

const BOLI = 'rgb(204, 34, 41)';
const HECHO = 'rgb(0, 184, 124)';

// Every stroke in the band; drawn means visible with no dash left
const strokes = (page) =>
    page.evaluate(() => {
        const read = (sel) =>
            [...document.querySelectorAll(sel)].map((p) => {
                const s = getComputedStyle(p);
                const svg = p.ownerSVGElement;
                return {
                    color: s.stroke,
                    shown: s.visibility === 'visible' && svg.getClientRects().length > 0,
                    drawn: s.visibility === 'visible' && parseFloat(s.strokeDashoffset || '0') < 0.01,
                    displayed: getComputedStyle(svg).display !== 'none',
                };
            });
        return { digits: read('.hiw-digit path'), arrows: read('.hiw-arrow path') };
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
    const sizes = [
        ['1440', { viewport: { width: 1440, height: 900 } }, true],
        ['360', { viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true }, false],
    ];

    for (const [label, options, arrows] of sizes) {
        const context = await browser.newContext(options);
        const page = await context.newPage();
        await page.goto(base, { waitUntil: 'load' });
        await page.waitForTimeout(500);

        const before = await strokes(page);
        if (before.digits.length !== 3) fail(`${label}; the band has ${before.digits.length} digits, not 3`);
        if (before.arrows.length !== 4) fail(`${label}; the band has ${before.arrows.length} arrow paths, not 4 (two curves, two heads)`);
        [...before.digits, ...before.arrows].forEach((s, i) => {
            if (s.shown) fail(`${label}; stroke ${i + 1} shows before the band is in view`);
        });

        await page.evaluate(() => document.querySelector('.hiw-steps').scrollIntoView({ block: 'center', behavior: 'instant' }));
        await page.waitForTimeout(3000);
        const after = await strokes(page);
        after.digits.forEach((s, i) => {
            if (s.color !== BOLI) fail(`${label}; digit ${i + 1} is ${s.color}, not boli`);
            if (!s.drawn) fail(`${label}; digit ${i + 1} is not drawn 3s after scrolling to the band`);
        });
        after.arrows.forEach((s, i) => {
            if (arrows) {
                if (s.color !== HECHO) fail(`${label}; arrow path ${i + 1} is ${s.color}, not hecho`);
                if (!s.drawn || !s.displayed) fail(`${label}; arrow path ${i + 1} is not drawn 3s after scrolling to the band`);
            } else if (s.displayed) {
                fail(`${label}; arrow path ${i + 1} is displayed on a phone`);
            }
        });
        await context.close();
    }

    // From md up each arrow starts after its own number and ends before the
    // next one, at every width (an absolute SVG once kept its viewBox width
    // and ran through the numbers on narrow screens)
    for (const width of [768, 930, 1024, 1440]) {
        const context = await browser.newContext({ viewport: { width, height: 900 } });
        const page = await context.newPage();
        await page.goto(base, { waitUntil: 'load' });
        const boxes = await page.evaluate(() => ({
            digits: [...document.querySelectorAll('.hiw-digit')].map((d) => d.getBoundingClientRect().toJSON()),
            arrows: [...document.querySelectorAll('.hiw-arrow')].map((a) => a.getBoundingClientRect().toJSON()),
        }));
        boxes.arrows.forEach((a, i) => {
            const own = boxes.digits[i];
            const next = boxes.digits[i + 1];
            if (a.left < own.right) fail(`${width}; arrow ${i + 1} starts at ${a.left.toFixed(0)}px, over its number (ends ${own.right.toFixed(0)}px)`);
            if (a.right > next.left) fail(`${width}; arrow ${i + 1} ends at ${a.right.toFixed(0)}px, over the next number (starts ${next.left.toFixed(0)}px)`);
        });
        await context.close();
    }

    // Under reduced motion everything is drawn without scrolling
    {
        const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
        const page = await context.newPage();
        await page.goto(base, { waitUntil: 'load' });
        const s = await strokes(page);
        [...s.digits, ...s.arrows].forEach((p, i) => {
            if (!p.drawn) fail(`reduced motion; stroke ${i + 1} is not drawn on load`);
        });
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
