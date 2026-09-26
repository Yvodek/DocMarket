// Compare private environment values with source/build bytes without printing values.
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { parse } from "dotenv";

const environments = [process.env];
for (const name of fs.readdirSync(".")) {
  if (/^\.env(?:\.|$)/.test(name) && name !== ".env.example" && fs.statSync(name).isFile()) {
    environments.push(parse(fs.readFileSync(name)));
  }
}
const secrets = new Map();
for (const env of environments) {
  for (const [key, value] of Object.entries(env)) {
    if (!value || !/^(DATABASE_URL|DIRECT_URL|.*(?:SECRET|PASSWORD|TOKEN|API_KEY|ACCESS_KEY_ID|PASSKEY))$/.test(key)) continue;
    if (value.length < 8) continue;
    const variants = new Set([value, JSON.stringify(value).slice(1, -1)]);
    if (key === "DATABASE_URL" || key === "DIRECT_URL") {
      try {
        const password = new URL(value).password;
        if (password.length >= 8) variants.add(password);
        if (decodeURIComponent(password).length >= 8) variants.add(decodeURIComponent(password));
      } catch { /* Invalid connection strings are checked during configuration. */ }
    }
    for (const variant of variants) {
      secrets.set(key + ":" + variant, { key, bytes: Buffer.from(variant) });
    }
  }
}
if (!secrets.size) throw new Error("No private values available to verify; load the deployment environment first.");
const files = new Set(execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"])
  .toString().split("\0").filter(Boolean));
const roots = [".next", ".netlify"];
function walk(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const file = path.join(directory, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (entry.isFile()) files.add(file);
  }
}
for (const root of roots) if (fs.existsSync(root)) walk(root);
let scanned = 0;
const matches = [];
for (const file of files) {
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) continue;
  const bytes = fs.readFileSync(file);
  scanned++;
  const keys = new Set();
  for (const secret of secrets.values()) if (bytes.includes(secret.bytes)) keys.add(secret.key);
  for (const key of keys) matches.push({ file, key });
}
console.log(JSON.stringify({ scannedFiles: scanned, outputDirectories: roots.filter(fs.existsSync),
  absentOutputDirectories: roots.filter(root => !fs.existsSync(root)), matches }, null, 2));
if (matches.length) process.exitCode = 1;
