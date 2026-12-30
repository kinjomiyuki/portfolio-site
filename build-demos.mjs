// React Native（Expo）の8アプリをWeb用に書き出し、apps/ に置く
// 使い方: node build-demos.mjs [アプリ名 ...]（省略すると全部）。隣のフォルダに <アプリ名>-app がある前提
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const here = import.meta.dirname;
// 別サイトから呼べないAI機能は、_redirects の中継を通す
const API = { uiux: "/apps/uiux/api/chat", "one-step": "/apps/one-step/api/ask" };
const ALL = ["tsubonavi", "workarea", "uiux", "marketing", "one-step", "recovery-tracker", "requibot", "valance"];

for (const name of process.argv.length > 2 ? process.argv.slice(2) : ALL) {
  if (!ALL.includes(name)) throw new Error(`不明なアプリ: ${name}`);
  const cwd = path.join(here, "..", `${name}-app`), out = path.join(here, "apps", name);
  const env = { ...process.env, WEB_BASE_URL: `/apps/${name}`, ...(API[name] && { EXPO_PUBLIC_API_URL: API[name] }) };
  // API のURLは変換時に埋め込まれるので、キャッシュを使わずに書き出す
  execSync(`npx expo export --platform web --clear --output-dir "${out}"`, { cwd, env, stdio: "pipe" });
  // Netlify CLI は node_modules という名前のフォルダを送らないので、名前を変える
  const nm = path.join(out, "assets", "node_modules");
  if (fs.existsSync(nm)) {
    fs.renameSync(nm, path.join(out, "assets", "vendor"));
    const js = path.join(out, "_expo", "static", "js", "web");
    for (const f of fs.readdirSync(js)) { const p = path.join(js, f); fs.writeFileSync(p, fs.readFileSync(p, "utf8").replaceAll("/assets/node_modules/", "/assets/vendor/")); }
  }
  const html = path.join(out, "index.html");
  fs.writeFileSync(html, fs.readFileSync(html, "utf8").replace('<html lang="en">', '<html lang="ja">'));
  const ofl = path.join(cwd, "assets", "fonts", "OFL.txt");
  if (fs.existsSync(ofl)) fs.copyFileSync(ofl, path.join(out, "FONT-LICENSE.txt"));
  console.log(`${name} OK`);
}
