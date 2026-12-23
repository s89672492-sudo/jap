/**
 * 用實戰難度題（exam/bank/nX-hard.ts）建立「模擬考第 6 回」，照藍圖的大問順序排題目。
 *
 *   node scripts/add-hard-paper.js n3           只檢查題數
 *   node scripts/add-hard-paper.js n3 --write   寫進 papers/index.ts（檢查碼先填 0，再用 check-data 的值補上）
 */
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

globalThis.__DEV__ = false;
const { loadModule } = require('./lib/ts-loader');

const lv = process.argv[2];
const LV = lv.toUpperCase();
const { BLUEPRINTS } = loadModule('data/exam/blueprints');
const bank = loadModule(`data/exam/bank/${lv}-hard`)[`${LV}_HARD_BANK`];

const ids = [];
const used = new Set();
for (const sitting of BLUEPRINTS[LV].sittings) {
  for (const { subcategory, officialCount } of sitting.items) {
    const found = bank.filter((q) => q.subcategory === subcategory);
    const flag = found.length === officialCount ? '' : '  ← 和參考題數不同';
    console.log(`${subcategory}: ${found.length} / ${officialCount}${flag}`);
    for (const q of found) {
      ids.push(q.id);
      used.add(q.id);
    }
  }
}
const left = bank.filter((q) => !used.has(q.id)).map((q) => q.id);
if (left.length) console.log('沒有排進考卷的題目：', left.join(' '));
console.log(`合計 ${ids.length} 題`);

if (process.argv.includes('--write')) {
  const file = path.join(__dirname, '../src/data/exam/papers/index.ts');
  let source = fs.readFileSync(file, 'utf8');
  if (source.includes(`'${lv}-mock-06'`)) throw new Error('已經有第 6 回');
  const start = source.indexOf(`id: '${lv}-mock-05'`);
  const end = source.indexOf('\n      ],\n    },', start) + '\n      ],\n    },'.length;
  const paper = (hash) => `
    {
      id: '${lv}-mock-06',
      level: '${LV}',
      number: 6,
      title: '模擬考第 6 回（實戰難度）',
      badge: '實戰難度',
      versions: [
        {
          version: 1,
          note: '第一版：依官方大問說明自編的進階題（干擾選項更接近、文章照官方字數、聽解有改主意的陷阱），題數和正式考試相同',
          contentHash: '${hash}',
          questionIds: [
${ids.map((id) => `            '${id}',`).join('\n')}
          ],
        },
      ],
    },`;
  fs.writeFileSync(file, source.slice(0, end) + paper('0') + source.slice(end));
  const result = spawnSync('node', [path.join(__dirname, 'check-data.js')], { encoding: 'utf8' });
  const match = `${result.stdout}${result.stderr}`.match(
    new RegExp(`${lv}-mock-06 第 1 版：題目內容和檢查碼不一致（目前內容是 ([0-9a-f]+)）`),
  );
  if (!match) throw new Error('沒有從 check-data 拿到檢查碼');
  source = fs.readFileSync(file, 'utf8');
  fs.writeFileSync(file, source.replace("contentHash: '0'", `contentHash: '${match[1]}'`));
  console.log(`已新增 ${lv}-mock-06（${match[1]}）`);
}
