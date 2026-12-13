// Checks the AI picker on /connect (spec specs/landing-connect-picker.md):
// Claude first, one panel at a time, the hash, the keyboard, and all three
// panels without JavaScript. Serves dist/ itself, like the other checks (run
// `npm run build` first), and drives the page in Playwright's Chromium.
// Prints one line per failure and exits 1, or prints "ok" and exits 0.
import { existsSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

if (!existsSync('dist/connect/index.html')) {
    console.error('dist/connect/index.html is missing; run npm run build first');
    process.exit(1);
}

const TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.svg': 'image/svg+xml',
    '.png': 'image/png',
    '.webp': 'image/webp',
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
const base = `http://127.0.0.1:${server.address().port}/connect/`;

const failures = [];
const fail = (msg) => failures.push(msg);

// The ids of the panels visible now, and the selected tab's assistant
const visible = (page) =>
    page.evaluate(() => ({
        panels: [...document.querySelectorAll('.connect-panel')].filter((p) => p.getClientRects().length > 0).map((p) => p.id),
        selected: document.querySelector('[role="tab"][aria-selected="true"]')?.dataset.assistant ?? null,
        hash: location.hash,
    }));

// Part 15: the shown panel's digits in boli, visible, and its steps on the rules
const notebook = (page) =>
    page.evaluate(() => {
        const panel = [...document.querySelectorAll('.connect-panel')].find((p) => p.getClientRects().length > 0);
        const paper = document.querySelector('.connect-paper');
        const rule = parseFloat(getComputedStyle(paper).getPropertyValue('--rule'));
        const top = paper.getBoundingClientRect().top;
        const paths = [...panel.querySelectorAll('.connect-digit path')];
        return {
            digits: paths.length,
            colors: paths.map((p) => getComputedStyle(p).stroke),
            shown: paths.map((p) => getComputedStyle(p).visibility === 'visible'),
            steps: [...panel.querySelectorAll('.connect-step')].map((s) => ({
                lineHeight: parseFloat(getComputedStyle(s).lineHeight),
                offset: (s.getBoundingClientRect().top - top) / rule,
            })),
            rule,
        };
    });

async function expectNotebook(page, label) {
    await page.waitForTimeout(1500);
    const n = await notebook(page);
    if (n.digits !== 4) fail(`${label}; the panel has ${n.digits} digits, not 4`);
    n.colors.forEach((c, i) => {
        if (c !== 'rgb(204, 34, 41)') fail(`${label}; digit ${i + 1} is ${c}, not boli`);
    });
    if (!n.shown.every(Boolean)) fail(`${label}; not every digit is drawn 1.5s after the panel shows`);
    // No note above the steps (spec specs/landing-connect-no-notes.md), so the
    // first step is on the paper's first line, one rule in
    if (n.steps[0] && Math.abs(n.steps[0].offset - 1) * n.rule > 1) fail(`${label}; the first step starts ${(n.steps[0].offset * n.rule).toFixed(1)}px into the paper, not on its first line (${n.rule}px)`);
    n.steps.forEach((s, i) => {
        if (Math.abs(s.lineHeight - n.rule) > 0.5) fail(`${label}; step ${i + 1}'s line height is ${s.lineHeight}px, not the ${n.rule}px rule`);
        if (Math.abs(s.offset - Math.round(s.offset)) * n.rule > 1) fail(`${label}; step ${i + 1} starts ${(s.offset * n.rule).toFixed(1)}px into the paper, off its rule`);
    });
}

async function expectOnly(page, id, label) {
    const v = await visible(page);
    if (v.panels.length !== 1 || v.panels[0] !== id) fail(`${label}; visible panels are [${v.panels.join(', ')}], not [${id}]`);
    if (v.selected !== id) fail(`${label}; the selected tab is ${v.selected}, not ${id}`);
    return v;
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
    const sizes = [
        ['desktop', { viewport: { width: 1440, height: 900 } }],
        ['phone', { viewport: { width: 360, height: 800 }, hasTouch: true, isMobile: true }],
    ];

    for (const [label, options] of sizes) {
        const context = await browser.newContext({ locale: 'es-ES', ...options });
        const page = await context.newPage();
        await page.goto(base, { waitUntil: 'load' });
        await expectOnly(page, 'claude', `${label}; on load`);
        await expectNotebook(page, `${label}; Claude on load`);

        await page.click('#tab-gemini');
        if (label === 'desktop') {
            // Part 16: the chosen name's line draws itself, the others stay hidden
            const line = () =>
                page.evaluate(() =>
                    ['claude', 'chatgpt', 'gemini'].map((id) => {
                        const path = document.querySelector(`#tab-${id} .connect-tab-pen path`);
                        const style = getComputedStyle(path);
                        return { id, offset: parseFloat(style.strokeDashoffset), visible: style.visibility === 'visible' };
                    }),
                );
            await page.waitForTimeout(50);
            const early = (await line()).find((l) => l.id === 'gemini');
            if (!(early.offset > 0.5)) fail(`desktop; 50ms after choosing Gemini its line's dash offset is ${early.offset}, already drawn`);
            await page.waitForTimeout(950);
            const late = await line();
            const gemini = late.find((l) => l.id === 'gemini');
            if (gemini.offset !== 0 || !gemini.visible) fail(`desktop; 1s after choosing Gemini its line is not drawn (offset ${gemini.offset})`);
            late.filter((l) => l.id !== 'gemini' && l.visible).forEach((l) => fail(`desktop; the line under ${l.id} shows while Gemini is chosen`));
        }
        const v = await expectOnly(page, 'gemini', `${label}; after clicking Gemini`);
        await expectNotebook(page, `${label}; after choosing Gemini`);
        if (v.hash !== '#gemini') fail(`${label}; after clicking Gemini the hash is "${v.hash}", not "#gemini"`);

        await page.keyboard.press('ArrowLeft');
        await expectOnly(page, 'chatgpt', `${label}; after ArrowLeft from Gemini`);
        await page.keyboard.press('End');
        await expectOnly(page, 'gemini', `${label}; after End`);
        await page.keyboard.press('Home');
        await expectOnly(page, 'claude', `${label}; after Home`);

        await page.goto(`${base}#chatgpt`, { waitUntil: 'load' });
        await page.reload({ waitUntil: 'load' });
        await expectOnly(page, 'chatgpt', `${label}; loading /connect#chatgpt`);
        await context.close();
    }

    // Part 17: from lg up every step of every assistant is one rule tall, in
    // both languages
    for (const [width, height] of [[1440, 900], [1024, 768]]) {
        const context = await browser.newContext({ locale: 'es-ES', viewport: { width, height } });
        const page = await context.newPage();
        await page.goto(base, { waitUntil: 'load' });
        for (const lang of ['es', 'en']) {
            if (lang === 'en') {
                // Through the DOM: below 1024px it is in the closed menu (spec specs/landing-nav-menu.md)
                await page.evaluate(() => document.querySelector('#lang-toggle').click());
                await page.waitForFunction(() => document.documentElement.lang === 'en');
            }
            for (const id of ['claude', 'chatgpt', 'gemini']) {
                await page.click(`#tab-${id}`);
                const heights = await page.evaluate((panelId) => {
                    const rule = parseFloat(getComputedStyle(document.querySelector('.connect-paper')).getPropertyValue('--rule'));
                    return [...document.querySelectorAll(`#${panelId} .connect-step`)].map((s) => [s.getBoundingClientRect().height, rule]);
                }, id);
                heights.forEach(([h, rule], i) => {
                    if (Math.abs(h - rule) > 1) fail(`${width}x${height} ${lang}; ${id} step ${i + 1} is ${h.toFixed(1)}px tall, not one ${rule}px line`);
                });
            }
        }
        await context.close();
    }

    // The connector URL on one line, the copy button only its icon (spec
    // specs/landing-connect-url-one-line.md)
    for (const width of [360, 390, 430, 1440]) {
        const phone = width < 640;
        const context = await browser.newContext({ locale: 'es-ES', viewport: { width, height: 800 }, ...(phone ? { hasTouch: true, isMobile: true } : {}) });
        await context.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(base).origin });
        const page = await context.newPage();
        await page.goto(base, { waitUntil: 'load' });
        const l = `${width} URL`;
        const measure = () =>
            page.evaluate(() => {
                const code = document.querySelector('.connect-url');
                const button = document.querySelector('.connect-copy');
                const cs = getComputedStyle(code);
                const px = (v) => parseFloat(cs[v]);
                const c = code.getBoundingClientRect();
                const b = button.getBoundingClientRect();
                const visibleText = [...button.querySelectorAll('*')]
                    .filter((el) => el.children.length === 0 && el.textContent.trim() && el.getClientRects().length > 0)
                    .filter((el) => { const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1; })
                    .map((el) => el.textContent.trim());
                const shown = (sel) => { const el = button.querySelector(sel); return !!el && el.getClientRects().length > 0; };
                return {
                    height: c.height,
                    oneLine: px('lineHeight') + px('paddingTop') + px('paddingBottom') + px('borderTopWidth') + px('borderBottomWidth'),
                    overflow: code.scrollWidth - code.clientWidth,
                    code: { top: c.top, bottom: c.bottom, right: c.right },
                    button: { top: b.top, bottom: b.bottom, left: b.left, width: b.width, height: b.height },
                    visibleText,
                    name: button.querySelector('[data-copy-label]').textContent.trim(),
                    check: shown('[data-copy-done]'),
                    copy: shown('[data-copy-icon]'),
                };
            });
        const m = await measure();
        if (m.height > m.oneLine + 1) fail(`${l}; the URL's box is ${m.height.toFixed(0)}px tall, more than one ${m.oneLine.toFixed(0)}px line`);
        if (m.overflow > 0) fail(`${l}; the URL overflows its box by ${m.overflow}px`);
        if (m.button.left < m.code.right - 0.5 || m.button.top > m.code.bottom || m.button.bottom < m.code.top) fail(`${l}; the copy button is not beside the URL`);
        if (Math.abs(m.button.width - 44) > 0.5 || Math.abs(m.button.height - 44) > 0.5) fail(`${l}; the copy button is ${m.button.width.toFixed(0)} by ${m.button.height.toFixed(0)}px, not a 44px square`);
        if (m.visibleText.length) fail(`${l}; the copy button shows "${m.visibleText.join(' ')}"`);
        if (m.name !== 'Copiar') fail(`${l}; the copy button's name is "${m.name}", not "Copiar"`);
        if (!m.copy || m.check) fail(`${l}; before copying the button does not show only the copy icon`);
        await page.click('.connect-copy');
        await page.waitForTimeout(200);
        const after = await measure();
        if (!after.check || after.copy) fail(`${l}; after copying the button does not show the check`);
        if (after.name !== 'Copiado') fail(`${l}; after copying the button's name is "${after.name}", not "Copiado"`);
        await context.close();
    }

    // Without JavaScript all three panels show
    {
        const context = await browser.newContext({ locale: 'es-ES', viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
        const page = await context.newPage();
        await page.goto(base, { waitUntil: 'load' });
        const v = await visible(page);
        if (v.panels.length !== 3) fail(`no JavaScript; ${v.panels.length} panels are visible, not 3`);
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
