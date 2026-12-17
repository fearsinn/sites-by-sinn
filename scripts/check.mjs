import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const html = fs.readFileSync("index.html", "utf8");
const css = fs.readFileSync("styles.css", "utf8");
const js = fs.readFileSync("main.js", "utf8");
const text = html
  .replace(/<script[\s\S]*?<\/script>/gi, " ")
  .replace(/<style[\s\S]*?<\/style>/gi, " ")
  .replace(/<[^>]+>/g, " ")
  .replace(/&amp;/g, "&")
  .replace(/\s+/g, " ");

function fail(message) {
  console.error(message);
  process.exit(1);
}

const required = [
  "noindex, nofollow",
  "tel:+18043047557",
  "(804) 304-7557",
  "Live Redesign Preview for Trigo's Pressure Washing by Sites by Sinn — Ready to customize with your real job photos",
  "Trusted Exterior Cleaning in Mechanicsville & Richmond, VA",
  "Your real Google & BestProsInTown reviews go here",
  "131+",
  "BestProsInTown",
  "House Soft Washing",
  "Driveway & Concrete Cleaning",
  "Roof Washing",
  "Deck & Fence Restoration",
  "Commercial Exterior Washing",
  "Request Quote",
  "Fast Transparent Estimate",
  "Spotless Results",
  "Mechanicsville",
  "Greater Richmond",
  "Hanover County",
  "Henrico",
  "Glen Allen",
  "Short Pump",
  "Midlothian",
  "https://www.facebook.com/p/Trigos-Pressure-Washing-100090791718919/",
  "Preview crafted by Sites by Sinn",
  "© 2026",
  "was not sent to Trigo's Pressure Washing",
  "Sites by Sinn",
];

for (const phrase of required) {
  if (!text.includes(phrase) && !html.includes(phrase)) fail(`Missing required copy: ${phrase}`);
}

const telCount = html.split("tel:+18043047557").length - 1;
if (telCount < 4) fail(`Expected at least 4 tap-to-call links, found ${telCount}`);

if (!html.includes('content="noindex, nofollow"')) fail("Missing robots noindex meta");
if (/>\s*John\b|Sarah|5-star|lorem ipsum|fully insured|guaranteed/i.test(html)) {
  fail("Unexpected fabricated claim in HTML");
}

if (/\bconsole\.log\s*\(/.test(js)) fail("main.js should not log to the console");
if (/\bfetch\s*\(|XMLHttpRequest|navigator\.sendBeacon/.test(js)) {
  fail("Quote form must stay on the page and must not send data");
}

const open = (css.match(/\{/g) || []).length;
const close = (css.match(/\}/g) || []).length;
if (open !== close) fail(`styles.css has unbalanced braces (${open} open, ${close} close)`);

const syntax = spawnSync(process.execPath, ["--check", "main.js"], { encoding: "utf8" });
if (syntax.status !== 0) fail(syntax.stderr || "main.js failed syntax check");

for (const file of [
  "images/hero.jpg",
  "images/before.jpg",
  "images/after.jpg",
  "fonts/outfit-500.woff2",
  "fonts/outfit-600.woff2",
  "fonts/outfit-700.woff2",
  "fonts/source-serif-4-italic.woff2",
]) {
  const stat = fs.statSync(file);
  if (stat.size < 500) fail(`${file} looks empty`);
}

if (fs.statSync("favicon.svg").size < 50) fail("favicon.svg looks empty");

const out = path.join(root, "public");
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
for (const file of ["index.html", "styles.css", "main.js", "favicon.svg"]) {
  fs.copyFileSync(path.join(root, file), path.join(out, file));
}
for (const dir of ["images", "fonts"]) {
  fs.cpSync(path.join(root, dir), path.join(out, dir), { recursive: true });
}
if (!fs.existsSync(path.join(out, "index.html"))) fail("public/index.html was not created");

console.log("build ok");
