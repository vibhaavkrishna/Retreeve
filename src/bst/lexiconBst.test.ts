import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ASSIGNMENT_SEED_WORDS,
  PREFIX_DEMO_SEED_WORDS,
  buildBalancedFromInorder,
  buildRightSkewedFromInorder,
  buildTreeFromList,
  cStrCmp,
  findWordsWithPrefix,
  getInorderEntries,
  insertWord,
  isValidWord,
  rebuildDictionary,
  saveDictionary,
  traceWordSearch,
  treesAreIdentical,
} from './lexiconBst';

test('Part (d): inserts assignment words in exact BST topology', () => {
  const root = buildTreeFromList(ASSIGNMENT_SEED_WORDS);
  assert.ok(root);
  assert.equal(root.word, 'mango');
  assert.equal(root.left?.word, 'apple');
  assert.equal(root.left?.left, null);
  assert.equal(root.left?.right?.word, 'banana');
  assert.equal(root.left?.right?.right?.word, 'cherry');
  assert.equal(root.right?.word, 'orange');
  assert.equal(root.right?.left, null);
  assert.equal(root.right?.right?.word, 'peach');
  assert.equal(root.right?.right?.right?.word, 'zebra');
});

test('Part (d): search traces for "cherry" and "grape" match expected visited nodes', () => {
  const root = buildTreeFromList(ASSIGNMENT_SEED_WORDS);

  const cherryTrace = traceWordSearch(root, 'cherry');
  assert.equal(cherryTrace.found, true);
  assert.deepEqual(cherryTrace.visitedWords, [
    'mango',
    'apple',
    'banana',
    'cherry',
  ]);

  const grapeTrace = traceWordSearch(root, 'grape');
  assert.equal(grapeTrace.found, false);
  assert.deepEqual(grapeTrace.visitedWords, [
    'mango',
    'apple',
    'banana',
    'cherry',
  ]);
});

test('Part (a): insertWord and isValidWord follow strcmp ordering', () => {
  let root = buildTreeFromList(ASSIGNMENT_SEED_WORDS);
  assert.equal(isValidWord(root, 'peach'), true);
  assert.equal(isValidWord(root, 'grape'), false);

  root = insertWord(root, 'grape', 'Small round vineyard fruit.').root;
  assert.equal(isValidWord(root, 'grape'), true);
  assert.equal(
    root?.left?.right?.right?.right?.word,
    'grape',
    'grape should attach to cherry->right'
  );

  // Updating meaning for existing word replaces meaning without duplicating node
  root = insertWord(root, 'apple', 'Updated orchard definition.').root;
  assert.equal(root?.left?.meaning, 'Updated orchard definition.');
});

test('Part (b): saveDictionary preorder + rebuildDictionary creates an identical BST', () => {
  const original = buildTreeFromList(ASSIGNMENT_SEED_WORDS);
  const preorder = saveDictionary(original);
  assert.deepEqual(
    preorder.map((e) => e.word),
    ['mango', 'apple', 'banana', 'cherry', 'orange', 'peach', 'zebra']
  );

  const rebuilt = rebuildDictionary(preorder);
  assert.equal(treesAreIdentical(original, rebuilt), true);

  // Inorder produces sorted words, which multiple distinct BST shapes share
  const inorder = getInorderEntries(original);
  const balanced = buildBalancedFromInorder(inorder);
  const skewed = buildRightSkewedFromInorder(inorder);
  assert.deepEqual(getInorderEntries(balanced), inorder);
  assert.deepEqual(getInorderEntries(skewed), inorder);
  assert.equal(treesAreIdentical(original, balanced), false);
  assert.equal(treesAreIdentical(original, skewed), false);
});

test('Part (c): prefix search finds matches in alphabetical order and prunes subtrees', () => {
  const root = buildTreeFromList(PREFIX_DEMO_SEED_WORDS);
  const res = findWordsWithPrefix(root, 'pre');

  assert.deepEqual(
    res.matches.map((m) => m.word),
    ['prefix', 'preorder', 'prepare', 'present']
  );
  // apple and banana must be pruned because apple < "pre" -> left of apple null, wait: apple < pre, so apple is visited only if on path?
  // Path from mango -> apple (< pre, so apple.left pruned if existed; goes right to prepare)
  // At mango: "mango" < "pre"? Wait: 'm' < 'p', so mango.left IS visited! Let's check exact pruning:
  // Wait: "mango" < "pre" -> fullCmp < 0 -> mango.left ("apple") IS pruned!
  // Let's verify: mango->left has words < "mango" < "pre", so NONE of them can start with "pre"!
  assert.equal(res.prunedRoots.includes('apple'), true);
  assert.equal(res.prunedRoots.includes('banana'), true);
  // Wait: in PREFIX_DEMO_SEED_WORDS, prepare > mango, orange > mango, prepare > orange ->
  // mango.right = prepare, orange < prepare -> prepare.left = orange!
  // Let's check visited count < totalNodesInTree
  assert.ok(res.visitedWords.length < res.totalNodesInTree);
  assert.equal(cStrCmp('apple', 'pre') < 0, true);
});
