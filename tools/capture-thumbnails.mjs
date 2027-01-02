// 公開中のサイトを撮影し、作品一覧のサムネイルを更新する（puppeteer が必要）
import path from 'node:path';
import puppeteer from 'puppeteer';

const images = path.join(import.meta.dirname, '..', 'public', 'images');
const sites = [
  { url: 'https://myk-abstract-art.netlify.app/', file: 'thumb-myk-art.jpg' },
  { url: 'https://blanc-de-blanc-okinawa.netlify.app/', file: 'thumb-blanc-de-blanc.jpg' },
];

const browser = await puppeteer.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 900 });
  for (const { url, file } of sites) {
    await page.goto(url, { waitUntil: 'networkidle2' });
    await page.screenshot({ path: path.join(images, file), type: 'jpeg', quality: 85 });
    console.log(file);
  }
} finally {
  await browser.close();
}
