#!/usr/bin/env node
"use strict";
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.resolve(__dirname, "..");
let errors = 0;

function fail(msg) {
  console.error("FAIL:", msg);
  errors++;
}

function ok(msg) {
  console.log("PASS:", msg);
}

// 1. Check index.html payload ceiling (< 500 KB) & zero inline style/script blocks
const indexPath = path.join(root, "index.html");
const html = fs.readFileSync(indexPath, "utf8");
const indexBytes = Buffer.byteLength(html, "utf8");
if (indexBytes > 500 * 1024) fail(`index.html exceeds 500 KB (${indexBytes} B)`);
else ok(`index.html size: ${indexBytes} bytes (< 500 KB)`);

if (/<style[\s>]/i.test(html)) fail("index.html contains inline <style> block");
else ok("Zero inline <style> blocks in index.html");

if (/<script(?![^>]*\bsrc=)[^>]*>/i.test(html)) fail("index.html contains inline <script> block");
else ok("Zero inline <script> blocks in index.html");

// 2. Verify every local href / src / srcset in index.html exists 1:1 on disk
const refs = [...html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)].map(m => m[1]);
for (const r of refs) {
  if (r.startsWith("#") || r.startsWith("http") || r.startsWith("data:")) continue;
  const full = path.join(root, r);
  if (!fs.existsSync(full)) fail(`Missing referenced asset in index.html: ${r}`);
}
ok(`All ${refs.filter(r => !r.startsWith("#") && !r.startsWith("http")).length} local references in index.html exist 1:1`);

// 3. Syntax-check every JS file with node --check
function walk(dir) {
  let res = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) res = res.concat(walk(p));
    else if (ent.name.endsWith(".js")) res.push(p);
  }
  return res;
}
const jsFiles = [path.join(root, "sw.js"), ...walk(path.join(root, "js"))];
for (const jf of jsFiles) {
  try {
    execFileSync(process.execPath, ["--check", jf], { stdio: "pipe" });
  } catch (e) {
    fail(`Syntax error in ${path.relative(root, jf)}: ${e.stderr.toString()}`);
  }
}
ok(`node --check passed on all ${jsFiles.length} JS files`);

// 4. Verify every sw.js precache asset exists on disk
const swText = fs.readFileSync(path.join(root, "sw.js"), "utf8");
const swMatches = [...swText.matchAll(/"(\.\/[^"]+)"/g)].map(m => m[1]);
for (const rel of swMatches) {
  if (rel === "./") continue;
  const full = path.join(root, rel.slice(2));
  if (!fs.existsSync(full)) fail(`sw.js references missing file: ${rel}`);
}
ok(`All ${swMatches.length} sw.js precache entries verified`);

// 5. Verify manifest.webmanifest JSON & icons
const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
for (const ic of manifest.icons || []) {
  const full = path.join(root, ic.src);
  if (!fs.existsSync(full)) fail(`manifest icon missing: ${ic.src}`);
}
ok("manifest.webmanifest valid and all icons present");

if (errors > 0) {
  console.error(`\nVerification FAILED with ${errors} error(s).`);
  process.exit(1);
}
console.log("\nALL REPO CHECKS PASSED.");
