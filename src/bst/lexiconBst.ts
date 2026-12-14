export interface WordNode {
  word: string;
  meaning: string;
  left: WordNode | null;
  right: WordNode | null;
}

export interface DictionaryEntry {
  word: string;
  meaning: string;
}

export interface TraversalStep {
  nodeWord: string;
  comparison: number; // < 0 means target < nodeWord (left), > 0 means target > nodeWord (right), 0 means match
  direction: 'left' | 'right' | 'found' | 'null-stop';
  detail: string;
}

export interface SearchTraceResult {
  target: string;
  found: boolean;
  meaning: string | null;
  visitedWords: string[];
  steps: TraversalStep[];
}

export interface PrefixVisitRecord {
  word: string;
  matched: boolean;
  prunedLeft: boolean;
  prunedRight: boolean;
  leftReason: string | null;
  rightReason: string | null;
}

export interface PrefixSearchResult {
  prefix: string;
  matches: DictionaryEntry[];
  visitedWords: string[];
  prunedRoots: string[]; // direct child words skipped because of pruning
  totalNodesInTree: number;
  visitRecords: PrefixVisitRecord[];
}

/**
 * Exact C-style unsigned-byte lexicographical string comparison (mirrors strcmp).
 */
export function cStrCmp(a: string, b: string): number {
  const minLen = Math.min(a.length, b.length);
  for (let i = 0; i < minLen; i++) {
    const codeA = a.charCodeAt(i);
    const codeB = b.charCodeAt(i);
    if (codeA !== codeB) {
      return codeA < codeB ? -1 : 1;
    }
  }
  if (a.length === b.length) return 0;
  return a.length < b.length ? -1 : 1;
}

/**
 * Exact C-style bounded string comparison (mirrors strncmp).
 */
export function cStrNCmp(a: string, b: string, n: number): number {
  const limit = Math.min(n, Math.max(a.length, b.length));
  for (let i = 0; i < limit; i++) {
    const hasA = i < a.length;
    const hasB = i < b.length;
    if (!hasA && !hasB) return 0;
    if (!hasA) return -1;
    if (!hasB) return 1;
    const codeA = a.charCodeAt(i);
    const codeB = b.charCodeAt(i);
    if (codeA !== codeB) {
      return codeA < codeB ? -1 : 1;
    }
  }
  return 0;
}

export function cloneTree(node: WordNode | null): WordNode | null {
  if (!node) return null;
  return {
    word: node.word,
    meaning: node.meaning,
    left: cloneTree(node.left),
    right: cloneTree(node.right),
  };
}

export function normalizeWordInput(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateWordInput(word: string): string | null {
  const clean = word.trim();
  if (!clean) return 'Enter a word before inserting.';
  if (!/^[a-zA-Z]+$/.test(clean)) {
    return 'Use alphabetic characters only (A–Z) for dictionary keys.';
  }
  if (clean.length > 63) {
    return 'Word exceeds the 63-character C buffer limit.';
  }
  return null;
}

/**
 * Part (a): Insert a word + meaning into the BST ordered by strcmp().
 * Returns a new tree root (pure immutable wrapper for React state) and whether it updated an existing word.
 */
export function insertWord(
  root: WordNode | null,
  rawWord: string,
  rawMeaning: string
): { root: WordNode; inserted: boolean } {
  const word = normalizeWordInput(rawWord);
  const meaning = rawMeaning.trim();
  let inserted = false;

  function insertRec(curr: WordNode | null): WordNode {
    if (!curr) {
      inserted = true;
      return { word, meaning, left: null, right: null };
    }
    const cmp = cStrCmp(word, curr.word);
    if (cmp < 0) {
      return { ...curr, left: insertRec(curr.left) };
    }
    if (cmp > 0) {
      return { ...curr, right: insertRec(curr.right) };
    }
    // Duplicate word: refresh meaning in place
    return { ...curr, meaning };
  }

  return { root: insertRec(root), inserted };
}

/**
 * Part (a): Check whether a typed word exists in the BST dictionary.
 */
export function isValidWord(root: WordNode | null, rawWord: string): boolean {
  const word = normalizeWordInput(rawWord);
  if (!word) return false;
  let curr = root;
  while (curr !== null) {
    const cmp = cStrCmp(word, curr.word);
    if (cmp === 0) return true;
    curr = cmp < 0 ? curr.left : curr.right;
  }
  return false;
}

/**
 * Detailed search trace for Part (d) and interactive visualizer.
 */
export function traceWordSearch(
  root: WordNode | null,
  rawWord: string
): SearchTraceResult {
  const target = normalizeWordInput(rawWord);
  const visitedWords: string[] = [];
  const steps: TraversalStep[] = [];

  let curr = root;
  while (curr !== null) {
    visitedWords.push(curr.word);
    const cmp = cStrCmp(target, curr.word);
    if (cmp === 0) {
      steps.push({
        nodeWord: curr.word,
        comparison: 0,
        direction: 'found',
        detail: `strcmp("${target}", "${curr.word}") == 0 — exact match found.`,
      });
      return {
        target,
        found: true,
        meaning: curr.meaning,
        visitedWords,
        steps,
      };
    } else if (cmp < 0) {
      const nextExists = curr.left !== null;
      steps.push({
        nodeWord: curr.word,
        comparison: -1,
        direction: nextExists ? 'left' : 'null-stop',
        detail: nextExists
          ? `strcmp("${target}", "${curr.word}") < 0 — branch to left child "${curr.left!.word}".`
          : `strcmp("${target}", "${curr.word}") < 0 — left child is NULL; search stops.`,
      });
      curr = curr.left;
    } else {
      const nextExists = curr.right !== null;
      steps.push({
        nodeWord: curr.word,
        comparison: 1,
        direction: nextExists ? 'right' : 'null-stop',
        detail: nextExists
          ? `strcmp("${target}", "${curr.word}") > 0 — branch to right child "${curr.right!.word}".`
          : `strcmp("${target}", "${curr.word}") > 0 — right child is NULL; search stops.`,
      });
      curr = curr.right;
    }
  }

  return {
    target,
    found: false,
    meaning: null,
    visitedWords,
    steps,
  };
}

/**
 * Part (b): Save dictionary to a preorder array.
 */
export function saveDictionary(root: WordNode | null): DictionaryEntry[] {
  const out: DictionaryEntry[] = [];
  function preorder(node: WordNode | null) {
    if (!node) return;
    out.push({ word: node.word, meaning: node.meaning });
    preorder(node.left);
    preorder(node.right);
  }
  preorder(root);
  return out;
}

/**
 * Inorder sequence helper (used to prove why inorder alone is ambiguous).
 */
export function getInorderEntries(root: WordNode | null): DictionaryEntry[] {
  const out: DictionaryEntry[] = [];
  function inorder(node: WordNode | null) {
    if (!node) return;
    inorder(node.left);
    out.push({ word: node.word, meaning: node.meaning });
    inorder(node.right);
  }
  inorder(root);
  return out;
}

/**
 * Part (b): Reconstruct an identical BST from a preorder array in O(N) time
 * using lexicographical (minBound, maxBound) constraints.
 */
export function rebuildDictionary(entries: DictionaryEntry[]): WordNode | null {
  let cursor = 0;

  function buildBounded(
    minBound: string | null,
    maxBound: string | null
  ): WordNode | null {
    if (cursor >= entries.length) return null;
    const candidate = entries[cursor];
    if (minBound !== null && cStrCmp(candidate.word, minBound) <= 0) {
      return null;
    }
    if (maxBound !== null && cStrCmp(candidate.word, maxBound) >= 0) {
      return null;
    }

    cursor += 1;
    return {
      word: candidate.word,
      meaning: candidate.meaning,
      left: buildBounded(minBound, candidate.word),
      right: buildBounded(candidate.word, maxBound),
    };
  }

  return buildBounded(null, null);
}

/**
 * Build a height-balanced BST from a sorted array (used to demonstrate inorder ambiguity).
 */
export function buildBalancedFromInorder(
  sortedEntries: DictionaryEntry[]
): WordNode | null {
  if (sortedEntries.length === 0) return null;
  function build(lo: number, hi: number): WordNode | null {
    if (lo > hi) return null;
    const mid = Math.floor((lo + hi) / 2);
    return {
      word: sortedEntries[mid].word,
      meaning: sortedEntries[mid].meaning,
      left: build(lo, mid - 1),
      right: build(mid + 1, hi),
    };
  }
  return build(0, sortedEntries.length - 1);
}

/**
 * Build a right-skewed chain BST from a sorted array (another valid tree with identical inorder!).
 */
export function buildRightSkewedFromInorder(
  sortedEntries: DictionaryEntry[]
): WordNode | null {
  let root: WordNode | null = null;
  for (const entry of sortedEntries) {
    root = insertWord(root, entry.word, entry.meaning).root;
  }
  return root;
}

export function treesAreIdentical(a: WordNode | null, b: WordNode | null): boolean {
  if (a === null && b === null) return true;
  if (a === null || b === null) return false;
  return (
    a.word === b.word &&
    a.meaning === b.meaning &&
    treesAreIdentical(a.left, b.left) &&
    treesAreIdentical(a.right, b.right)
  );
}

export function countNodes(root: WordNode | null): number {
  if (!root) return 0;
  return 1 + countNodes(root.left) + countNodes(root.right);
}

export function getTreeHeight(root: WordNode | null): number {
  if (!root) return 0;
  return 1 + Math.max(getTreeHeight(root.left), getTreeHeight(root.right));
}

/**
 * Part (c): Display all words starting with `prefix`, skipping subtrees that cannot contain a match.
 */
export function findWordsWithPrefix(
  root: WordNode | null,
  rawPrefix: string
): PrefixSearchResult {
  const prefix = normalizeWordInput(rawPrefix);
  const prefixLen = prefix.length;
  const matches: DictionaryEntry[] = [];
  const visitedWords: string[] = [];
  const prunedRoots: string[] = [];
  const visitRecords: PrefixVisitRecord[] = [];
  const totalNodesInTree = countNodes(root);

  function collectSubtreeWords(node: WordNode | null) {
    if (!node) return;
    prunedRoots.push(node.word);
    collectSubtreeWords(node.left);
    collectSubtreeWords(node.right);
  }

  function scan(node: WordNode | null) {
    if (!node) return;
    visitedWords.push(node.word);

    const fullCmp = prefixLen === 0 ? 1 : cStrCmp(node.word, prefix);
    const prefCmp = prefixLen === 0 ? 0 : cStrNCmp(node.word, prefix, prefixLen);

    const canGoLeft = prefixLen === 0 || fullCmp > 0;
    const isMatch = prefixLen === 0 || prefCmp === 0;
    const canGoRight = prefixLen === 0 || prefCmp <= 0;

    const prunedLeft = node.left !== null && !canGoLeft;
    const prunedRight = node.right !== null && !canGoRight;

    const leftReason = prunedLeft
      ? `Skipped "${node.left!.word}" subtree because "${node.word}" <= "${prefix}".`
      : null;
    const rightReason = prunedRight
      ? `Skipped "${node.right!.word}" subtree because "${node.word.slice(0, prefixLen)}" > "${prefix}".`
      : null;

    visitRecords.push({
      word: node.word,
      matched: isMatch,
      prunedLeft,
      prunedRight,
      leftReason,
      rightReason,
    });

    if (canGoLeft) {
      scan(node.left);
    } else if (node.left) {
      collectSubtreeWords(node.left);
    }

    if (isMatch) {
      matches.push({ word: node.word, meaning: node.meaning });
    }

    if (canGoRight) {
      scan(node.right);
    } else if (node.right) {
      collectSubtreeWords(node.right);
    }
  }

  scan(root);

  return {
    prefix,
    matches,
    visitedWords,
    prunedRoots,
    totalNodesInTree,
    visitRecords,
  };
}

export const ASSIGNMENT_SEED_WORDS: DictionaryEntry[] = [
  { word: 'mango', meaning: 'Tropical stone fruit with sweet golden flesh.' },
  { word: 'apple', meaning: 'Crisp orchard pome fruit from Malus trees.' },
  { word: 'orange', meaning: 'Citrus fruit prized for juice and fragrant rind.' },
  { word: 'banana', meaning: 'Elongated curved berry with soft starchy pulp.' },
  { word: 'peach', meaning: 'Velvety-skinned fruit with tender amber flesh.' },
  { word: 'cherry', meaning: 'Small glossy drupe growing on slender stems.' },
  { word: 'zebra', meaning: 'African equid known for monochrome striped coat.' },
];

export const PREFIX_DEMO_SEED_WORDS: DictionaryEntry[] = [
  { word: 'mango', meaning: 'Tropical stone fruit with sweet golden flesh.' },
  { word: 'apple', meaning: 'Crisp orchard pome fruit from Malus trees.' },
  { word: 'prepare', meaning: 'Make ready beforehand for an activity or task.' },
  { word: 'banana', meaning: 'Elongated curved berry with soft starchy pulp.' },
  { word: 'prefix', meaning: 'Letters placed at the start of a word to alter sense.' },
  { word: 'preorder', meaning: 'Tree traversal visiting root before its subtrees.' },
  { word: 'present', meaning: 'Existing now, or to offer formally for review.' },
  { word: 'orange', meaning: 'Citrus fruit prized for juice and fragrant rind.' },
  { word: 'zebra', meaning: 'African equid known for monochrome striped coat.' },
];

export function buildTreeFromList(entries: DictionaryEntry[]): WordNode | null {
  let root: WordNode | null = null;
  for (const entry of entries) {
    root = insertWord(root, entry.word, entry.meaning).root;
  }
  return root;
}
