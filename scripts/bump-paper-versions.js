/**
 * 題目「原地修正」（id 不變）之後，幫受影響的固定考卷新增一個版本。
 *
 *   node scripts/bump-paper-versions.js          只列出要新增的版本
 *   node scripts/bump-paper-versions.js --write  寫進 papers/index.ts
 *
 * 舊版本原封不動留著（以前的作答紀錄還要用），新版本的題目清單相同、檢查碼更新。
 * 檢查碼直接採用 check-data.js 算出來的值，不在這裡另外算一次。
 */
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '../src/data/exam/papers/index.ts');
const NOTE = '修正有兩個以上選項都說得通、或內容有誤的題目';
const NUMERALS = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];

const result = spawnSync('node', [path.join(__dirname, 'check-data.js')], { encoding: 'utf8' });
const output = `${result.stdout}${result.stderr}`;
const stale = [
  ...output.matchAll(/考卷 (\S+) 第 (\d+) 版：題目內容和檢查碼不一致（目前內容是 ([0-9a-f]+)）/g),
].map(([, id, version, hash]) => ({ id, version: Number(version), hash }));

if (stale.length === 0) {
  console.log('沒有需要新增版本的考卷');
  process.exit(0);
}

let source = fs.readFileSync(FILE, 'utf8');
for (const { id, version, hash } of stale) {
  const start = source.indexOf(`id: '${id}'`);
  const end = source.indexOf('\n      ],\n    },', start);
  if (start < 0 || end < 0) throw new Error(`找不到考卷 ${id}`);
  const block = source.slice(start, end);
  const last = block.lastIndexOf('questionIds: [');
  const ids = block.slice(last, block.indexOf(']', last) + 1);
  const next = version + 1;
  const added = `
        {
          version: ${next},
          note: '第${NUMERALS[next]}版：${NOTE}',
          contentHash: '${hash}',
          ${ids},
        },`;
  source = source.slice(0, end) + added + source.slice(end);
  console.log(`${id}：新增第 ${next} 版（${hash}）`);
}

if (process.argv.includes('--write')) fs.writeFileSync(FILE, source);
else console.log('（只是預覽，加上 --write 才會寫入）');
