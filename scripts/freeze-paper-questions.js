/**
 * 把自動出題的題目「固定」成一般題目，給固定考卷使用：
 *   node scripts/freeze-paper-questions.js <等級> <回數>   例如 n5 2
 * 自動出的題目內容跟著單字資料變，固定考卷要每次一樣，所以把挑中的題目內容整個寫進
 * src/data/exam/frozen/<等級>.ts（新的 id：n5-p2-kr-01…），之後單字資料怎麼改都不影響這一回。
 * 已經有的題目不會被改掉；同一回再執行一次會略過。
 */
const fs = require('fs');
const path = require('path');
const { loadModule } = require('./lib/ts-loader');

globalThis.__DEV__ = false;

const [lv, number] = process.argv.slice(2);
if (!/^n[1-5]$/.test(lv ?? '') || !/^\d+$/.test(number ?? '')) {
  console.error('用法：node scripts/freeze-paper-questions.js n5 2');
  process.exit(1);
}
const LEVEL = lv.toUpperCase();
const FILE = path.join(__dirname, '..', 'src/data/exam/frozen', `${lv}.ts`);

/** 每一回要固定幾題（照藍圖） */
const PLAN = {
  N5: { 'kanji-reading': 7, orthography: 5, context: 6, grammar: 9 },
  N4: { 'kanji-reading': 7, orthography: 5, context: 8, grammar: 13 },
  N3: { 'kanji-reading': 8, orthography: 6, context: 11, grammar: 13 },
  N2: { 'kanji-reading': 5, orthography: 5, context: 7, grammar: 12 },
  N1: { 'kanji-reading': 6, context: 7, grammar: 10 },
};
/** 人工檢查後排除的自動出題（有兩個以上說得通的答案），清單在 src/data/exam/rejected-generated.ts */
const { REJECTED_GENERATED: REJECTED } = loadModule('data/exam/rejected-generated');
const SHORT = { 'kanji-reading': 'kr', orthography: 'or', context: 'cx', grammar: 'gf' };

async function main() {
  await loadModule('data/level-data').loadAllLevels();
  await loadModule('lib/furigana').loadFurigana();
  const generated = loadModule('lib/generated-exam');
  const { createRng, seededShuffle } = loadModule('lib/exam-seed');

  const existing = fs.existsSync(FILE) ? fs.readFileSync(FILE, 'utf8') : '';
  const prefix = `${lv}-p${number}-`;
  if (existing.includes(`'${prefix}`)) {
    console.log(`${LEVEL} 第 ${number} 回的題目已經固定過了，略過。`);
    return;
  }
  // 已經固定過的原始題目不再挑（每一回用不同的題目）
  const used = new Set([...existing.matchAll(/from: '([^']+)'/g)].map((m) => m[1]));
  const rng = createRng(`${LEVEL}-paper-${number}`);
  const frozen = [];
  const paperWords = new Set();
  for (const [type, count] of Object.entries(PLAN[LEVEL])) {
    let n = 0;
    for (const id of seededShuffle(generated.generatedCandidateIds(LEVEL, type), rng)) {
      if (n >= count) break;
      if (used.has(id) || REJECTED.has(id)) continue;
      // 同一回不考同一個單字兩次（讀音題和表記題用同一個單字，一題會洩漏另一題的答案）
      const word = id.match(/-(\d+)$/)?.[1];
      if (type !== 'grammar' && word && paperWords.has(word)) continue;
      const q = generated.getGeneratedQuestion(id);
      if (!q) continue;
      n++;
      used.add(id);
      if (type !== 'grammar' && word) paperWords.add(word);
      frozen.push({ ...q, id: `${prefix}${SHORT[type]}-${String(n).padStart(2, '0')}`, from: id });
    }
    if (n < count) throw new Error(`${type} 只找到 ${n} 題`);
  }
  const body = frozen
    .map((q) => {
      const { from, ...question } = q;
      return `  {\n    ...FROZEN,\n    from: ${JSON.stringify(from).replace(/"/g, "'")},\n${Object.entries(
        question,
      )
        .map(([k, v]) => `    ${k}: ${JSON.stringify(v)},`)
        .join('\n')}\n  },`;
    })
    .join('\n');
  const header = `import type { ExamQuestion } from '../types';

/**
 * ${LEVEL} 固定考卷用的題目：由 App 的單字、文法例句自動出題後固定下來（scripts/freeze-paper-questions.js）。
 * 內容不再跟著單字資料變，固定考卷每次都一樣。不放進隨機組卷和題型練習（那裡已經有自動出的同一題）。
 * from 是原本自動出題的 id（記錄來源用）。
 */
const FROZEN = {
  source: '偵探日語自動出題（由 App 的單字、文法例句產生，已固定）',
  license: 'original',
  version: 1,
} as const;

export const ${LEVEL}_FROZEN: (ExamQuestion & { from: string })[] = [
`;
  const content = existing
    ? existing.replace(/\];\s*$/, `${body}\n];\n`)
    : `${header}${body}\n];\n`;
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, content);
  console.log(
    `${LEVEL} 第 ${number} 回：固定了 ${frozen.length} 題 → ${path.relative(process.cwd(), FILE)}`,
  );
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
