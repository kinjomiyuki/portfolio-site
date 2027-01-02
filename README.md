# Portfolio

ポートフォリオサイトです。制作したWebアプリの一覧と、お問い合わせ先を載せています。

**Live:** https://fjtmyk.netlify.app/

## Works

| Work | Demo |
|---|---|
| OneStep(問答形式のプログラミング学習) | https://one-step-programing.netlify.app/ |
| CBT Therapy App(認知行動療法のセルフケア) | https://cbt-therapy-app.netlify.app/ |
| UIUX Learning | https://uiux-learning.netlify.app/ |
| Marketing Learning | https://marketing-learning.netlify.app/ |
| FM Exercise Tracker | https://fm-exercise-tracker.netlify.app/ |
| Direction Helper | https://derectionhelper.netlify.app/ |
| Workare PM | https://workarepm.netlify.app/ |

## Tech Stack

| Area | Tech |
|---|---|
| Site | HTML, CSS, JavaScript |
| Media | 画像、動画 |
| Tools | Node.js、Python(`tools/`) |
| Hosting | Netlify |

## Project Structure

```
public/        公開するファイル（Netlify はここだけを配信する）
  index.html
  css/ js/
  images/ videos/
  apps/        作品デモ（tools/build-demos.mjs で書き出したもの）
  _headers     セキュリティヘッダー
  _redirects
tools/         サムネイルの作成、デモの書き出し
```

## Development with AI

AIツールを使って制作しています。サイトのルールは [CLAUDE.md](./CLAUDE.md) にまとめています。
