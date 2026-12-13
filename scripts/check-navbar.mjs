// Checks that the language and theme buttons live in the navbar (spec
// specs/landing-nav-controls.md): on /, /connect/ and /about/, at every width from
// 360 to 1440, the navbar's items fit on one line without overlapping, the
// wordmark shows and below 640px the login is an icon (spec
// specs/landing-nav-phone-login.md), both buttons work, and nothing is fixed
// in the bottom left corner. Also saves the spec's screenshots into .screenshots/.
// Serves dist/ itself, like the other checks (run `npm run build` first), and
// drives the page in Playwright's Chromium. Prints one line per failure and
// exits 1, or prints "ok" and exits 0.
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
const origin = `http://127.0.0.1:${server.address().port}`;

const failures = [];
const fail = (msg) => failures.push(msg);
mkdirSync('.screenshots', { recursive: true });

const SHOTS = {
    '/ 360 light': '.screenshots/nav-360-light.png',
    '/ 360 dark': '.screenshots/nav-360-dark.png',
    '/ 1440 light': '.screenshots/nav-1440-light.png',
};

const measure = (page) =>
    page.evaluate(() => {
        const bar = document.querySelector('#smart-navbar-container');
        const nav = bar.querySelector('nav');
        const box = (el) => (el ? el.getBoundingClientRect().toJSON() : null);
        const items = {
            logo: box(nav.querySelector('a[href="/"]')),
            about: box(nav.querySelector('a[href="/about"]')),
            connect: box(nav.querySelector('a[href="/connect"]')),
            lang: box(document.querySelector('#lang-toggle')),
            theme: box(document.querySelector('#theme-toggle')),
            login: box(document.querySelector('#smart-auth-btn')),
        };
        const wordmark = nav.querySelector('.nav-wordmark');
        // Anything fixed whose box reaches into the bottom left quarter
        const fixedBottomLeft = [...document.querySelectorAll('body *')]
            .filter((el) => getComputedStyle(el).position === 'fixed' && el.getClientRects().length > 0)
            .filter((el) => {
                const r = el.getBoundingClientRect();
                return r.left < innerWidth / 2 && r.bottom > innerHeight / 2 && r.width > 0 && r.height > 0;
            })
            .map((el) => el.id || el.className.toString().slice(0, 40));
        const authText = document.querySelector('#smart-auth-text');
        return {
            items,
            authText: authText.textContent.trim(),
            authTextBox: authText.getBoundingClientRect().toJSON(),
            inBar: ['#lang-toggle', '#theme-toggle'].every((sel) => bar.contains(document.querySelector(sel))),
            navScroll: nav.scrollWidth,
            navClient: nav.clientWidth,
            wordmarkShown: wordmark ? getComputedStyle(wordmark).display !== 'none' : false,
            fixedBottomLeft,
            viewport: innerWidth,
        };
    });

const overlap = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;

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

    // /about/ too (spec specs/landing-about-page.md)
    for (const path of ['/', '/connect/', '/about/']) {
        for (const width of [360, 390, 430, 768, 1024, 1440]) {
            for (const scheme of ['light', 'dark']) {
                // Every width in light; dark only where a screenshot needs it
                const label = `${path} ${width} ${scheme}`;
                if (scheme === 'dark' && !SHOTS[label]) continue;
                const phone = width < 640;
                const context = await browser.newContext({ viewport: { width, height: 800 }, colorScheme: scheme, ...(phone ? { hasTouch: true, isMobile: true } : {}) });
                const page = await context.newPage();
                await page.goto(origin + path, { waitUntil: 'load' });
                await page.evaluate(() => document.fonts.ready);

                for (const lang of ['es', 'en']) {
                    const l = `${label} ${lang}`;
                    if (lang === 'en') {
                        await page.click('#lang-toggle');
                        await page.waitForTimeout(100);
                        const htmlLang = await page.evaluate(() => document.documentElement.lang);
                        if (htmlLang !== 'en') fail(`${l}; clicking #lang-toggle left <html lang> at "${htmlLang}"`);
                    }
                    const m = await measure(page);
                    if (!m.inBar) fail(`${l}; the language and theme buttons are not inside the navbar`);
                    for (const [name, b] of Object.entries(m.items)) {
                        if (!b) { fail(`${l}; the navbar has no ${name}`); continue; }
                        if (b.left < 0 || b.right > m.viewport) fail(`${l}; the ${name} spans ${b.left.toFixed(0)} to ${b.right.toFixed(0)}px, outside the viewport`);
                        if (b.height > 44) fail(`${l}; the ${name} is ${b.height.toFixed(0)}px tall, more than one line`);
                    }
                    const names = Object.keys(m.items);
                    names.forEach((a, i) => names.slice(i + 1).forEach((b) => {
                        if (m.items[a] && m.items[b] && overlap(m.items[a], m.items[b])) fail(`${l}; the ${a} and the ${b} overlap`);
                    }));
                    if (m.navScroll > m.navClient) fail(`${l}; the nav overflows (${m.navScroll} > ${m.navClient})`);
                    // Spec specs/landing-nav-phone-login.md: the wordmark at
                    // every width, the login an icon below 640px
                    if (!m.wordmarkShown) fail(`${l}; the word REDCHECK is hidden`);
                    const name = lang === 'en' ? 'Log in' : 'Iniciar sesión';
                    if (m.authText !== name) fail(`${l}; the login's name is "${m.authText}", not "${name}"`);
                    if (phone) {
                        if (m.items.login && m.items.login.width > 40) fail(`${l}; the login button is ${m.items.login.width.toFixed(0)}px wide, more than 40px`);
                        if (m.authTextBox.width > 1 || m.authTextBox.height > 1) fail(`${l}; the login text shows below 640px`);
                    } else if (m.authTextBox.width <= 1) {
                        fail(`${l}; the login text is hidden from 640px up`);
                    }
                    if (m.fixedBottomLeft.length) fail(`${l}; something fixed sits in the bottom left quarter (${m.fixedBottomLeft.join(', ')})`);
                }

                // The theme button toggles the dark class
                const before = await page.evaluate(() => document.documentElement.classList.contains('dark'));
                await page.click('#theme-toggle');
                const after = await page.evaluate(() => document.documentElement.classList.contains('dark'));
                if (before === after) fail(`${label}; clicking #theme-toggle did not toggle the dark class`);
                await context.close();

                // The screenshots, in Spanish, after the hero's pen
                if (SHOTS[label]) {
                    const shotContext = await browser.newContext({ viewport: { width, height: 800 }, colorScheme: scheme, ...(phone ? { hasTouch: true, isMobile: true } : {}) });
                    const shotPage = await shotContext.newPage();
                    await shotPage.goto(origin + path, { waitUntil: 'load' });
                    await shotPage.waitForTimeout(2600);
                    await shotPage.screenshot({ path: SHOTS[label] });
                    await shotContext.close();
                }
            }
        }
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
