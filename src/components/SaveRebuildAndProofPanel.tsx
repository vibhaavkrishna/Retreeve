import React, { useMemo, useState } from 'react';
import { CheckCircle2, RefreshCw, Save, Trash2 } from 'lucide-react';
import {
  DictionaryEntry,
  WordNode,
  buildBalancedFromInorder,
  buildRightSkewedFromInorder,
  cloneTree,
  getInorderEntries,
  rebuildDictionary,
  saveDictionary,
  treesAreIdentical,
} from '../bst/lexiconBst';
import { BstTreeDiagram } from './BstTreeDiagram';

interface SaveRebuildAndProofPanelProps {
  root: WordNode | null;
  onReplaceTree: (nextRoot: WordNode | null) => void;
}

export function SaveRebuildAndProofPanel({
  root,
  onReplaceTree,
}: SaveRebuildAndProofPanelProps) {
  const [savedSnapshot, setSavedSnapshot] = useState<DictionaryEntry[]>(() =>
    saveDictionary(root)
  );
  const [baselineTree, setBaselineTree] = useState<WordNode | null>(() =>
    cloneTree(root)
  );
  const [statusMessage, setStatusMessage] = useState<string>(
    'Preorder snapshot captured from active BST.'
  );

  const handleSavePreorder = () => {
    const entries = saveDictionary(root);
    setSavedSnapshot(entries);
    setBaselineTree(cloneTree(root));
    setStatusMessage(
      `Saved ${entries.length} entries in preorder via saveDictionary().`
    );
  };

  const handleRebuildFromPreorder = () => {
    const rebuilt = rebuildDictionary(savedSnapshot);
    onReplaceTree(rebuilt);
    const exactMatch = treesAreIdentical(baselineTree, rebuilt);
    setStatusMessage(
      exactMatch
        ? `Rebuilt ${savedSnapshot.length} nodes via rebuildDictionary() — structure verified identical.`
        : `Rebuilt ${savedSnapshot.length} nodes from saved preorder array.`
    );
  };

  const handleClearActive = () => {
    onReplaceTree(null);
    setStatusMessage(
      'Active BST cleared in memory. Click Rebuild BST to restore the exact tree from the preorder array.'
    );
  };

  const isIdenticalToBaseline = useMemo(
    () => treesAreIdentical(root, baselineTree),
    [root, baselineTree]
  );

  // Part (b) Proof Trees from active or baseline tree
  const proofSourceTree = root ?? baselineTree;
  const inorderEntries = useMemo(
    () => getInorderEntries(proofSourceTree),
    [proofSourceTree]
  );
  const balancedFromInorder = useMemo(
    () => buildBalancedFromInorder(inorderEntries),
    [inorderEntries]
  );
  const skewedFromInorder = useMemo(
    () => buildRightSkewedFromInorder(inorderEntries),
    [inorderEntries]
  );

  return (
    <div className="space-y-8">
      {/* Top Section: Interactive Save & Rebuild Lab */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <section className="space-y-4 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Preorder Save &amp; O(n) Rebuild Lab
              </h2>
              <p className="text-sm text-slate-600">
                Tests <code className="font-mono text-slate-800">saveDictionary()</code> and{' '}
                <code className="font-mono text-slate-800">rebuildDictionary()</code> round-trip fidelity.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSavePreorder}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-sky-700 px-3 py-2 text-xs font-semibold text-white hover:bg-sky-800"
              >
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
                Save Preorder
              </button>
              <button
                type="button"
                onClick={handleClearActive}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear Active Tree
              </button>
              <button
                type="button"
                onClick={handleRebuildFromPreorder}
                className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Rebuild BST
              </button>
            </div>
          </div>

          <BstTreeDiagram
            root={root}
            testId="rebuild-active-tree"
            emptyMessage="Active BST is cleared. Click Rebuild BST to reconstruct the exact saved tree from the preorder array."
          />

          <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs">
            <span className="text-slate-700">{statusMessage}</span>
            {root && isIdenticalToBaseline && (
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                Identical Structure Verified
              </span>
            )}
          </div>
        </section>

        {/* Preorder Array Table */}
        <aside className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              Saved Preorder Array
            </h3>
            <span className="font-mono text-xs text-slate-500 tabular-nums">
              {savedSnapshot.length} slots
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-600">
            Visited in Root → Left → Right order so the root of every subtree always appears before its children.
          </p>

          <div className="mt-3 max-h-[340px] overflow-y-auto rounded-lg border border-slate-200">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 border-b border-slate-200 bg-slate-50 text-slate-600">
                <tr>
                  <th className="px-3 py-2 font-mono font-medium">Idx</th>
                  <th className="px-3 py-2 font-mono font-medium">word</th>
                  <th className="px-3 py-2 font-medium">meaning</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {savedSnapshot.map((entry, idx) => (
                  <tr key={`${entry.word}-${idx}`}>
                    <td className="px-3 py-2 font-mono text-slate-500 tabular-nums">
                      [{idx}]
                    </td>
                    <td className="px-3 py-2 font-mono font-semibold text-slate-900">
                      {entry.word}
                    </td>
                    <td className="px-3 py-2 text-slate-600">{entry.meaning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </aside>
      </div>

      {/* Bottom Section: Why Inorder Alone Cannot Rebuild the Same Tree */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="max-w-3xl">
          <h3 className="text-lg font-semibold text-slate-900">
            Why the Inorder Sequence Alone Cannot Rebuild the Same BST
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            An inorder traversal visits Left → Root → Right, which always outputs a BST&apos;s keys in sorted alphabetical order. Sorting erases the branching history: any key could have been the root, and any valid BST over the same{' '}
            <span className="font-mono">n</span> words produces the exact same inorder sequence. For{' '}
            <span className="font-mono">n</span> distinct words there are{' '}
            <span className="font-mono">Cₙ = (1 / (n + 1)) · C(2n, n)</span> distinct BST topologies (429 distinct trees for 7 words) sharing one inorder array. Preorder avoids this ambiguity because the first key in every range is uniquely fixed as the subtree root, and BST ordering partitions the remaining keys into left (&lt; root) and right (&gt; root) intervals.
          </p>
          <div className="mt-3 rounded-lg bg-slate-50 px-3.5 py-2.5 font-mono text-xs text-slate-800">
            Shared Inorder Output: [{inorderEntries.map((e) => e.word).join(', ')}]
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-900">
              1. Original Preorder Shape (Root: {proofSourceTree?.word ?? '—'})
            </div>
            <BstTreeDiagram
              root={proofSourceTree}
              compact
              testId="proof-tree-original"
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-900">
              2. Balanced Shape (Root: {balancedFromInorder?.word ?? '—'})
            </div>
            <BstTreeDiagram
              root={balancedFromInorder}
              compact
              testId="proof-tree-balanced"
            />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold text-slate-900">
              3. Right-Skewed Shape (Root: {skewedFromInorder?.word ?? '—'})
            </div>
            <BstTreeDiagram
              root={skewedFromInorder}
              compact
              testId="proof-tree-skewed"
            />
          </div>
        </div>
      </section>
    </div>
  );
}
