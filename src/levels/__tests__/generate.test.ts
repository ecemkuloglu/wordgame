/// <reference types="node" />
/**
 * Not a real test: run with GENERATE=1 to design and tune levels 31–100
 * and write them to src/levels/generated.json.
 *   GENERATE=1 npx jest src/levels/__tests__/generate.test.ts
 */
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';

import file from '../../../assets/dict/tr.json';
import { type DictionaryFile, type LevelDef, trieFromDictionary } from '@/engine';
import { FIRST_GENERATED, LAST_LEVEL, generateLevel } from '../design';

(process.env.GENERATE ? it : it.skip)(
  'generate levels',
  () => {
    const trie = trieFromDictionary(file as DictionaryFile);
    const levels: LevelDef[] = [];
    const report: string[] = [];
    for (let id = FIRST_GENERATED; id <= LAST_LEVEL; id++) {
      const l = generateLevel(id, trie);
      levels.push(l);
      report.push(`${id}\tmoves ${l.moves}\tseed ${l.seed}\t${l.goals.map((g) => g.kind).join('+')}\tstars ${l.stars.join('/')}`);
    }
    const body = levels.map((l) => '  ' + JSON.stringify(l)).join(',\n');
    writeFileSync(join(__dirname, '..', 'generated.json'), `[\n${body}\n]\n`);
    console.log(report.join('\n'));
  },
  300_000,
);
