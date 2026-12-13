// Design direction checks (spec: specs/landing-base-hero.md). Takes one check
// id, runs it, prints "ok" and exits 0, or prints what failed and exits 1.
// An unknown id exits 2. "all" runs every check in turn (npm run check:design).
// The acceptance criteria call one id each, since the harness runs plain
// commands with no shell. Part 2 of the redesign adds its ids here.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const path = (...parts) => join(ROOT, ...parts);
const read = (...parts) => readFileSync(path(...parts), "utf8");

const walk = (dir) =>
    readdirSync(dir).flatMap((name) => {
        const full = join(dir, name);
        return statSync(full).isDirectory() ? walk(full) : [full];
    });

// Each check returns a list of problems; an empty list passes.
const mentions = (file, patterns) => {
    const source = read(file);
    return patterns.filter((pattern) => pattern.test(source)).map((pattern) => `${file} has ${pattern}`);
};

const FONT_CAPS = [
    ["public/fonts/fraunces-latin.woff2", 150000],
    ["public/fonts/atkinson-hyperlegible-next-latin.woff2", 90000],
];
const LICENSES = ["public/fonts/OFL-Fraunces.txt", "public/fonts/OFL-Atkinson-Hyperlegible-Next.txt"];
const TOKENS = {
    mesa: "#0b1120",
    carpeta: "#111827",
    papel: "#ffffff",
    boli: "#cc2229",
    hecho: "#00b87c",
};

const CHECKS = {
    tokens: () => {
        const css = read("src/styles/global.css");
        return Object.entries(TOKENS)
            .filter(([name, hex]) => !new RegExp(`--color-${name}:\\s*${hex};`, "i").test(css))
            .map(([name, hex]) => `src/styles/global.css lacks --color-${name} ${hex}`);
    },

    "no-google-fonts": () =>
        walk(path("src"))
            .filter((file) => /fonts\.(googleapis|gstatic)/.test(readFileSync(file, "utf8")))
            .map((file) => `${relative(ROOT, file)} loads from Google Fonts`),

    "no-inter": () =>
        [...walk(path("src/styles")), ...walk(path("src/layouts"))]
            .filter((file) => /\bInter\b/.test(readFileSync(file, "utf8")))
            .map((file) => `${relative(ROOT, file)} names Inter`),

    fonts: () => [
        ...FONT_CAPS.flatMap(([file, cap]) => {
            if (!existsSync(path(file))) return [`${file} is missing`];
            const size = statSync(path(file)).size;
            return size < cap ? [] : [`${file} is ${size} bytes, over its ${cap} cap`];
        }),
        ...LICENSES.filter((file) => !existsSync(path(file)) || statSync(path(file)).size === 0).map(
            (file) => `${file} is missing or empty`,
        ),
    ],

    "no-particles": () => [
        ...["src/components/ScrollParticles.astro", "src/components/ScrollProgress.astro"]
            .filter((file) => existsSync(path(file)))
            .map((file) => `${file} still exists`),
        ...mentions("src/layouts/Layout.astro", [/ScrollParticles/, /ScrollProgress/]),
    ],

    "no-tsparticles": () => {
        const pkg = JSON.parse(read("package.json"));
        return Object.keys({ ...pkg.dependencies, ...pkg.devDependencies })
            .filter((name) => name.startsWith("@tsparticles/"))
            .map((name) => `package.json still depends on ${name}`);
    },

    "light-papel": () => mentions("src/layouts/Layout.astro", [/bg-gray-50/]),

    "navbar-flat": () => mentions("src/components/Navbar.astro", [/rounded-2xl/, /shadow-xl/, /backdrop-blur/]),

    "hero-clean": () => [
        ...(existsSync(path("src/components/QuickDemo.astro")) ? ["src/components/QuickDemo.astro still exists"] : []),
        ...mentions("src/components/Hero.astro", [
            /QuickDemo/,
            /ArrowRight/,
            /blur-/,
            /linear-gradient/,
            /bg-gradient/,
            /hover:scale/,
        ]),
    ],

    "hero-balance": () => {
        const hero = read("src/components/Hero.astro");
        return [
            ...(hero.includes("text-balance") ? [] : ["src/components/Hero.astro doesn't use text-balance"]),
            ...(hero.includes("<br") ? ["src/components/Hero.astro forces a <br"] : []),
        ];
    },

    pen: () => {
        if (!existsSync(path("src/components/PenCheck.astro"))) return ["src/components/PenCheck.astro is missing"];
        const sources = read("src/components/PenCheck.astro") + read("src/components/Hero.astro");
        return sources.includes("prefers-reduced-motion") ? [] : ["the pen has no prefers-reduced-motion rule"];
    },

    "hero-no-box": () => mentions("src/components/Hero.astro", [/hero-box/, /urgent/]),

    "hero-one-serif": () => {
        const count = read("src/components/Hero.astro").split("font-display").length - 1;
        return count === 1 ? [] : [`src/components/Hero.astro uses font-display ${count} times, not once`];
    },

    "hero-paper": () => {
        const hero = read("src/components/Hero.astro");
        return [
            ...(hero.includes("data:image/svg+xml") && hero.includes("feTurbulence")
                ? []
                : ["src/components/Hero.astro has no data:image/svg+xml background using feTurbulence"]),
            ...(hero.includes("<filter") ? ["src/components/Hero.astro has a <filter element of its own"] : []),
        ];
    },

    "pen-ink": () => {
        const pen = read("src/components/PenCheck.astro");
        return [
            ...(/const INK\s*=/.test(pen) ? [] : ["src/components/PenCheck.astro has no INK constant"]),
            ...(pen.includes("feDisplacementMap") ? [] : ["src/components/PenCheck.astro has no feDisplacementMap ink filter"]),
        ];
    },

    // Part 10 (specs/landing-pen-check-plain.md): the check's path has no ink
    "check-plain": () => {
        const pen = read("src/components/PenCheck.astro");
        const path = pen.match(/<path\b[^>]*?d="M5 27[^>]*>/)?.[0];
        if (!path) return ["src/components/PenCheck.astro has no check path (d=\"M5 27\")"];
        return path.includes("pen-ink") ? ["src/components/PenCheck.astro's check path has pen-ink"] : [];
    },

    // Part 13 (specs/landing-connect-page.md): /connect in the landing's bands
    "connect-page": () => {
        const file = "src/pages/connect.astro";
        const page = read(file);
        return [
            ...mentions(file, [
                /\brounded-(lg|xl|2xl|3xl|full)\b/,
                /\bshadow-/,
                /\bblur\b|backdrop-blur/,
                /\buppercase\b/,
                /#[0-9a-fA-F]{3,8}\b/,
                /\bgray-\d/,
                /ExternalLink/,
                /Gemini CLI/,
            ]),
            ...(page.includes("band-grain") ? [] : [`${file} has no band-grain`]),
            ...(page.includes("font-display") ? [] : [`${file} has no font-display heading`]),
        ];
    },

    // Part 15 (specs/landing-connect-notebook.md): the picker's paper and digits
    "connect-notebook": () => {
        const page = read("src/pages/connect.astro");
        const css = read("src/styles/global.css");
        const HERO_DIGITS = [
            "M7 9 L13 4 L13 29",
            "M4 10 C 5 3, 19 2, 18 11 C 17 17, 8 22, 4 29 L 20 28",
            "M5 7 C 10 1, 20 4, 15 13 C 23 14, 22 29, 11 29 C 7 29, 5 27, 4 25",
        ];
        const rule = css.match(/\.connect-paper\s*\{[^}]*\}/)?.[0] ?? "";
        return [
            ...HERO_DIGITS.filter((d) => !page.includes(d)).map((d) => `src/pages/connect.astro lacks the hero's digit path "${d}"`),
            ...(page.includes("connect-paper") ? [] : ["src/pages/connect.astro has no connect-paper"]),
            ...(rule.includes("data:image/svg+xml") ? [] : ["src/styles/global.css has no .connect-paper rule with a data:image/svg+xml background"]),
        ];
    },

    // Part 18 (specs/landing-connect-feature.md): the band is gone, the chat
    // is the first slide's picture
    "connect-feature": () => [
        ...(existsSync(path("src/components/ConnectAI.astro")) ? ["src/components/ConnectAI.astro still exists"] : []),
        ...mentions("src/pages/index.astro", [/ConnectAI/]),
        ...(read("src/components/Features.astro").includes("ConnectChat") ? [] : ["src/components/Features.astro does not use ConnectChat"]),
    ],

    // specs/landing-hiw-draw.md: HowItWorks' numbers in boli and its arrows in
    // hecho, every stroke drawn by the pen when the steps come into view
    "hiw-draw": () => {
        const file = "src/components/HowItWorks.astro";
        const hiw = read(file);
        const HERO_DIGITS = [
            "M7 9 L13 4 L13 29",
            "M4 10 C 5 3, 19 2, 18 11 C 17 17, 8 22, 4 29 L 20 28",
            "M5 7 C 10 1, 20 4, 15 13 C 23 14, 22 29, 11 29 C 7 29, 5 27, 4 25",
        ];
        const paths = hiw.match(/<path\b[^>]*>/g) ?? [];
        return [
            ...HERO_DIGITS.filter((d) => !hiw.includes(d)).map((d) => `${file} lacks the hero's digit path "${d}"`),
            ...(/class="hiw-digit[^"]*\btext-boli\b/.test(hiw) ? [] : [`${file}'s digits are not text-boli`]),
            ...(/class="hiw-arrow[^"]*\btext-hecho\b/.test(hiw) ? [] : [`${file} has no hiw-arrow SVG with text-hecho`]),
            ...(/i < steps\.length - 1/.test(hiw) ? [] : [`${file} does not draw one arrow between each pair of steps`]),
            ...paths.filter((p) => !p.includes('pathLength="1"')).map((p) => `${file} has a stroke without pathLength="1"; ${p.slice(0, 60)}`),
            ...(hiw.includes("IntersectionObserver") ? [] : [`${file} has no IntersectionObserver`]),
        ];
    },

    // specs/landing-hiw-swipe.md: on phones HowItWorks is a snapping row
    "hiw-swipe": () => {
        const css = read("src/styles/global.css");
        const blocks = [...css.matchAll(/@media \(max-width: 767\.98px\)\s*\{([\s\S]*?)\n\}/g)].map((m) => m[1]);
        const ok = blocks.some((b) => /\.hiw-steps\s*\{[^}]*scroll-snap-type:\s*x mandatory/.test(b));
        return ok ? [] : ["src/styles/global.css has no .hiw-steps rule with scroll-snap-type: x mandatory inside a max-width: 767.98px media query"];
    },

    // specs/landing-hero-phone.md: the demo button is hecho with mesa text
    "hero-cta-green": () => {
        const file = "src/components/Hero.astro";
        const link = read(file).match(/<a\b[^>]*\/login[^>]*>/)?.[0];
        if (!link) return [`${file} has no demo link (/login)`];
        return [
            ...(/\bbg-hecho\b/.test(link) ? [] : [`${file}'s demo link is not bg-hecho`]),
            ...(/\btext-mesa\b/.test(link) ? [] : [`${file}'s demo link is not text-mesa`]),
            ...(/\bbg-boli\b/.test(link) ? [`${file}'s demo link is still bg-boli`] : []),
        ];
    },

    // specs/landing-nav-controls.md: language and theme live in the navbar
    "nav-controls": () => [
        ...(existsSync(path("src/components/FloatingControls.astro")) ? ["src/components/FloatingControls.astro still exists"] : []),
        ...mentions("src/layouts/Layout.astro", [/FloatingControls/, /NavControls/]),
        ...(/<NavControls\s*\/>/.test(read("src/components/Navbar.astro")) ? [] : ["src/components/Navbar.astro does not render NavControls"]),
    ],

    // specs/landing-nav-phone-login.md: the wordmark at every width; the
    // login is in the menu below 1024px now (spec specs/landing-nav-menu.md),
    // behind a menu button that says what it controls and whether it is open
    "nav-phone-login": () => {
        const file = "src/components/Navbar.astro";
        const nav = read(file);
        const wordmark = nav.match(/<span\b[^>]*nav-wordmark[^>]*>/)?.[0] ?? "";
        const menuButton = nav.match(/<button\b[^>]*id="nav-menu-button"[^>]*>/)?.[0] ?? "";
        return [
            ...(!wordmark ? [`${file} has no nav-wordmark`] : /\bhidden\b/.test(wordmark) ? [`${file}'s wordmark is hidden`] : []),
            ...(!menuButton ? [`${file} has no #nav-menu-button`] : []),
            ...(menuButton && !/aria-controls="nav-menu"/.test(menuButton) ? [`${file}'s menu button has no aria-controls="nav-menu"`] : []),
            ...(menuButton && !/aria-expanded=/.test(menuButton) ? [`${file}'s menu button has no aria-expanded`] : []),
        ];
    },

    // specs/landing-hero-check-align-more.md (after
    // specs/landing-hero-check-align.md): the check clearly right and up
    "hero-check-align": () => {
        const file = "src/components/Hero.astro";
        const rules = [...read(file).matchAll(/\.hero-check-anchor :global\(\.hero-check\)\s*\{([^}]*)\}/g)].map((m) => m[1]);
        if (rules.length < 2) return [`${file} has not both .hero-check rules (base and 640px)`];
        const [base, wide] = rules;
        const left = parseFloat(base.match(/left:\s*([\d.]+)em/)?.[1] ?? "NaN");
        const bottom = (rule) => parseFloat(rule.match(/bottom:\s*calc\(var\(--rule\)\s*\*\s*-([\d.]+)\)/)?.[1] ?? "NaN");
        const problems = [];
        if (!(left >= 0.55 && left <= 0.65)) problems.push(`the check's left is ${left}em, not between 0.55 and 0.65`);
        if (!(bottom(base) >= 0.1625 && bottom(base) <= 0.2625)) problems.push(`below 640px its bottom is -${bottom(base)} rules, not between -0.2625 and -0.1625`);
        if (!(bottom(wide) >= 0.35 && bottom(wide) <= 0.45)) problems.push(`from 640px its bottom is -${bottom(wide)} rules, not between -0.45 and -0.35`);
        return problems.map((p) => `${file}; ${p}`);
    },

    // specs/landing-features-split.md: split slides from 1024px, no counter
    "features-split": () => {
        const css = read("src/styles/global.css");
        const blocks = [...css.matchAll(/@media \(min-width: 1024px\)\s*\{([\s\S]*?)\n\}/g)].map((m) => m[1]);
        const split = blocks.some((b) => /\.feature-panel\s*\{[^}]*grid-template-columns/.test(b));
        // specs/landing-features-center-mid.md: centred while stacked; the
        // first .is-slides .features-panels rule is the one outside any query
        const base = css.match(/\.is-slides \.features-panels\s*\{([^}]*)\}/)?.[1] ?? "";
        return [
            ...(/margin-inline:\s*auto/.test(base) ? [] : ["src/styles/global.css's .is-slides .features-panels rule is not margin-inline: auto"]),
            ...mentions("src/components/Features.astro", [/features-count/]),
            ...(split ? [] : ["src/styles/global.css has no .feature-panel rule with grid-template-columns inside a min-width: 1024px media query"]),
        ];
    },

    // specs/landing-about-page.md: the story on its own page, linked from
    // the navbar, the footer and llms.txt, and gone from the home page
    "about-page": () => {
        const file = "src/pages/about.astro";
        if (!existsSync(path(file))) return [`${file} is missing`];
        const page = read(file);
        const links = (f) => (/href="\/about"/.test(read(f)) ? [] : [`${f} does not link to /about`]);
        return [
            ...(/<Story\s*\/>/.test(page) ? [] : [`${file} does not render Story`]),
            ...(/<h1\b/.test(page) ? [] : [`${file} has no h1`]),
            // specs/landing-about-no-cta.md: no closing band on /about
            ...mentions(file, [/FinalCTA/]),
            ...mentions("src/pages/index.astro", [/import Story\b/]),
            ...links("src/components/Navbar.astro"),
            ...links("src/components/Footer.astro"),
            ...(read("public/llms.txt").includes("/about") ? [] : ["public/llms.txt does not mention /about"]),
        ];
    },

    // specs/landing-band-spacing.md: one vertical spacing for every band,
    // from band-y, band-t and band-b in global.css; no padding above 24 (96px)
    // except the pages' first band, which also clears the navbar
    "band-spacing": () => {
        const css = read("src/styles/global.css");
        const uses = {
            "src/components/Problem.astro": ["band-y"],
            "src/components/Features.astro": ["band-y"],
            "src/components/Story.astro": ["band-y"],
            "src/components/FinalCTA.astro": ["band-y"],
            "src/components/HowItWorks.astro": ["band-t", "band-b"],
        };
        const pages = ["src/pages/about.astro", "src/pages/connect.astro"];
        const files = [...Object.keys(uses), "src/components/Footer.astro", ...pages];
        const allowed = (file, cls) => pages.includes(file) && (cls === "pt-28" || cls === "md:pt-32");
        return [
            ...["band-y", "band-t", "band-b"]
                .filter((name) => !new RegExp(`@utility ${name}\\s*\\{`).test(css))
                .map((name) => `src/styles/global.css does not define the ${name} utility`),
            ...Object.entries(uses).flatMap(([file, names]) =>
                names.filter((name) => !new RegExp(`\\b${name}\\b`).test(read(file))).map((name) => `${file} does not use ${name}`),
            ),
            ...files.flatMap((file) =>
                [...read(file).matchAll(/(?<![\w-])((?:[a-z]+:)?p[ytb]-(\d+))(?![\w-])/g)]
                    .filter((m) => Number(m[2]) > 24 && !allowed(file, m[1]))
                    .map((m) => `${file} has ${m[1]}, more than the band spacing`),
            ),
        ];
    },

    // specs/landing-no-scroll-top.md: no button back to the top on any page
    "no-scroll-top": () => {
        const built = existsSync(path("dist")) ? walk(path("dist")).filter((file) => file.endsWith(".html")) : [];
        return [
            ...(existsSync(path("src/components/ScrollToTop.astro")) ? ["src/components/ScrollToTop.astro still exists"] : []),
            ...mentions("src/layouts/Layout.astro", [/ScrollToTop/, /#story/]),
            ...(built.length ? [] : ["dist/ has no built pages; run npm run build first"]),
            ...built
                .filter((file) => /id="scroll-to-top"/.test(readFileSync(file, "utf8")))
                .map((file) => `${relative(ROOT, file)} has #scroll-to-top`),
        ];
    },

    // specs/landing-footer-rule-menu-cover.md: the footer's top rule in both
    // themes; specs/landing-footer-padding-fix.md: and its top padding, with
    // no two utilities joined into one class
    "footer-rule": () => {
        const file = "src/components/Footer.astro";
        const tag = read(file).match(/<footer\b[^>]*>/)?.[0] ?? "";
        const classes = (tag.match(/class="([^"]*)"/)?.[1] ?? "").split(/\s+/);
        const need = ["border-t", "border-mesa/12", "dark:border-papel/12", "pt-16"];
        return [
            ...need.filter((c) => !classes.includes(c)).map((c) => `${file}'s <footer> has no ${c}`),
            ...classes.filter((c) => /\/\d+[a-z]/.test(c)).map((c) => `${file}'s <footer> joins two classes in "${c}"`),
        ];
    },

    // Part 11 (specs/landing-pen-no-dot.md): no stroke shows before it draws
    "pen-no-dot": () => {
        const pen = read("src/components/PenCheck.astro");
        const rules = [...pen.matchAll(/\.pen-stroke\s*\{([^}]*)\}/g)].map((m) => m[1]);
        const keyframes = pen.match(/@keyframes pen-draw\s*\{([\s\S]*?)\n\s*\}/)?.[1] ?? "";
        const problems = [];
        if (!rules[0]?.includes("visibility: hidden")) problems.push("the .pen-stroke rule is not visibility: hidden");
        if ((keyframes.match(/visibility: visible/g) ?? []).length < 2) problems.push("the pen-draw keyframes do not set visibility: visible at both ends");
        // The reduced motion rule is the last one, inside its media query
        if (rules.length < 2 || !rules.at(-1).includes("visibility: visible")) problems.push("the reduced motion .pen-stroke rule is not visibility: visible");
        return problems.map((p) => `src/components/PenCheck.astro; ${p}`);
    },

    // specs/landing-hero-strike-mid.md: the strike across the middle of the words
    "hero-strike-mid": () => {
        const file = "src/components/Hero.astro";
        const block = read(file).match(/const STRIKES = \[([\s\S]*?)\n\];/)?.[1] ?? "";
        const strokes = block.split("\n").filter((line) => line.includes("curves:"));
        if (strokes.length !== 2) return [`${file}'s STRIKES does not have two strokes`];
        const ranges = [[26, 30], [30, 34]];
        return strokes.flatMap((line, i) => {
            const ys = [...line.matchAll(/(-?[\d.]+)[ ,]\s*(-?[\d.]+)/g)].map((m) => parseFloat(m[2]));
            const [lo, hi] = ranges[i];
            const off = ys.filter((y) => y < lo || y > hi);
            return ys.length === 0 ? [`${file}; stroke ${i + 1} has no curves`] : off.length ? [`${file}; stroke ${i + 1} has y ${off.join(", ")}, outside ${lo} to ${hi}`] : [];
        });
    },

    // specs/landing-connect-no-notes.md: no "where to use it" notes on /connect
    "connect-no-notes": () =>
        ["src/pages/connect.astro", "src/styles/global.css"].flatMap((file) =>
            mentions(file, [/connect-note(?!book)/, /app de escritorio/, /desktop app/, /app de Gemini/])),

    // specs/landing-connect-control-copy.md: a shorter control list on /connect
    "connect-control-copy": () => {
        const file = "src/pages/connect.astro";
        const page = read(file);
        const want = [
            "Puede hacer lo mismo que tú en la app, nada más; así que no puede cambiar tu contraseña ni borrar tu cuenta.",
            "It can do what you can do in the app, nothing more; so it can't change your password or delete your account.",
        ];
        return [
            ...mentions(file, [/cuenta demo/, /demo account/, /redcheck-mcp/, /El código es abierto/]),
            ...want.filter((s) => !page.includes(s)).map((s) => `${file} lacks "${s}"`),
        ];
    },

    // specs/landing-features-no-paused.md: no "En pausa" label in Features
    "features-no-paused": () =>
        ["src/components/Features.astro", "src/styles/global.css"].flatMap((file) =>
            mentions(file, [/features-held/, /features-status/, /En pausa/, /Paused/])),
};

const run = (id) => {
    const problems = CHECKS[id]();
    if (problems.length === 0) {
        console.log(`${id}: ok`);
        return true;
    }
    problems.forEach((problem) => console.error(`${id}: ${problem}`));
    return false;
};

const id = process.argv[2];
if (id === "all") {
    const results = Object.keys(CHECKS).map(run);
    process.exit(results.every(Boolean) ? 0 : 1);
}
if (!CHECKS[id]) {
    console.error(`Unknown check "${id}". Known: all, ${Object.keys(CHECKS).join(", ")}`);
    process.exit(2);
}
process.exit(run(id) ? 0 : 1);
