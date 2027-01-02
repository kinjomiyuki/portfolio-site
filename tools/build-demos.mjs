// 各アプリ（隣にある <アプリ名>-app フォルダ）を Web 用に書き出し、public/apps/ に置く
// 使い方: node tools/build-demos.mjs [アプリ名 ...]   省略すると全部
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const root = path.join(import.meta.dirname, '..');
const apps = ['tsubonavi', 'workarea', 'uiux', 'marketing', 'one-step', 'recovery-tracker', 'requibot', 'valance'];

// 別サイトから直接呼べない API は、_redirects で中継する
const apiPaths = {
  uiux: '/apps/uiux/api/chat',
  'one-step': '/apps/one-step/api/ask',
};

function replaceInFile(file, from, to) {
  fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replaceAll(from, to));
}

function build(name) {
  const source = path.join(root, '..', `${name}-app`);
  const out = path.join(root, 'public', 'apps', name);
  const env = { ...process.env, WEB_BASE_URL: `/apps/${name}` };
  if (apiPaths[name]) env.EXPO_PUBLIC_API_URL = apiPaths[name];

  // API の URL はビルド時に埋め込まれるため、キャッシュは使わない
  const expo = path.join(source, 'node_modules', 'expo', 'bin', 'cli');
  execFileSync(process.execPath, [expo, 'export', '--platform', 'web', '--clear', '--output-dir', out], {
    cwd: source,
    env,
    stdio: 'pipe',
  });

  // Netlify CLI は node_modules という名前のフォルダを送信しない
  const modules = path.join(out, 'assets', 'node_modules');
  if (fs.existsSync(modules)) {
    fs.renameSync(modules, path.join(out, 'assets', 'vendor'));
    const scripts = path.join(out, '_expo', 'static', 'js', 'web');
    for (const file of fs.readdirSync(scripts)) {
      replaceInFile(path.join(scripts, file), '/assets/node_modules/', '/assets/vendor/');
    }
  }

  replaceInFile(path.join(out, 'index.html'), '<html lang="en">', '<html lang="ja">');

  const license = path.join(source, 'assets', 'fonts', 'OFL.txt');
  if (fs.existsSync(license)) fs.copyFileSync(license, path.join(out, 'FONT-LICENSE.txt'));
}

const targets = process.argv.length > 2 ? process.argv.slice(2) : apps;
const unknown = targets.filter((name) => !apps.includes(name));
if (unknown.length) throw new Error(`不明なアプリ: ${unknown.join(', ')}`);

for (const name of targets) {
  build(name);
  console.log(`${name}: 完了`);
}
