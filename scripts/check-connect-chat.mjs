// Checks the Connect AI chat's loop (spec specs/landing-connect-chat-loop.md):
// the chat keeps its size, types, waves, streams, ends on the built markup and
// starts again; still under reduced motion; English after a language change.
// Serves dist/ itself, like the other checks (run `npm run build` first), and
// drives the page in Playwright's Chromium. Prints one line per failure and
// exits 1, or prints "ok" and exits 0.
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

// Runs in the page; what the chat shows now
const state = () => {
    const root = document.getElementById('connect-chat');
    const lang = document.documentElement.lang === 'en' ? 'en' : 'es';
    const shown = (el) => getComputedStyle(el).visibility === 'visible' && !el.classList.contains('is-ghosted');
    const parts = [
        root.querySelector('.chat-bubble'),
        root.querySelector('.chat-status'),
        ...root.querySelectorAll('.chat-stream'),
    ];
    const input = root.querySelector('.chat-input');
    const typed = input.querySelector('.chat-ghost')?.textContent ?? '';
    const wave = root.querySelector('.chat-status .chat-wave');
    return {
        height: root.getBoundingClientRect().height,
        bubbleShown: shown(parts[0]),
        typed,
        message: parts[0].getAttribute(`data-${lang}`),
        waveLetters: wave ? wave.children.length : 0,
        waveAnimated: wave ? getComputedStyle(wave.children[0]).animationName !== 'none' : false,
        statusLength: [...parts[1].getAttribute(`data-${lang}`)].length,
        // Every part shown whole, with the text of its markup in this language
        whole: parts.every((el) => shown(el) && el.textContent.trim() === el.getAttribute(`data-${lang}`)),
        rowsShown: [...root.querySelectorAll('.chat-row')].every((r) => getComputedStyle(r).visibility === 'visible'),
    };
};

async function open(browser, options) {
    const context = await browser.newContext(options);
    const page = await context.newPage();
    await page.goto(base, { waitUntil: 'load' });
    await page.evaluate(() => document.getElementById('connect-chat').scrollIntoView({ block: 'center', behavior: 'instant' }));
    return { context, page };
}

// Follows one whole cycle from load, sampling every 250ms
async function cycle(page, label) {
    const start = Date.now();
    const first = await page.evaluate(state);
    let typedEarly = false;
    let bubbleHiddenEarly = false;
    let waved = false;
    let whole = false;
    let restarted = false;
    let maxDrift = 0;
    while (Date.now() - start < 20000) {
        const s = await page.evaluate(state);
        const at = Date.now() - start;
        maxDrift = Math.max(maxDrift, Math.abs(s.height - first.height));
        if (at < 4000 && s.typed.length > 0 && s.message.startsWith(s.typed) && !s.bubbleShown) {
            typedEarly = true;
            bubbleHiddenEarly = true;
        }
        if (s.waveLetters > 0 && s.waveLetters === s.statusLength && s.waveAnimated) waved = true;
        if (at > 12000 && at < 14000 && s.whole && s.rowsShown) whole = true;
        if (whole && at > 14000 && !s.bubbleShown) {
            restarted = true;
            break;
        }
        await page.waitForTimeout(250);
    }
    if (maxDrift > 1) fail(`${label}; the chat's height moved by ${maxDrift.toFixed(1)}px during a cycle`);
    if (!typedEarly || !bubbleHiddenEarly) fail(`${label}; within 4s the input does not show part of the message with the bubble hidden`);
    if (!waved) fail(`${label}; the status line never had one animated span per letter`);
    if (!whole) fail(`${label}; at about 13s the chat does not show its whole markup`);
    if (!restarted) fail(`${label}; the cycle did not start again within 20s`);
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
    const phone = { viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true };

    for (const [label, options] of [['desktop', desktop], ['phone', phone]]) {
        const { context, page } = await open(browser, options);
        await cycle(page, label);
        await context.close();
    }

    // Reduced motion; the still picture at load, and it stays
    {
        const { context, page } = await open(browser, { ...desktop, reducedMotion: 'reduce' });
        const atLoad = await page.evaluate(state);
        await page.waitForTimeout(3000);
        const later = await page.evaluate(state);
        if (!atLoad.whole || !atLoad.rowsShown || !later.whole || !later.rowsShown) fail('desktop with reduced motion; the still picture does not show');
        await context.close();
    }

    // English; after the switch the cycle ends on the English texts
    {
        const { context, page } = await open(browser, desktop);
        await page.waitForTimeout(2000);
        await page.click('#lang-toggle');
        await page.waitForFunction(() => document.documentElement.lang === 'en');
        const start = Date.now();
        let whole = false;
        while (Date.now() - start < 16000) {
            const s = await page.evaluate(state);
            if (s.whole && s.rowsShown) {
                whole = true;
                break;
            }
            await page.waitForTimeout(250);
        }
        if (!whole) fail('desktop in English; the cycle never ends on the English texts');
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
