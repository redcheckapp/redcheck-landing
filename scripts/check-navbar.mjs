// Checks the navbar on /, /connect/ and /about/ at every width from 360 to
// 1440, in both languages. Below 1024px (spec specs/landing-nav-menu.md) the
// bar is the logo and the menu button, and the menu opens as a panel with the
// four links, the language and theme buttons and the two account buttons,
// closing on Escape and on a link. From 1024px the bar holds all of it in one
// line, in order, with aria-current on the page's link (spec
// specs/landing-nav-desktop.md), and nothing is fixed in the bottom left corner. Also saves screenshots into
// .screenshots/. Serves dist/ itself, like the other checks (run `npm run
// build` first), and drives the page in Playwright's Chromium. Prints one
// line per failure and exits 1, or prints "ok" and exits 0.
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
    '/ 360 light': ['.screenshots/nav-360-light.png', '.screenshots/nav-360-light-open.png'],
    '/ 360 dark': ['.screenshots/nav-360-dark.png', '.screenshots/nav-360-dark-open.png'],
    '/ 768 light': ['.screenshots/nav-768-light.png', '.screenshots/nav-768-light-open.png'],
    '/ 1024 light': ['.screenshots/nav-1024-light.png'],
    '/ 1440 light': ['.screenshots/nav-1440-light.png'],
    '/ 1440 dark': ['.screenshots/nav-1440-dark.png'],
};

// Every item the navbar can show, with its box when shown (null when not)
const measure = (page) =>
    page.evaluate(() => {
        const shown = (el) => {
            if (!el) return null;
            const r = el.getBoundingClientRect();
            const s = getComputedStyle(el);
            return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' ? r.toJSON() : null;
        };
        const menu = document.querySelector('#nav-menu');
        const link = (href) => shown(menu.querySelector(`a[href="${href}"]`));
        const fixedBottomLeft = [...document.querySelectorAll('body *')]
            .filter((el) => getComputedStyle(el).position === 'fixed' && el.getClientRects().length > 0)
            .filter((el) => {
                const r = el.getBoundingClientRect();
                return r.left < innerWidth / 2 && r.bottom > innerHeight / 2 && r.width > 0 && r.height > 0;
            })
            .map((el) => el.id || el.className.toString().slice(0, 40));
        const nav = document.querySelector('#smart-navbar-container nav');
        return {
            logo: shown(nav.querySelector('a[href="/"]')),
            wordmark: shown(nav.querySelector('.nav-wordmark')),
            button: shown(document.querySelector('#nav-menu-button')),
            expanded: document.querySelector('#nav-menu-button').getAttribute('aria-expanded'),
            panel: shown(menu),
            features: link('/#features'),
            how: link('/#how-it-works'),
            connect: link('/connect'),
            about: link('/about'),
            lang: shown(document.querySelector('#lang-toggle')),
            theme: shown(document.querySelector('#theme-toggle')),
            login: shown(document.querySelector('#smart-auth-btn')),
            register: shown([...menu.querySelectorAll('a')].find((a) => a.href.endsWith('/register'))),
            authText: document.querySelector('#smart-auth-text').textContent.trim(),
            linkIcons: menu.querySelectorAll('.nav-menu-links a svg, .nav-menu-links a img').length,
            current: [...menu.querySelectorAll('a[aria-current="page"]')].map((a) => a.getAttribute('href')),
            // The language and theme controls (spec specs/landing-nav-settings.md)
            settings: ['#lang-toggle', '#theme-toggle'].map((sel) => {
                const b = document.querySelector(sel);
                const s = getComputedStyle(b);
                const segs = [...b.querySelectorAll('.nav-opt')];
                const dark = document.documentElement.classList.contains('dark');
                const en = document.documentElement.lang === 'en';
                const currentIndex = sel === '#lang-toggle' ? (en ? 1 : 0) : (dark ? 1 : 0);
                return {
                    text: b.innerText.trim(),
                    segs: segs.filter((o) => shown(o)).map((o) => o.getBoundingClientRect().width),
                    currentFill: segs[currentIndex] ? getComputedStyle(segs[currentIndex]).backgroundColor : '',
                    otherFill: segs[1 - currentIndex] ? getComputedStyle(segs[1 - currentIndex]).backgroundColor : '',
                    border: ['Top', 'Right', 'Bottom', 'Left'].some((side) => parseFloat(s[`border${side}Width`]) > 0 && s[`border${side}Style`] !== 'none'),
                    background: s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.backgroundColor !== 'transparent',
                };
            }),
            ink: getComputedStyle(menu.querySelector('a[href="/about"]')).color,
            inkWide: getComputedStyle(document.querySelector('.nav-wordmark')).color,
            rule: (() => {
                const s = getComputedStyle(menu.querySelector('.nav-menu-account'), '::before');
                return s.content !== 'none' && s.display !== 'none' ? { w: parseFloat(s.width), h: parseFloat(s.height) } : null;
            })(),
            navScroll: nav.scrollWidth,
            navClient: nav.clientWidth,
            focused: document.activeElement?.id ?? '',
            fixedBottomLeft,
            viewport: { w: innerWidth, h: innerHeight },
        };
    });

// Long enough for the menu's motion to end (spec specs/landing-nav-menu-motion.md)
const MOTION_MS = 500;

const overlap = (a, b) => a.left < b.right - 0.5 && b.left < a.right - 0.5 && a.top < b.bottom - 0.5 && b.top < a.bottom - 0.5;
const inside = (b, v) => b.left >= -0.5 && b.right <= v.w + 0.5 && b.top >= -0.5 && b.bottom <= v.h + 0.5;
const noOverlap = (l, m, names) =>
    names.forEach((a, i) => names.slice(i + 1).forEach((b) => {
        if (m[a] && m[b] && overlap(m[a], m[b])) fail(`${l}; the ${a} and the ${b} overlap`);
    }));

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

    for (const path of ['/', '/connect/', '/about/']) {
        for (const width of [360, 390, 430, 768, 1024, 1280, 1440]) {
            for (const scheme of ['light', 'dark']) {
                const label = `${path} ${width} ${scheme}`;
                if (scheme === 'dark' && !SHOTS[label]) continue;
                const narrow = width < 1024;
                const phone = width < 640;
                const context = await browser.newContext({ locale: 'es-ES', viewport: { width, height: 800 }, colorScheme: scheme, ...(phone ? { hasTouch: true, isMobile: true } : {}) });
                const page = await context.newPage();
                await page.goto(origin + path, { waitUntil: 'load' });
                await page.evaluate(() => document.fonts.ready);

                for (const lang of ['es', 'en']) {
                    const l = `${label} ${lang}`;
                    const name = lang === 'en' ? 'Log in' : 'Iniciar sesión';
                    let m = await measure(page);
                    if (m.navScroll > m.navClient) fail(`${l}; the nav overflows (${m.navScroll} > ${m.navClient})`);
                    if (!m.wordmark) fail(`${l}; the word REDCHECK is hidden`);
                    if (m.fixedBottomLeft.length) fail(`${l}; something fixed sits in the bottom left quarter (${m.fixedBottomLeft.join(', ')})`);

                    if (narrow) {
                        // The bar: the logo and the menu button, nothing else
                        if (!m.button) { fail(`${l}; no menu button below 1024px`); continue; }
                        if (m.panel || m.expanded !== 'false') fail(`${l}; the menu is open before pressing the button`);
                        for (const item of ['features', 'how', 'connect', 'about', 'lang', 'theme', 'login', 'register']) {
                            if (m[item]) fail(`${l}; the ${item} shows in the bar while the menu is closed`);
                        }
                        if (!inside(m.button, m.viewport)) fail(`${l}; the menu button is outside the viewport`);
                        if (m.logo && overlap(m.logo, m.button)) fail(`${l}; the logo and the menu button overlap`);

                        // Open: it moves (spec specs/landing-nav-menu-motion.md),
                        // then everything is in the panel, inside the viewport
                        await page.click('#nav-menu-button');
                        const moving = await page.evaluate(() => ({
                            panel: document.querySelector('#nav-menu').getAnimations().length,
                            lines: document.querySelector('.nav-menu-lines > span').getAnimations().length,
                        }));
                        if (!moving.panel) fail(`${l}; the panel has no animation right after opening`);
                        if (!moving.lines) fail(`${l}; the lines do not move into the X`);
                        await page.waitForTimeout(MOTION_MS);
                        m = await measure(page);
                        if (m.expanded !== 'true') fail(`${l}; the menu button is not aria-expanded="true" once pressed`);
                        if (!m.panel) { fail(`${l}; pressing the menu button shows no panel`); }
                        else if (Math.abs(m.panel.bottom - m.viewport.h) > 1) fail(`${l}; the panel ends at ${m.panel.bottom.toFixed(0)}, not at the screen's bottom ${m.viewport.h}`);
                        // Nothing of the page shows through, on a 40px grid over
                        // the panel (spec specs/landing-footer-rule-menu-cover.md)
                        const through = await page.evaluate(() => {
                            const top = document.querySelector('#smart-navbar-container').getBoundingClientRect().bottom + 2;
                            const hits = new Set();
                            for (let y = top; y <= innerHeight - 2; y += 40) {
                                for (let x = 2; x <= innerWidth - 2; x += 40) {
                                    const el = document.elementFromPoint(x, y);
                                    if (!el || !el.closest('#nav-menu')) hits.add(el ? `${el.tagName.toLowerCase()}.${el.className.toString().slice(0, 30)} at ${Math.round(x)},${Math.round(y)}` : `nothing at ${Math.round(x)},${Math.round(y)}`);
                                }
                            }
                            const y = innerHeight - 2;
                            for (let x = 2; x <= innerWidth - 2; x += 40) {
                                const el = document.elementFromPoint(x, y);
                                if (!el || !el.closest('#nav-menu')) hits.add(el ? `${el.tagName.toLowerCase()}.${el.className.toString().slice(0, 30)} at ${Math.round(x)},${y}` : `nothing at ${Math.round(x)},${y}`);
                            }
                            return [...hits].slice(0, 5);
                        });
                        if (through.length) fail(`${l}; the page shows through the open menu (${through.join('; ')})`);
                        const items = ['features', 'how', 'connect', 'about', 'lang', 'theme', 'login', 'register'];
                        for (const item of items) {
                            if (!m[item]) fail(`${l}; the open menu has no ${item}`);
                            else if (!inside(m[item], m.viewport)) fail(`${l}; the ${item} is outside the viewport`);
                        }
                        noOverlap(l, m, items);
                        if (m.authText !== name) fail(`${l}; the login's name is "${m.authText}", not "${name}"`);

                        // The segmented toggles between the links and the
                        // account buttons (spec specs/landing-nav-settings-toggle.md)
                        if (m.about && m.login && m.lang && m.theme) {
                            if (m.lang.top < m.about.bottom - 0.5 || m.theme.top < m.about.bottom - 0.5) fail(`${l}; the toggles are not below "Sobre RedCheck"`);
                            if (m.lang.bottom > m.login.top + 0.5 || m.theme.bottom > m.login.top + 0.5) fail(`${l}; the toggles are not above "Iniciar sesión"`);
                            if (Math.abs(m.lang.top - m.theme.top) > 1) fail(`${l}; the language and theme toggles are not on one row`);
                            // Together as wide as the login (spec specs/landing-nav-toggles-align.md)
                            if (Math.abs(m.lang.left - m.login.left) > 1) fail(`${l}; the language toggle starts at ${m.lang.left.toFixed(0)}, not at the login's ${m.login.left.toFixed(0)}`);
                            if (Math.abs(m.theme.right - m.login.right) > 1) fail(`${l}; the theme toggle ends at ${m.theme.right.toFixed(0)}, not at the login's ${m.login.right.toFixed(0)}`);
                            if (Math.abs(m.lang.width - m.theme.width) > 1) fail(`${l}; the toggles are ${m.lang.width.toFixed(0)} and ${m.theme.width.toFixed(0)}px wide, not equal`);
                        }
                        ['lang', 'theme'].forEach((item, i) => {
                            const box = m[item];
                            const st = m.settings[i];
                            if (!box) return;
                            if (Math.abs(box.height - 40) > 1) fail(`${l}; the ${item} toggle is ${box.height.toFixed(0)}px tall, not 40`);
                            if (st.segs.length !== 2) fail(`${l}; the ${item} toggle shows ${st.segs.length} segments, not 2`);
                            // The whole toggle is the touch target, so it is the
                            // one held to 44px; its segments share it equally
                            if (box.width < 43.5) fail(`${l}; the ${item} toggle is ${box.width.toFixed(0)}px wide, under 44`);
                            if (st.segs.length === 2 && Math.abs(st.segs[0] - st.segs[1]) > 1) fail(`${l}; the ${item} toggle's segments are ${st.segs.map((w) => w.toFixed(0)).join(' and ')}px wide, not equal`);
                            if (/Idioma|Tema|Language|Theme/.test(st.text)) fail(`${l}; the ${item} toggle shows "${st.text}"`);
                            if (st.currentFill !== m.ink) fail(`${l}; the ${item} toggle's current segment is filled ${st.currentFill}, not full ink ${m.ink}`);
                            if (st.otherFill !== 'rgba(0, 0, 0, 0)') fail(`${l}; the ${item} toggle's other segment is filled ${st.otherFill}`);
                        });

                        // The buttons work from the menu
                        if (lang === 'es') {
                            await page.click('#lang-toggle');
                            const htmlLang = await page.evaluate(() => document.documentElement.lang);
                            if (htmlLang !== 'en') fail(`${l}; clicking #lang-toggle in the menu left <html lang> at "${htmlLang}"`);
                            await page.click('#lang-toggle');
                            const before = await page.evaluate(() => document.documentElement.classList.contains('dark'));
                            await page.click('#theme-toggle');
                            const after = await page.evaluate(() => document.documentElement.classList.contains('dark'));
                            if (before === after) fail(`${l}; clicking #theme-toggle in the menu did not toggle the dark class`);
                            await page.click('#theme-toggle');
                        }

                        // Escape closes and gives focus back to the button
                        await page.keyboard.press('Escape');
                        await page.waitForTimeout(MOTION_MS);
                        m = await measure(page);
                        if (m.panel || m.expanded !== 'false') fail(`${l}; Escape did not close the menu`);
                        if (m.focused !== 'nav-menu-button') fail(`${l}; after Escape the focus is on "${m.focused}", not the menu button`);

                        // A link closes it (the about link, which leaves no page behind on /about/)
                        await page.click('#nav-menu-button');
                        await page.waitForTimeout(MOTION_MS);
                        await page.evaluate(() => document.querySelector('#nav-menu a[href="/about"]').addEventListener('click', (e) => e.preventDefault(), { once: true }));
                        await page.click('#nav-menu a[href="/about"]');
                        await page.waitForTimeout(MOTION_MS);
                        m = await measure(page);
                        if (m.panel || m.expanded !== 'false') fail(`${l}; a link in the menu did not close it`);
                    } else {
                        // From 1024px (spec specs/landing-nav-desktop.md): the
                        // whole menu in one line, in order, and no menu button
                        if (m.button) fail(`${l}; the menu button shows from 1024px`);
                        const items = ['logo', 'features', 'how', 'connect', 'about', 'lang', 'theme', 'login', 'register'];
                        for (const item of items) {
                            if (!m[item]) { fail(`${l}; the navbar has no ${item}`); continue; }
                            if (!inside(m[item], m.viewport)) fail(`${l}; the ${item} is outside the viewport`);
                            if (m[item].height > 44) fail(`${l}; the ${item} is ${m[item].height.toFixed(0)}px tall, more than one line`);
                        }
                        noOverlap(l, m, items);
                        const shownItems = items.filter((item) => m[item]);
                        shownItems.slice(1).forEach((item, i) => {
                            if (m[item].left < m[shownItems[i]].left) fail(`${l}; the ${item} is not after the ${shownItems[i]}`);
                        });
                        if (m.linkIcons) fail(`${l}; the links hold ${m.linkIcons} icons`);
                        // The controls quiet, without a box, and a rule before
                        // the account buttons (spec specs/landing-nav-settings.md)
                        ['lang', 'theme'].forEach((item, i) => {
                            const st = m.settings[i];
                            if (st.border) fail(`${l}; the ${item} button has a border`);
                            if (st.background) fail(`${l}; the ${item} button has a background`);
                            if (st.segs.length) fail(`${l}; the ${item} button shows its menu segments`);
                        });
                        if (!m.rule) fail(`${l}; no rule between the controls and the account buttons`);
                        else if (Math.abs(m.rule.w - 1) > 0.1 || Math.abs(m.rule.h - 20) > 0.5) fail(`${l}; the rule is ${m.rule.w} by ${m.rule.h}px, not 1 by 20`);
                        const want = { '/connect/': ['/connect'], '/about/': ['/about'] }[path] ?? [];
                        if (m.current.join() !== want.join()) fail(`${l}; aria-current="page" is on [${m.current.join(', ')}], not [${want.join(', ')}]`);
                        if (m.authText !== name) fail(`${l}; the login's name is "${m.authText}", not "${name}"`);
                        if (lang === 'es') {
                            const before = await page.evaluate(() => document.documentElement.classList.contains('dark'));
                            await page.click('#theme-toggle');
                            const after = await page.evaluate(() => document.documentElement.classList.contains('dark'));
                            if (before === after) fail(`${l}; clicking #theme-toggle did not toggle the dark class`);
                            await page.click('#theme-toggle');
                        }
                    }

                    if (lang === 'es') {
                        await page.evaluate(() => document.querySelector('#lang-toggle').click());
                        await page.waitForTimeout(100);
                        const htmlLang = await page.evaluate(() => document.documentElement.lang);
                        if (htmlLang !== 'en') fail(`${l}; clicking #lang-toggle left <html lang> at "${htmlLang}"`);
                    }
                }
                await context.close();

                // The screenshots, in Spanish, closed and open
                if (SHOTS[label]) {
                    const shotContext = await browser.newContext({ locale: 'es-ES', viewport: { width, height: 800 }, colorScheme: scheme, ...(phone ? { hasTouch: true, isMobile: true } : {}) });
                    const shotPage = await shotContext.newPage();
                    await shotPage.goto(origin + path, { waitUntil: 'load' });
                    await shotPage.waitForTimeout(2600);
                    await shotPage.screenshot({ path: SHOTS[label][0] });
                    if (SHOTS[label][1]) {
                        await shotPage.click('#nav-menu-button');
                        await shotPage.waitForTimeout(MOTION_MS);
                        await shotPage.screenshot({ path: SHOTS[label][1] });
                    }
                    await shotContext.close();
                }
            }
        }

        // Under reduced motion the menu opens and closes at once
        const still = await browser.newContext({ locale: 'es-ES', viewport: { width: 390, height: 800 }, reducedMotion: 'reduce', hasTouch: true, isMobile: true });
        const stillPage = await still.newPage();
        await stillPage.goto(origin + path, { waitUntil: 'load' });
        const l = `${path} 390 reduced motion`;
        await stillPage.click('#nav-menu-button');
        const opened = await stillPage.evaluate(() => {
            const menu = document.querySelector('#nav-menu');
            const r = menu.getBoundingClientRect();
            return { shown: r.height > 0, animations: menu.getAnimations().length + [...menu.querySelectorAll('*')].reduce((n, el) => n + el.getAnimations().length, 0), clip: getComputedStyle(menu).clipPath };
        });
        if (!opened.shown) fail(`${l}; the menu is not shown at once`);
        if (opened.animations) fail(`${l}; the menu animates (${opened.animations} running)`);
        await stillPage.keyboard.press('Escape');
        const closed = await stillPage.evaluate(() => document.querySelector('#nav-menu').getBoundingClientRect().height);
        if (closed > 0) fail(`${l}; the menu does not close at once`);
        await still.close();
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
