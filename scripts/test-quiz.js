/**
 * 單字、聽力、讀音測驗的出題測試：npm run test:unit
 * 每題都要剛好四個不同的選項，而且除了正解以外沒有別的說得通（近義詞、同音字、同一個字的其他讀音）。
 */
const { loadModule } = require('./lib/ts-loader');

globalThis.__DEV__ = false;
const results = {};
const ok = (name, value) => (results[name] = Boolean(value));

const { buildRound, buildListeningRound, buildReadingRound, meaningsOverlap } =
  loadModule('lib/quiz');

ok('意思相同算重疊', meaningsOverlap('準備', '預備、準備好'));
ok('括號裡的說明不影響比較', meaningsOverlap('廁所', '廁所、洗手間（委婉說法）'));
ok('「安靜」和「安靜的」算重疊', meaningsOverlap('安靜', '安靜的；文靜的'));
ok('不同的意思不算重疊', !meaningsOverlap('蘋果', '橘子、柑橘'));
ok('一個字的共同部分不算重疊', !meaningsOverlap('水', '喝水的杯子'));

for (const level of ['n5', 'n4', 'n3', 'n2', 'n1']) {
  const { words } = loadModule(`data/levels/${level}`).LEVEL_DATA;
  const LEVEL = level.toUpperCase();
  const four = (options) => options.length === 4 && new Set(options).size === 4;
  const synonyms = new Map(
    words.map((w) => [
      w.word,
      (w.related ?? []).filter((r) => r.kind === 'synonym').map((r) => r.word),
    ]),
  );
  const isSynonym = (a, b) => synonyms.get(a)?.includes(b) || synonyms.get(b)?.includes(a);
  const byMeaning = new Map();
  for (const w of words) byMeaning.set(w.meaning, [...(byMeaning.get(w.meaning) ?? []), w.word]);

  const vocab = buildRound(words, 300);
  ok(
    `${LEVEL} 單字測驗：四個選項，只有一個意思對`,
    vocab.every(
      ({ word, options }) =>
        four(options) &&
        options.includes(word.meaning) &&
        options.every((o) => o === word.meaning || !meaningsOverlap(o, word.meaning)),
    ),
  );
  ok(
    `${LEVEL} 單字測驗：選項沒有近義詞`,
    vocab.every(({ word, options }) =>
      options.every(
        (o) =>
          o === word.meaning || !byMeaning.get(o).every((other) => isSynonym(word.word, other)),
      ),
    ),
  );

  const readingsOf = new Map();
  for (const w of words) readingsOf.set(w.word, [...(readingsOf.get(w.word) ?? []), w.reading]);
  ok(
    `${LEVEL} 聽力測驗：四個選項，沒有同音字`,
    buildListeningRound(words, 300).every(
      ({ word, options }) =>
        four(options) &&
        options.filter((o) => readingsOf.get(o).includes(word.reading)).length === 1,
    ),
  );
  ok(
    `${LEVEL} 讀音測驗：四個選項，沒有同一個字的其他讀音`,
    buildReadingRound(words, 300).every(
      ({ word, options }) =>
        four(options) && options.filter((o) => readingsOf.get(word.word).includes(o)).length === 1,
    ),
  );
}

const failed = Object.entries(results).filter(([, value]) => !value);
for (const [name, value] of Object.entries(results)) console.log(value ? '✓' : '✗', name);
console.log(
  failed.length ? `\n${failed.length} 項失敗` : `\n${Object.keys(results).length} 項全部通過`,
);
process.exit(failed.length ? 1 : 0);
