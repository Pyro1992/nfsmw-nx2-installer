// nfsmw-nx2: node test/i18n_node.mjs <log of test/full_node.mjs>: every line the run said has a German text
import { readFileSync } from 'node:fs';
import { german } from '../lib/i18n.js';
import { checkGameFiles, describeProblems } from '../lib/game_check.js';
const lines = readFileSync(process.argv[2], 'utf8').split('\n').map((l) => l.replace(/^\[\s*\d+ s\] /, ''))
  .filter((l) => l && !/^\d+ %$/.test(l) && !/^ {2}/.test(l) && !/^H\.265 unticked/.test(l) && !/\.zip: /.test(l) && !/^\[/.test(l));
const want = JSON.parse(readFileSync(new URL('../release/manifest.json', import.meta.url))).builds[0].game_files;
const some = Object.entries(want).slice(0, 5).map(([path, size], i) => ({ path, size: i ? size : size - 1 }));
lines.push(describeProblems(checkGameFiles(some, want, () => false)), 'Error: the download was cancelled');
const left = lines.filter((l) => german(l) === l);
console.log(german(lines.at(-2)));
console.log(german(lines.at(-1)));
console.log(left.length ? `NOT TRANSLATED:\n${left.join('\n')}` : `${lines.length} lines translated`);
process.exit(left.length ? 1 : 0);
