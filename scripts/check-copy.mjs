// Copy style check (spec: specs/copy-purge.md). Fails, listing file, line
// and text, when visible text has a long dash, an angle quote, a menu arrow
// or a data-es/data-en value over MAX_LENGTH characters. Comments are
// stripped first, so they never trip it. Run: npm run check:copy
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const MAX_LENGTH = 220;

// Code points, so this file itself holds none of the characters it bans:
// em dash, en dash, the two angle quotes, and the rightwards arrow.
const EM_DASH = 0x2014;
const EN_DASH = 0x2013;
const LEFT_ANGLE_QUOTE = 0xab;
const RIGHT_ANGLE_QUOTE = 0xbb;
const RIGHT_ARROW = 0x2192;
const LEFT_ARROW = 0x2190;
const BANNED = new Set([EM_DASH, EN_DASH, LEFT_ANGLE_QUOTE, RIGHT_ANGLE_QUOTE, RIGHT_ARROW]);
const ARROWS = new Set([LEFT_ARROW, RIGHT_ARROW]);

// A lone arrow in parentheses is a keyboard hint, not a menu path.
const withoutKeyHints = (line) =>
    [...line].filter((char, i, chars) => !(ARROWS.has(char.codePointAt(0)) && chars[i - 1] === "(" && chars[i + 1] === ")")).join("");
const hasBanned = (line) => [...withoutKeyHints(line)].some((char) => BANNED.has(char.codePointAt(0)));

const EXTENSIONS = /\.(astro|ts|tsx|js|mjs|css|md|txt)$/;
const walk = (dir) =>
    readdirSync(dir).flatMap((name) => {
        const path = join(dir, name);
        return statSync(path).isDirectory() ? walk(path) : EXTENSIONS.test(name) ? [path] : [];
    });

// Blank out comments but keep newlines, so line numbers still match.
// A "//" only starts a comment at a line start or after whitespace, so URLs survive.
const blank = (match) => match.replace(/[^\n]/g, " ");
const stripComments = (source) =>
    source
        .replace(/<!--[\s\S]*?-->/g, blank)
        .replace(/\/\*[\s\S]*?\*\//g, blank)
        .replace(/(^|\s)\/\/.*$/gm, (match, lead) => lead + blank(match.slice(lead.length)));

const files = [...walk(join(ROOT, "src")), join(ROOT, "public/llms.txt"), join(ROOT, "public/auth.md")];
const issues = [];

for (const file of files) {
    const lines = stripComments(readFileSync(file, "utf8")).split("\n");
    lines.forEach((line, index) => {
        const where = `${relative(ROOT, file)}:${index + 1}`;
        if (hasBanned(line)) issues.push(`${where} [dash-quote-arrow] ${line.trim().slice(0, 140)}`);
        for (const [, value] of line.matchAll(/data-(?:es|en)="([^"]*)"/g)) {
            if (value.length > MAX_LENGTH) issues.push(`${where} [too-long] ${value.slice(0, 140)}`);
        }
    });
}

if (issues.length > 0) {
    console.error(issues.join("\n"));
    console.error(`\n${issues.length} copy issue(s).`);
    process.exit(1);
}
console.log("copy ok");
