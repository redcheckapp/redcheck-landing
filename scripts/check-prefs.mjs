// Checks that the theme and language chosen on one page of the landing hold
// on the others (spec specs/landing-prefs-persist.md). Serves dist/ itself
// (run `npm run build` first) and drives Chromium twice: on 127.0.0.1, where
// the shared .redcheckapp.com cookie is rejected, and as
// https://redcheckapp.com, with requests routed to dist/, where it is
// accepted. Prints one line per failure and exits 1, or prints "ok" and
// exits 0.
import { existsSync } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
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
    '.xml': 'application/xml',
};

// A URL path to a file in dist/; "/about" and "/about/" are its index.html
const fileFor = async (pathname) => {
    let path = normalize(decodeURIComponent(pathname)).replace(/^(\.\.[/\\])+/, '');
    if (path.endsWith('/')) path += 'index.html';
    else if (!extname(path)) {
        try {
            if ((await stat(join('dist', path))).isDirectory()) path += '/index.html';
        } catch { /* not there; 404 below */ }
    }
    try {
        return { body: await readFile(join('dist', path)), type: TYPES[extname(path)] ?? 'application/octet-stream' };
    } catch {
        return null;
    }
};

const server = createServer(async (req, res) => {
    const file = await fileFor(new URL(req.url, 'http://x').pathname);
    if (!file) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': file.type });
    res.end(file.body);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const LOCAL = `http://127.0.0.1:${server.address().port}`;
const SITE = 'https://redcheckapp.com';

const failures = [];
const fail = (msg) => failures.push(msg);

const state = (page) => page.evaluate(() => ({
    theme: document.documentElement.classList.contains('dark') ? 'dark' : 'light',
    lang: document.documentElement.lang,
}));

const expectState = async (page, want, label) => {
    const s = await state(page);
    if (s.theme !== want.theme) fail(`${label}; the theme is ${s.theme}, not ${want.theme}`);
    if (s.lang !== want.lang) fail(`${label}; the language is "${s.lang}", not "${want.lang}"`);
};

// Clicks through the DOM, since below 1024px the controls sit in the closed menu
const click = (page, selector) => page.evaluate((sel) => document.querySelector(sel).click(), selector);

const choose = async (page, want) => {
    const s = await state(page);
    if (s.theme !== want.theme) await click(page, '#theme-toggle');
    if (s.lang !== want.lang) await click(page, '#lang-toggle');
    await page.waitForTimeout(50);
};

// Follows a navbar link (or the logo) and waits for the new page
const follow = async (page, href, base) => {
    const selector = href === '/' ? '#smart-navbar-container a[href="/"]' : `#nav-menu a[href="${href}"]`;
    await Promise.all([
        page.waitForURL((url) => url.pathname.replace(/\/$/, '') === href.replace(/\/$/, ''), { waitUntil: 'load' }),
        click(page, selector),
    ]);
};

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

    const setups = [
        { name: '127.0.0.1', base: LOCAL, route: false },
        { name: 'redcheckapp.com', base: SITE, route: true },
    ];

    for (const setup of setups) {
        for (const scheme of ['dark', 'light']) {
            for (const stale of setup.route ? [false, true] : [false]) {
                const label = `${setup.name}, system ${scheme}${stale ? ', stale host cookie rc_theme=dark' : ''}`;
                const context = await browser.newContext({ locale: 'es-ES', viewport: { width: 1440, height: 900 }, colorScheme: scheme });
                if (setup.route) {
                    await context.route(`${SITE}/**`, async (route) => {
                        const file = await fileFor(new URL(route.request().url()).pathname);
                        if (!file) return route.fulfill({ status: 404, body: '' });
                        return route.fulfill({ status: 200, contentType: file.type, body: file.body });
                    });
                    // Anything else (the app, fonts from elsewhere) never leaves the machine
                    await context.route((url) => !url.href.startsWith(SITE), (route) => route.abort());
                }
                if (stale) {
                    // Host-only, as an older landing or the app could have left it
                    await context.addCookies([{ name: 'rc_theme', value: 'dark', url: `${SITE}/` }]);
                }
                const page = await context.newPage();
                await page.goto(`${setup.base}/`, { waitUntil: 'load' });

                // Nothing saved yet: the system's scheme and Spanish
                if (!stale) await expectState(page, { theme: scheme, lang: 'es' }, `${label}; first visit`);

                // Choose the other theme (light with a stale dark cookie) and English
                const chosen = { theme: stale ? 'light' : scheme === 'dark' ? 'light' : 'dark', lang: 'en' };
                await choose(page, chosen);
                await expectState(page, chosen, `${label}; right after choosing on /`);

                for (const path of ['/about', '/connect']) {
                    await follow(page, path, setup.base);
                    await expectState(page, chosen, `${label}; ${path} by the navbar link`);
                    await page.goto(`${setup.base}${path}/`, { waitUntil: 'load' });
                    await expectState(page, chosen, `${label}; ${path}/ by loading the URL`);
                }

                // Back the other way, chosen on /connect/
                const back = { theme: chosen.theme === 'dark' ? 'light' : 'dark', lang: 'es' };
                await choose(page, back);
                await follow(page, '/', setup.base);
                await expectState(page, back, `${label}; / by the logo after switching back on /connect/`);
                await page.goto(`${setup.base}/about/`, { waitUntil: 'load' });
                await expectState(page, back, `${label}; /about/ by loading the URL after switching back`);

                await context.close();
            }
        }
    }

    // With nothing saved, the system's language and theme (spec
    // specs/landing-prefs-system.md); Spanish only for a Spanish browser
    for (const [locale, lang] of [['es-ES', 'es'], ['es-MX', 'es'], ['en-US', 'en'], ['fr-FR', 'en']]) {
        const context = await browser.newContext({ locale, viewport: { width: 1440, height: 900 } });
        const page = await context.newPage();
        await page.goto(`${LOCAL}/`, { waitUntil: 'load' });
        const s = await state(page);
        if (s.lang !== lang) fail(`browser in ${locale}, nothing saved; the language is "${s.lang}", not "${lang}"`);
        if (lang === 'en') {
            const login = await page.evaluate(() => document.querySelector('#smart-auth-text').textContent.trim());
            if (login !== 'Log in') fail(`browser in ${locale}, nothing saved; the texts are not in English (the login reads "${login}")`);
        }
        await context.close();
    }

    // The theme follows the system live until the visitor chooses
    {
        const context = await browser.newContext({ locale: 'es-ES', viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
        const page = await context.newPage();
        await page.goto(`${LOCAL}/about/`, { waitUntil: 'load' });
        await expectState(page, { theme: 'light', lang: 'es' }, 'system light; on load');
        await page.emulateMedia({ colorScheme: 'dark' });
        await page.waitForTimeout(100);
        await expectState(page, { theme: 'dark', lang: 'es' }, 'the system switched to dark with the page open');
        await page.emulateMedia({ colorScheme: 'light' });
        await page.waitForTimeout(100);
        await expectState(page, { theme: 'light', lang: 'es' }, 'the system switched back to light with the page open');
        const saved = await page.evaluate(() => ({ cookie: document.cookie, theme: localStorage.getItem('theme'), lang: localStorage.getItem('lang') }));
        if (saved.theme || saved.lang || /rc_(theme|lang)=/.test(saved.cookie)) fail(`following the system saved something (${JSON.stringify(saved)})`);
        // Pressing the button wins over the system from then on
        await click(page, '#theme-toggle');
        await page.waitForTimeout(50);
        await page.emulateMedia({ colorScheme: 'dark' });
        await page.waitForTimeout(100);
        await page.emulateMedia({ colorScheme: 'light' });
        await page.waitForTimeout(100);
        await expectState(page, { theme: 'dark', lang: 'es' }, 'chose dark, then the system went dark and back to light');
        await page.goto(`${LOCAL}/`, { waitUntil: 'load' });
        await expectState(page, { theme: 'dark', lang: 'es' }, 'chose dark with the system light, then loaded /');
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
