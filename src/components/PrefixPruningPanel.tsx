import React, { useMemo, useState } from 'react';
import { Filter, Sparkles } from 'lucide-react';
import { WordNode, findWordsWithPrefix } from '../bst/lexiconBst';
import { BstTreeDiagram } from './BstTreeDiagram';

interface PrefixPruningPanelProps {
  root: WordNode | null;
  onLoadPrefixPreset: () => void;
  onLoadAssignmentPreset: () => void;
}

export function PrefixPruningPanel({
  root,
  onLoadPrefixPreset,
  onLoadAssignmentPreset,
}: PrefixPruningPanelProps) {
  const [prefixInput, setPrefixInput] = useState('pe');

  const result = useMemo(
    () => findWordsWithPrefix(root, prefixInput),
    [root, prefixInput]
  );

  const matchedSet = useMemo(
    () => new Set(result.matches.map((m) => m.word)),
    [result.matches]
  );
  const visitedSet = useMemo(
    () => new Set(result.visitedWords),
    [result.visitedWords]
  );
  const prunedSet = useMemo(
    () => new Set(result.prunedRoots),
    [result.prunedRoots]
  );

  const quickPrefixes = ['pe', 'pre', 'ch', 'b', 'z'];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left Visual Stage */}
      <section className="space-y-4 lg:col-span-7 xl:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Pruned Prefix Search Visualization
            </h2>
            <p className="text-sm text-slate-600 tabular-nums">
              <span>Visited {result.visitedWords.length} of {result.totalNodesInTree} nodes</span>
              <span aria-hidden="true" className="mx-1.5 text-slate-400">
                ·
              </span>
              <span>Skipped {result.prunedRoots.length} pruned nodes</span>
              <span aria-hidden="true" className="mx-1.5 text-slate-400">
                ·
              </span>
              <span>{result.matches.length} matched</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onLoadAssignmentPreset}
              className="whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              Load Part (d) 7 Words
            </button>
            <button
              type="button"
              onClick={onLoadPrefixPreset}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <Sparkles className="h-3.5 w-3.5 text-sky-700" aria-hidden="true" />
              Load &quot;pre-&quot; Demo Dictionary
            </button>
          </div>
        </div>

        <BstTreeDiagram
          root={root}
          matchedWords={matchedSet}
          visitedWords={visitedSet}
          prunedWords={prunedSet}
          testId="prefix-pruning-diagram"
        />

        {/* Pruning Rule Summary */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-700">
          <div className="font-semibold text-slate-900">
            Subtree Pruning Invariants
          </div>
          <p className="mt-1">
            Left subtree is explored only if{' '}
            <code className="font-mono text-slate-900">strcmp(node-&gt;word, prefix) &gt; 0</code>. Right subtree is explored only if{' '}
            <code className="font-mono text-slate-900">strncmp(node-&gt;word, prefix, len) &lt;= 0</code>. Any dashed subtree labeled <span className="font-mono">PRUNED</span> is mathematically guaranteed to contain zero matching words.
          </p>
        </div>
      </section>

      {/* Right Control & Results Deck */}
      <aside className="space-y-5 lg:col-span-5 xl:col-span-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">
            Prefix Filter Query
          </h3>
          <div className="mt-3">
            <label
              htmlFor="prefix-search-input"
              className="block text-xs font-medium text-slate-700"
            >
              Prefix string
            </label>
            <div className="mt-1 flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  id="prefix-search-input"
                  type="text"
                  value={prefixInput}
                  onChange={(e) => setPrefixInput(e.target.value)}
                  placeholder="e.g. pre"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                />
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-2 text-xs font-medium text-slate-700">
                <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                Live
              </span>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="text-xs text-slate-500">Quick tests:</span>
            {quickPrefixes.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => {
                  setPrefixInput(qp);
                  if (qp === 'pre') {
                    onLoadPrefixPreset();
                  }
                }}
                className={`whitespace-nowrap shrink-0 rounded-md border px-2.5 py-1 font-mono text-xs font-medium transition-colors ${
                  prefixInput.toLowerCase() === qp
                    ? 'border-sky-600 bg-sky-50 text-sky-900'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                &quot;{qp}&quot;
              </button>
            ))}
          </div>

          {/* Matched Results */}
          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="text-xs font-semibold text-slate-900">
              Matched Words (Alphabetical Order)
            </div>
            {result.matches.length === 0 ? (
              <p className="mt-2 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">
                No dictionary entries begin with &quot;{result.prefix}&quot;.
              </p>
            ) : (
              <ul
                data-testid="prefix-matches-list"
                className="mt-2 divide-y divide-slate-100 rounded-lg border border-slate-200"
              >
                {result.matches.map((entry) => (
                  <li key={entry.word} className="px-3 py-2 text-xs">
                    <div className="font-mono font-semibold text-emerald-800">
                      {entry.word}
                    </div>
                    <div className="mt-0.5 text-slate-600">{entry.meaning}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Pruning Decisions Log */}
          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="text-xs font-semibold text-slate-900">
              Traversal &amp; Pruning Log
            </div>
            <ul className="mt-2 max-h-[220px] space-y-1.5 overflow-y-auto text-[11px]">
              {result.visitRecords.map((rec) => (
                <li
                  key={rec.word}
                  className="rounded-md border border-slate-100 bg-slate-50/70 px-2.5 py-2 text-slate-700"
                >
                  <div className="font-mono font-semibold text-slate-900">
                    Visited {rec.word}{' '}
                    {rec.matched ? '· MATCH' : '· transit'}
                  </div>
                  {rec.leftReason && (
                    <div className="mt-0.5 text-amber-800">{rec.leftReason}</div>
                  )}
                  {rec.rightReason && (
                    <div className="mt-0.5 text-amber-800">{rec.rightReason}</div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
    </div>
  );
}
