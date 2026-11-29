# Word-list sources

`npm run build:dict` turns these into `assets/dict/tr.json`. Add `-- --report` to see samples of accepted and rejected words.

| Folder / file | What it is | License |
|---|---|---|
| `zemberek/` | Turkish root words and the names list from [Zemberek NLP](https://github.com/ahmetaa/zemberek-nlp) | Apache-2.0 (`zemberek/LICENSE`) |
| `frequencywords/tr_50k.txt` | The 50,000 most common words in Turkish subtitles, from [FrequencyWords](https://github.com/hermitdave/FrequencyWords) by Hermit Dave | Data: CC-BY-SA 4.0; code: MIT (`frequencywords/LICENSE`) |
| `blocklist.txt` | Offensive words to keep out (`word*` blocks every word starting with it). Starting list: needs review by a native speaker | ours |
| `not-words.txt` | Suffixes that subtitles write as separate words (*dan, nin*); never accepted | ours |
| `extra-words.txt` | Common words the sources miss, always accepted | ours |

**License note:** `assets/dict/tr.json` is built partly from CC-BY-SA 4.0 data, so the app must credit FrequencyWords, and the generated word list itself may need to be shared under CC-BY-SA 4.0. The game code isn't affected. See [docs/CREDITS.md](../../docs/CREDITS.md).
