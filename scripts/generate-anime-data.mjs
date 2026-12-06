// Generate the card pools consumed by the original game engine from the 水浒 card list.
// Run: node scripts/generate-anime-data.mjs
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { CARDS } from '../src/data/cards.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pad = id => String(id).padStart(3, '0');
const FEMALE = new Set(['扈三娘', '顾大嫂', '孙二娘', '潘金莲']);
const TOP_TIANGANG = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);

function tierOf(card) {
  if (card.group === '恶人') return 4;
  if (card.group === '天罡') return TOP_TIANGANG.has(card.id) ? 3 : 2;
  return card.id <= 72 ? 0 : 1;
}

const rows = CARDS.map(card => {
  const female = FEMALE.has(card.name);
  return {
    id: card.id,
    name: card.name,
    latin: card.name,
    series: '小当家水浒卡',
    part: card.group === '恶人' ? '配角' : '主角',
    female,
    sex: female ? '女' : '男',
    age: null,
    favourites: Math.max(120, 24000 - card.id * 180),
    image: `./assets/cards/front/${pad(card.id)}.webp`,
    tier: tierOf(card),
  };
});

const facts = Object.fromEntries(CARDS.map(card => [card.id, [
  ['编号', pad(card.id)],
  ['星宿', card.star],
  ['绰号', card.alias],
  ['阵营', card.group],
]]));

writeFileSync(join(root, 'src/data/anime.js'),
  `// Generated from scripts/generate-anime-data.mjs — 小当家水浒卡 001-114.\nexport const ANIME_CHARACTERS = [\n${rows.map(row => JSON.stringify(row)).join(',\n')}\n];\n`);
writeFileSync(join(root, 'src/data/anime-facts.js'),
  `// Generated from scripts/generate-anime-data.mjs.\nexport const ANIME_FACTS = ${JSON.stringify(facts)};\n`);
console.log(`Generated ${rows.length} card rows.`);
