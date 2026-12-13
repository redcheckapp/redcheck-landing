// Checks the Features slides (specs/landing-features-slides.md, its size,
// specs/landing-features-slides-size.md, and the connect slide,
// specs/landing-connect-feature.md): five slides, one at a time, the first
// (the chat) passing after 14s and the others after 7s, pausing under the
// pointer, held by a tap or click on the frame, moved by hand, and still under
// reduced motion. Serves dist/ itself, like check-hero-fit.mjs (run
// `npm run build` first), and drives the page in Playwright's Chromium.
// Prints one line per failure and exits 1, or prints "ok" and exits 0.
import { existsSync, mkdirSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

// A little over one 7s interval, and the connect slide's 14s
const ONE_TURN = 8000;
const SLIDES = 5;
const FIRST_MS = 14000;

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

const FRAME = '#features-slides .feature-panel[data-selected] .feature-frame';

// The index of the slide shown, from 0
const shown = (page) =>
    page.evaluate(() => [...document.querySelectorAll('#features-slides .feature-panel')].findIndex((p) => p.hasAttribute('data-selected')));
const slideCount = (page) => page.evaluate(() => document.querySelectorAll('#features-slides .feature-panel').length);
const visibleSlides = (page) =>
    page.evaluate(() => [...document.querySelectorAll('#features-slides .feature-panel')].filter((p) => getComputedStyle(p).visibility === 'visible').length);
// While held, the shown slide's pen line is paused and the controls hold no
// label, only the links (spec specs/landing-features-no-paused.md)
const heldProblems = (page) =>
    page.evaluate(() => {
        const problems = [];
        const path = document.querySelector('#features-slides .feature-panel[data-selected] .feature-pen path');
        const anim = path && path.getAnimations()[0];
        if (!anim) problems.push('the pen line has no animation');
        else if (anim.playState !== 'paused') problems.push(`the pen line is ${anim.playState}, not paused`);
        const controls = document.querySelector('#features-index .features-controls');
        const extra = [...controls.querySelectorAll('*')]
            .filter((el) => !el.closest('.features-links') && el.getClientRects().length > 0 && el.textContent.trim());
        if (extra.length) problems.push(`the controls show "${extra[0].textContent.trim()}"`);
        return problems;
    });
const bandHeight = (page) => page.evaluate(() => document.getElementById('features').getBoundingClientRect().height);
// The shown frame's size, and the slide's height from its name to the controls
const slideSize = (page) =>
    page.evaluate(() => {
        const panel = document.querySelector('#features-slides .feature-panel[data-selected]');
        const frame = panel.querySelector('.feature-frame').getBoundingClientRect();
        const top = panel.querySelector('.feature-title').getBoundingClientRect().top;
        const bottom = document.querySelector('#features-index .features-controls').getBoundingClientRect().bottom;
        const controls = document.querySelector('#features-index .features-controls').getBoundingClientRect();
        const column = document.getElementById('features-index').getBoundingClientRect();
        const band = document.getElementById('features').getBoundingClientRect();
        const heading = document.querySelector('#features h2').getBoundingClientRect();
        const lead = document.querySelector('#features h2 + p').getBoundingClientRect();
        const name = panel.querySelector('.feature-title').getBoundingClientRect();
        const text = panel.querySelector('.feature-text').getBoundingClientRect();
        return {
            width: frame.width, height: frame.height, slide: bottom - top,
            above: heading.top - band.top, leadGap: top - lead.bottom, below: band.bottom - bottom,
            frame: frame.toJSON(), name: name.toJSON(), text: text.toJSON(), column: column.toJSON(), controls: controls.toJSON(),
        };
    });
// Spec specs/landing-features-split.md: no counter showing in the band
const counterShows = (page) =>
    page.evaluate(() => {
        const count = document.querySelector('#features .features-count');
        const visibleCount = !!count && count.getClientRects().length > 0;
        return visibleCount || /\b\d+ (de|of) \d+\b/.test(document.getElementById('features').innerText);
    });
const linksShown = (page) =>
    page.evaluate(() => {
        const links = document.querySelector('#features-index .features-links');
        return !!links && getComputedStyle(links).display !== 'none';
    });
// A swipe on the shown frame, 100px to the left, then the pointer away
async function swipe(page) {
    const box = await page.locator(FRAME).boundingBox();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 50, y, { steps: 5 });
    await page.mouse.move(x - 100, y, { steps: 5 });
    await page.mouse.up();
    await page.mouse.move(5, 5);
}
// Every slide's frame (hidden ones are laid out too), and whether the chat
// fits inside its own
const frames = (page) =>
    page.evaluate(() => {
        const list = [...document.querySelectorAll('#features-slides .feature-panel')].map((p) => {
            const r = p.querySelector('.feature-frame').getBoundingClientRect();
            return { id: p.id, width: r.width, height: r.height, chat: !!p.querySelector('#connect-chat') };
        });
        const chat = document.getElementById('connect-chat').getBoundingClientRect();
        const box = document.getElementById('connect-chat').closest('.feature-frame').getBoundingClientRect();
        const fits = chat.left >= box.left - 0.5 && chat.right <= box.right + 0.5 && chat.top >= box.top - 0.5 && chat.bottom <= box.bottom + 0.5;
        return { list, fits };
    });

async function open(browser, options) {
    const context = await browser.newContext({ locale: 'es-ES', ...options });
    const page = await context.newPage();
    await page.goto(base, { waitUntil: 'load' });
    // Keep the pointer away from the frame, then bring the slides into view at
    // once (the page scrolls smoothly, so measuring right away would miss)
    await page.mouse.move(5, 5);
    await page.evaluate(() => document.getElementById('features-slides').scrollIntoView({ block: 'center', behavior: 'instant' }));
    return { context, page };
}

// Checks one expectation of the slide shown
async function expectShown(page, want, label) {
    const now = await shown(page);
    if (now !== want) fail(`${label}; slide ${now + 1} is shown, not slide ${want + 1}`);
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

    // Desktop; five slides, one shown; the first (the chat) passes after 14s
    // and the second after 7s
    {
        const { context, page } = await open(browser, desktop);
        const total = await slideCount(page);
        if (total !== SLIDES) fail(`desktop; ${total} slides, not ${SLIDES}`);
        const visible = await visibleSlides(page);
        if (visible !== 1) fail(`desktop; ${visible} slides are visible, not 1`);
        // Part 7; at most 600 by 450, and the whole slide under 800px tall
        const size = await slideSize(page);
        if (size.width > 600.5 || size.height > 450.5) fail(`desktop; the frame is ${size.width.toFixed(1)} by ${size.height.toFixed(1)}px, over 600 by 450`);
        if (size.slide >= 800) fail(`desktop; the slide is ${size.slide.toFixed(1)}px tall, not under 800`);
        // Spec specs/landing-features-split.md; the name and text on the
        // left from the column's edge, the frame on the right to the column's
        // edge, the controls left aligned, and no counter
        if (size.frame.left < size.name.right || size.frame.left < size.text.right) fail(`desktop; the frame (from ${size.frame.left.toFixed(0)}px) is not right of the name and text (to ${Math.max(size.name.right, size.text.right).toFixed(0)}px)`);
        if (size.frame.top < size.name.top - 1) fail(`desktop; the frame's top (${size.frame.top.toFixed(0)}px) is above the name's (${size.name.top.toFixed(0)}px)`);
        if (Math.abs(size.name.left - size.column.left) > 1) fail(`desktop; the name starts ${(size.name.left - size.column.left).toFixed(1)}px from the column's left edge`);
        if (Math.abs(size.frame.right - size.column.right) > 1) fail(`desktop; the frame ends ${(size.column.right - size.frame.right).toFixed(1)}px before the column's right edge`);
        if (Math.abs(size.controls.left - size.column.left) > 1) fail(`desktop; the controls start ${(size.controls.left - size.column.left).toFixed(1)}px from the column's left edge`);
        if (await counterShows(page)) fail('desktop; a counter shows in the band');
        if (!(await linksShown(page))) fail('desktop; Anterior and Siguiente are not shown');
        // Part 9; the band's spacing
        if (size.above > 97) fail(`desktop; the heading is ${size.above.toFixed(1)}px below the band's top, over 97`);
        if (size.leadGap > 49) fail(`desktop; the slide's name is ${size.leadGap.toFixed(1)}px below the lead, over 49`);
        if (size.below > 97) fail(`desktop; the band ends ${size.below.toFixed(1)}px below the controls, over 97`);
        // Part 18; every frame within 600 by 450, the chat's included, and the
        // chat inside its frame
        const f = await frames(page);
        f.list.forEach((fr) => {
            if (fr.width > 600.5 || fr.height > 450.5) fail(`desktop; ${fr.id}'s frame is ${fr.width.toFixed(1)} by ${fr.height.toFixed(1)}px, over 600 by 450`);
        });
        if (!f.fits) fail('desktop; the chat does not fit inside its frame');

        await page.waitForTimeout(FIRST_MS - 1000);
        await expectShown(page, 0, `desktop; ${FIRST_MS - 1000}ms in, the connect slide`);
        await page.waitForTimeout(2000);
        await expectShown(page, 1, `desktop; ${FIRST_MS + 1000}ms in`);
        await page.waitForTimeout(ONE_TURN);
        await expectShown(page, 2, `desktop; ${ONE_TURN}ms after the second slide came in`);
        await context.close();
    }

    // Half a desktop screen (spec specs/landing-features-center-mid.md); the
    // stacked slide and its controls centred in the column, at most 600px
    {
        const { context, page } = await open(browser, { viewport: { width: 950, height: 900 } });
        const size = await slideSize(page);
        const mid = (r) => r.left + r.width / 2;
        const frameOff = mid(size.frame) - mid(size.column);
        const controlsOff = mid(size.controls) - mid(size.column);
        if (Math.abs(frameOff) > 1) fail(`950; the frame is ${frameOff.toFixed(1)}px off the column's centre`);
        if (Math.abs(controlsOff) > 1) fail(`950; the controls are ${controlsOff.toFixed(1)}px off the column's centre`);
        if (size.frame.width > 600.5) fail(`950; the frame is ${size.frame.width.toFixed(1)}px wide, over 600`);
        if (Math.abs(size.name.left - size.frame.left) > 1) fail(`950; the name starts ${(size.name.left - size.frame.left).toFixed(1)}px from the frame's left edge`);
        await context.close();
    }

    // Desktop; once a slide has passed, the old one is gone (the movement
    // takes 400ms), by click and on its own
    {
        const { context, page } = await open(browser, desktop);
        await page.click('#features-index .features-next');
        await page.mouse.move(5, 5);
        await page.waitForTimeout(1000);
        let visible = await visibleSlides(page);
        if (visible !== 1) fail(`desktop; 1s after Siguiente, ${visible} slides are visible, not 1`);
        await page.waitForTimeout(ONE_TURN - 1000);
        visible = await visibleSlides(page);
        if (visible !== 1) fail(`desktop; 1s after passing on its own, ${visible} slides are visible, not 1`);
        await context.close();
    }

    // Desktop; the pointer over the frame pauses it (on a 7s slide)
    {
        const { context, page } = await open(browser, desktop);
        await page.click('#features-index .features-next');
        // Once the new slide is in place (its movement takes 400ms); split,
        // the old slide's frame can still be under the pointer while it leaves
        await page.waitForTimeout(500);
        await page.hover(FRAME);
        await page.waitForTimeout(ONE_TURN);
        await expectShown(page, 1, 'desktop; with the pointer over the frame');
        await context.close();
    }

    // Desktop; a click on the frame holds it, a second one resumes it
    {
        const { context, page } = await open(browser, desktop);
        await page.click('#features-index .features-next');
        await page.click(FRAME);
        await page.mouse.move(5, 5);
        await page.waitForTimeout(ONE_TURN);
        await expectShown(page, 1, 'desktop; held by a click on the frame');
        (await heldProblems(page)).forEach((p) => fail(`desktop; while held, ${p}`));
        await page.click(FRAME);
        await page.mouse.move(5, 5);
        await page.waitForTimeout(ONE_TURN);
        await expectShown(page, 2, 'desktop; after a second click resumed it');
        await context.close();
    }

    // Desktop; Anterior and Siguiente, wrapping, and it keeps playing after
    {
        const { context, page } = await open(browser, desktop);
        await page.click('#features-index .features-next');
        await expectShown(page, 1, 'desktop; after Siguiente');
        await page.click('#features-index .features-prev');
        await expectShown(page, 0, 'desktop; after Anterior');
        await page.click('#features-index .features-prev');
        await expectShown(page, SLIDES - 1, 'desktop; after Anterior on the first slide');
        await page.click('#features-index .features-next');
        await expectShown(page, 0, 'desktop; after Siguiente on the last slide');
        await page.click('#features-index .features-next');
        await page.mouse.move(5, 5);
        await page.waitForTimeout(ONE_TURN);
        await expectShown(page, 2, 'desktop; after Siguiente, once the time is up');
        await context.close();
    }

    // Desktop; dragging the frame 100px to the left passes it
    {
        const { context, page } = await open(browser, desktop);
        const box = await page.locator(FRAME).boundingBox();
        const x = box.x + box.width / 2;
        const y = box.y + box.height / 2;
        await page.mouse.move(x, y);
        await page.mouse.down();
        await page.mouse.move(x - 50, y, { steps: 5 });
        await page.mouse.move(x - 100, y, { steps: 5 });
        await page.mouse.up();
        await expectShown(page, 1, 'desktop; after dragging the frame 100px to the left');
        await context.close();
    }

    // Desktop; reduced motion never plays it
    {
        const { context, page } = await open(browser, { ...desktop, reducedMotion: 'reduce' });
        await page.waitForTimeout(ONE_TURN);
        await expectShown(page, 0, `desktop with reduced motion; after ${ONE_TURN}ms`);
        await context.close();
    }

    // Phone; one slide, the chat fits its frame, the screenshot frames stay
    // 312 by 234, the first passes after 14s and the band keeps its height
    {
        const { context, page } = await open(browser, phone);
        const visible = await visibleSlides(page);
        if (visible !== 1) fail(`phone; ${visible} slides are visible, not 1`);
        // Spec specs/landing-features-split.md; no counter, no Anterior and
        // Siguiente on phones
        if (await counterShows(page)) fail('phone; a counter shows in the band');
        if (await linksShown(page)) fail('phone; Anterior and Siguiente are shown');
        const f = await frames(page);
        f.list.filter((fr) => !fr.chat).forEach((fr) => {
            if (Math.abs(fr.width - 312) > 1 || Math.abs(fr.height - 234) > 1) fail(`phone; ${fr.id}'s frame is ${fr.width.toFixed(1)} by ${fr.height.toFixed(1)}px, not 312 by 234`);
        });
        if (!f.fits) fail('phone; the chat does not fit inside its frame');
        const before = await bandHeight(page);
        await page.waitForTimeout(FIRST_MS + 1000);
        await expectShown(page, 1, `phone; ${FIRST_MS + 1000}ms in view`);
        const after = await bandHeight(page);
        if (Math.abs(after - before) > 1) fail(`phone; the band went from ${before.toFixed(1)}px to ${after.toFixed(1)}px tall when the slide changed`);
        await context.close();
    }

    // Phone; a swipe passes it, a tap holds it, a second tap resumes it (on a
    // 7s slide)
    {
        const { context, page } = await open(browser, phone);
        await swipe(page);
        await expectShown(page, 1, 'phone; after a swipe to the left');
        await page.tap(FRAME);
        await page.waitForTimeout(ONE_TURN);
        await expectShown(page, 1, 'phone; held by a tap on the frame');
        (await heldProblems(page)).forEach((p) => fail(`phone; while held, ${p}`));
        await page.tap(FRAME);
        await page.waitForTimeout(ONE_TURN);
        await expectShown(page, 2, 'phone; after a second tap resumed it');
        await context.close();
    }

    // Phone; reduced motion never plays it
    {
        const { context, page } = await open(browser, { ...phone, reducedMotion: 'reduce' });
        await page.waitForTimeout(ONE_TURN);
        await expectShown(page, 0, `phone with reduced motion; after ${ONE_TURN}ms`);
        await context.close();
    }

    // The spec's screenshots of the band, on the connect slide
    mkdirSync('.screenshots', { recursive: true });
    for (const [file, options] of [
        ['.screenshots/features-1440-light.png', { ...desktop, colorScheme: 'light' }],
        ['.screenshots/features-1440-dark.png', { ...desktop, colorScheme: 'dark' }],
        ['.screenshots/features-360-light.png', { ...phone, colorScheme: 'light' }],
    ]) {
        const { context, page } = await open(browser, { ...options, reducedMotion: 'reduce' });
        await page.waitForTimeout(500);
        await page.locator('#features').screenshot({ path: file });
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
