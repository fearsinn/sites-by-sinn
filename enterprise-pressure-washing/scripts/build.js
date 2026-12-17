const { execFileSync } = require("node:child_process");
const { cpSync, mkdirSync, readFileSync, rmSync } = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
process.chdir(root);

execFileSync(process.execPath, ["--check", "main.js"], { stdio: "inherit" });
execFileSync(process.execPath, ["--check", "scripts/build.js"], { stdio: "inherit" });
execFileSync(process.execPath, ["--check", "scripts/serve.js"], { stdio: "inherit" });

const html = readFileSync("index.html", "utf8");
const css = readFileSync("styles.css", "utf8");
const js = readFileSync("main.js", "utf8");

const required = [
  "noindex, nofollow",
  "Enterprise Pressure Washing",
  "Safe Soft Washing &amp; Pressure Washing in Charlotte, NC",
  "enterprisepressurewashing@gmail.com",
  "mailto:enterprisepressurewashing@gmail.com",
  "https://www.facebook.com/enterprisepressurewashingnc",
  "Live Website Preview for Enterprise Pressure Washing (Charlotte, NC) by Sites by Sinn — Ready to customize with your phone number &amp; real job photos",
  "Get a Free Quote",
  "Email Us",
  "Why soft washing?",
  "Residential House Soft Washing",
  "Commercial Exterior Washing",
  "Driveway &amp; Concrete Pressure Washing",
  "Patios, Walkways &amp; Pool Decks",
  "Roof &amp; Gutter Exterior Cleaning",
  "Deck &amp; Fence Washing",
  "Request a Free Quote",
  "Fast Local Estimate",
  "Spotless, Damage-Free Results",
  "Your real Charlotte customer reviews go here",
  "Matthews",
  "Huntersville",
  "Concord",
  "Mint Hill",
  "Pineville",
  "Cornelius",
  "Fort Mill",
  "Preview crafted by Sites by Sinn",
  "© 2026",
];

for (const snippet of required) {
  if (!html.includes(snippet)) {
    console.error("Missing required copy:", snippet);
    process.exit(1);
  }
}

if (!/name="robots" content="noindex, nofollow"/.test(html)) {
  console.error("Missing noindex robots meta.");
  process.exit(1);
}

if (!html.includes("No message was sent") || !js.includes("preventDefault")) {
  console.error("Quote confirmation is missing.");
  process.exit(1);
}

if (/\b\d{3}[-.\s)]\d{3}[-.\s]\d{4}\b/.test(html) || /\(\d{3}\)\s*\d{3}/.test(html)) {
  console.error("A phone-number pattern was found in the page. Do not invent one.");
  process.exit(1);
}

for (const asset of [
  "styles.css",
  "main.js",
  "favicon.svg",
  "images/hero.webp",
  "images/compare-before.webp",
  "images/compare-after.webp",
  "fonts/fraunces.woff2",
  "fonts/outfit.woff2",
]) {
  readFileSync(asset);
}

if (!css.includes("--water") || !css.includes(".compare")) {
  console.error("Stylesheet is missing expected rules.");
  process.exit(1);
}

rmSync("public", { recursive: true, force: true });
mkdirSync("public", { recursive: true });
for (const entry of ["index.html", "styles.css", "main.js", "favicon.svg", "images", "fonts"]) {
  cpSync(entry, path.join("public", entry), { recursive: true });
}

if (!readFileSync("public/index.html", "utf8").includes("Enterprise Pressure Washing")) {
  console.error("public/index.html was not written.");
  process.exit(1);
}

console.log("Build ok.");
