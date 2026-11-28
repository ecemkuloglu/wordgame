import { normalizeWord } from './alphabet';

interface Node {
  end: boolean;
  next: Map<string, Node>;
}

const newNode = (): Node => ({ end: false, next: new Map() });

/** Prefix tree for fast word and prefix checks while the player drags. */
export class Trie {
  private root = newNode();
  private count = 0;

  static from(words: Iterable<string>): Trie {
    const t = new Trie();
    for (const w of words) t.insert(w);
    return t;
  }

  get size(): number {
    return this.count;
  }

  insert(raw: string): void {
    const w = normalizeWord(raw);
    if (!w) return;
    let n = this.root;
    for (const ch of w) {
      let child = n.next.get(ch);
      if (!child) {
        child = newNode();
        n.next.set(ch, child);
      }
      n = child;
    }
    if (!n.end) {
      n.end = true;
      this.count++;
    }
  }

  private walk(raw: string): Node | null {
    const w = normalizeWord(raw);
    if (!w) return null;
    let n: Node | undefined = this.root;
    for (const ch of w) {
      n = n.next.get(ch);
      if (!n) return null;
    }
    return n;
  }

  isWord(word: string): boolean {
    return this.walk(word)?.end ?? false;
  }

  hasPrefix(prefix: string): boolean {
    return this.walk(prefix) !== null;
  }
}
