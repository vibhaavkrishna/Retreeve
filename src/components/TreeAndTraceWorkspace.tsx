import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Play,
  Plus,
  RotateCcw,
  Search,
  XCircle,
} from 'lucide-react';
import {
  SearchTraceResult,
  WordNode,
  countNodes,
  getTreeHeight,
  traceWordSearch,
  validateWordInput,
} from '../bst/lexiconBst';
import { BstTreeDiagram } from './BstTreeDiagram';

interface TreeAndTraceWorkspaceProps {
  root: WordNode | null;
  onInsertWord: (word: string, meaning: string) => void;
  onLoadAssignmentPreset: () => void;
  onLoadPrefixPreset: () => void;
  onClearTree: () => void;
}

export function TreeAndTraceWorkspace({
  root,
  onInsertWord,
  onLoadAssignmentPreset,
  onLoadPrefixPreset,
  onClearTree,
}: TreeAndTraceWorkspaceProps) {
  const [newWord, setNewWord] = useState('');
  const [newMeaning, setNewMeaning] = useState('');
  const [insertError, setInsertError] = useState<string | null>(null);
  const [insertFeedback, setInsertFeedback] = useState<string | null>(null);

  const [searchInput, setSearchInput] = useState('cherry');
  const [activeTrace, setActiveTrace] = useState<SearchTraceResult | null>(() =>
    traceWordSearch(root, 'cherry')
  );
  const [stepCursor, setStepCursor] = useState<number>(() => {
    const initial = traceWordSearch(root, 'cherry');
    return initial.steps.length;
  });
  const [isPlaying, setIsPlaying] = useState(false);
  const [selectedNode, setSelectedNode] = useState<WordNode | null>(root);

  // Keep selectedNode and trace synchronized when tree changes
  useEffect(() => {
    if (!root) {
      setSelectedNode(null);
      setActiveTrace(null);
      setStepCursor(0);
      setIsPlaying(false);
      return;
    }
    if (activeTrace) {
      const updated = traceWordSearch(root, activeTrace.target);
      setActiveTrace(updated);
      setStepCursor(updated.steps.length);
    }
    if (!selectedNode) {
      setSelectedNode(root);
    }
  }, [root]);

  useEffect(() => {
    if (!isPlaying || !activeTrace) return;
    if (stepCursor >= activeTrace.steps.length) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => {
      setStepCursor((c) => Math.min(activeTrace.steps.length, c + 1));
    }, 600);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepCursor, activeTrace]);

  const handleInsertSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateWordInput(newWord);
    if (err) {
      setInsertError(err);
      setInsertFeedback(null);
      return;
    }
    if (!newMeaning.trim()) {
      setInsertError('Provide a short dictionary meaning for this WordNode.');
      setInsertFeedback(null);
      return;
    }

    const cleanWord = newWord.trim().toLowerCase();
    onInsertWord(cleanWord, newMeaning.trim());
    setInsertError(null);
    setInsertFeedback(`Inserted "${cleanWord}" into the BST.`);
    setNewWord('');
    setNewMeaning('');
  };

  const runSearchTrace = (wordToTrace: string, animate = false) => {
    const clean = wordToTrace.trim().toLowerCase();
    if (!clean) return;
    setSearchInput(clean);
    const trace = traceWordSearch(root, clean);
    setActiveTrace(trace);
    if (animate && trace.steps.length > 0) {
      setStepCursor(1);
      setIsPlaying(true);
    } else {
      setStepCursor(trace.steps.length);
      setIsPlaying(false);
    }
  };

  const totalNodes = countNodes(root);
  const height = getTreeHeight(root);

  const visibleSteps = activeTrace ? activeTrace.steps.slice(0, stepCursor) : [];
  const visiblePath = visibleSteps.map((s) => s.nodeWord);
  const lastVisibleStep =
    visibleSteps.length > 0 ? visibleSteps[visibleSteps.length - 1] : null;
  const traceCompleted =
    activeTrace !== null && stepCursor >= activeTrace.steps.length;

  const foundNodeWord =
    traceCompleted && activeTrace?.found ? activeTrace.target : null;
  const notFoundStopWord =
    traceCompleted && activeTrace && !activeTrace.found && lastVisibleStep
      ? lastVisibleStep.nodeWord
      : null;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Left Interactive Stage (65%) */}
      <section className="space-y-4 lg:col-span-7 xl:col-span-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Live Binary Search Tree Stage
            </h2>
            <p className="text-sm text-slate-600 tabular-nums">
              <span>{totalNodes} nodes</span>
              <span aria-hidden="true" className="mx-1.5 text-slate-400">
                ·
              </span>
              <span>Height {height}</span>
              <span aria-hidden="true" className="mx-1.5 text-slate-400">
                ·
              </span>
              <span>Root: {root ? root.word : 'NULL'}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onLoadAssignmentPreset}
              className="whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
            >
              Load Part (d) 7 Words
            </button>
            <button
              type="button"
              onClick={onLoadPrefixPreset}
              className="whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50"
            >
              Load Prefix Demo Set
            </button>
            <button
              type="button"
              onClick={onClearTree}
              className="whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:border-red-200 hover:text-red-700"
            >
              Clear Tree
            </button>
          </div>
        </div>

        <BstTreeDiagram
          root={root}
          highlightedPath={visiblePath}
          activeNodeWord={lastVisibleStep?.nodeWord ?? null}
          foundNodeWord={foundNodeWord}
          notFoundStopWord={notFoundStopWord}
          selectedWord={selectedNode?.word ?? null}
          onSelectNode={(node) => {
            setSelectedNode(node);
            runSearchTrace(node.word, false);
          }}
        />

        {/* WordNode Struct Memory Inspector */}
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-100 pb-2.5">
            <h3 className="text-sm font-semibold text-slate-900">
              Selected struct WordNode Inspector
            </h3>
            <span className="font-mono text-xs text-slate-500">
              Click any tree node above to inspect pointers
            </span>
          </div>

          {selectedNode ? (
            <dl className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <dt className="font-mono text-xs text-slate-500">char word[64]</dt>
                <dd className="mt-0.5 font-mono font-semibold text-slate-900">
                  "{selectedNode.word}"
                </dd>
              </div>
              <div className="sm:col-span-2 lg:col-span-1">
                <dt className="font-mono text-xs text-slate-500">char meaning[256]</dt>
                <dd className="mt-0.5 text-slate-700">{selectedNode.meaning}</dd>
              </div>
              <div>
                <dt className="font-mono text-xs text-slate-500">WordNode *left</dt>
                <dd className="mt-0.5 font-mono text-slate-800">
                  {selectedNode.left ? `"${selectedNode.left.word}"` : 'NULL'}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-xs text-slate-500">WordNode *right</dt>
                <dd className="mt-0.5 font-mono text-slate-800">
                  {selectedNode.right ? `"${selectedNode.right.word}"` : 'NULL'}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="mt-3 text-sm text-slate-500">
              No node selected. Insert words or load a preset to inspect struct fields.
            </p>
          )}
        </div>
      </section>

      {/* Right Control & Trace Deck (35%) */}
      <aside className="space-y-5 lg:col-span-5 xl:col-span-4">
        {/* Part (d) Search Trace Controller */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">
            Search Validation &amp; Path Trace
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Runs <code className="font-mono text-slate-800">isValidWord()</code> using{' '}
            <code className="font-mono text-slate-800">strcmp()</code> and records every visited node.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runSearchTrace(searchInput, true);
            }}
            className="mt-3 flex gap-2"
          >
            <div className="flex-1">
              <label htmlFor="trace-word-input" className="sr-only">
                Word to search in BST
              </label>
              <input
                id="trace-word-input"
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search word (e.g. cherry)"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-sky-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sky-800"
            >
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              Trace Search
            </button>
          </form>

          {/* Part (d) Quick Trace Presets */}
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Part (d) targets:</span>
            <button
              type="button"
              onClick={() => runSearchTrace('cherry', false)}
              className="whitespace-nowrap shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-medium text-slate-800 transition-colors hover:border-sky-300 hover:bg-sky-50"
            >
              Trace &quot;cherry&quot;
            </button>
            <button
              type="button"
              onClick={() => runSearchTrace('grape', false)}
              className="whitespace-nowrap shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-medium text-slate-800 transition-colors hover:border-sky-300 hover:bg-sky-50"
            >
              Trace &quot;grape&quot;
            </button>
          </div>

          {/* Step Playback Controls */}
          {activeTrace && (
            <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-700 tabular-nums">
                  Step {stepCursor} of {activeTrace.steps.length}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Step backward"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepCursor((c) => Math.max(0, c - 1));
                    }}
                    disabled={stepCursor === 0}
                    className="rounded-md border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Play search animation"
                    onClick={() => {
                      if (stepCursor >= activeTrace.steps.length) {
                        setStepCursor(1);
                      }
                      setIsPlaying((p) => !p);
                    }}
                    disabled={activeTrace.steps.length === 0}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    {isPlaying ? 'Pause' : 'Animate'}
                  </button>
                  <button
                    type="button"
                    aria-label="Step forward"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepCursor((c) => Math.min(activeTrace.steps.length, c + 1));
                    }}
                    disabled={stepCursor >= activeTrace.steps.length}
                    className="rounded-md border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    aria-label="Reset trace step"
                    onClick={() => {
                      setIsPlaying(false);
                      setStepCursor(0);
                    }}
                    className="rounded-md border border-slate-200 p-1.5 text-slate-700 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Visited Node Sequence */}
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-xs font-medium text-slate-500">
                  Visited Sequence
                </div>
                <div
                  data-testid="visited-sequence"
                  className="mt-1 font-mono text-xs leading-relaxed text-slate-900"
                >
                  {visiblePath.length > 0 ? (
                    <>
                      {visiblePath.join(' → ')}
                      {traceCompleted && !activeTrace.found ? ' → NULL' : ''}
                    </>
                  ) : (
                    'Step forward to begin traversal'
                  )}
                </div>
              </div>

              {/* Outcome Status Banner (Icon + Label + Color) */}
              {traceCompleted && (
                <div
                  data-testid="trace-outcome"
                  className={`flex items-start gap-2.5 rounded-lg border p-3 text-xs ${
                    activeTrace.found
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-red-200 bg-red-50 text-red-900'
                  }`}
                >
                  {activeTrace.found ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-700" aria-hidden="true" />
                  )}
                  <div>
                    <div className="font-semibold">
                      {activeTrace.found
                        ? `Valid Word: "${activeTrace.target}" Found`
                        : `Invalid Word: "${activeTrace.target}" Not Found`}
                    </div>
                    <p className="mt-0.5 leading-relaxed opacity-90">
                      {activeTrace.found
                        ? activeTrace.meaning
                        : `Visited ${activeTrace.visitedWords.length} node(s) and reached a NULL child pointer.`}
                    </p>
                  </div>
                </div>
              )}

              {/* Step-by-step strcmp log */}
              <ol className="space-y-1.5 text-xs">
                {visibleSteps.map((step, idx) => (
                  <li
                    key={`${step.nodeWord}-${idx}`}
                    className="rounded-md border border-slate-100 bg-slate-50/60 px-2.5 py-2 font-mono text-[11px] text-slate-700"
                  >
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {idx + 1}.
                    </span>{' '}
                    {step.detail}
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>

        {/* Part (a) Insert Word Form */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">
            Insert Word into BST
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Calls <code className="font-mono text-slate-800">insertWord()</code> to attach a new{' '}
            <code className="font-mono text-slate-800">WordNode</code> or update an existing meaning.
          </p>

          <form onSubmit={handleInsertSubmit} className="mt-3 space-y-3">
            <div>
              <label
                htmlFor="insert-word-input"
                className="block text-xs font-medium text-slate-700"
              >
                Word
              </label>
              <input
                id="insert-word-input"
                type="text"
                value={newWord}
                onChange={(e) => setNewWord(e.target.value)}
                placeholder="e.g. plum"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
              />
            </div>

            <div>
              <label
                htmlFor="insert-meaning-input"
                className="block text-xs font-medium text-slate-700"
              >
                Meaning
              </label>
              <input
                id="insert-meaning-input"
                type="text"
                value={newMeaning}
                onChange={(e) => setNewMeaning(e.target.value)}
                placeholder="e.g. Smooth-skinned purple stone fruit."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
              />
            </div>

            {insertError && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
              >
                <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{insertError}</span>
              </div>
            )}

            {insertFeedback && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{insertFeedback}</span>
              </div>
            )}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Insert WordNode
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}
