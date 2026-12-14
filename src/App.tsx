import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import {
  ASSIGNMENT_SEED_WORDS,
  PREFIX_DEMO_SEED_WORDS,
  WordNode,
  buildTreeFromList,
  countNodes,
  getTreeHeight,
  insertWord,
  rebuildDictionary,
  saveDictionary,
} from './bst/lexiconBst';
import { FULL_C_PROGRAM } from './bst/cSourceCode';
import { TreeAndTraceWorkspace } from './components/TreeAndTraceWorkspace';
import { WordProcessorPanel } from './components/WordProcessorPanel';
import { SaveRebuildAndProofPanel } from './components/SaveRebuildAndProofPanel';
import { PrefixPruningPanel } from './components/PrefixPruningPanel';
import { CImplementationPanel } from './components/CImplementationPanel';

type LabView = 'tree' | 'editor' | 'rebuild' | 'prefix' | 'source';

const STORAGE_KEY = 'lexicontree_preorder_v1';

const NAV_ITEMS: { id: LabView; label: string }[] = [
  { id: 'tree', label: 'Tree & Trace' },
  { id: 'editor', label: 'Word Processor' },
  { id: 'rebuild', label: 'Save & Rebuild' },
  { id: 'prefix', label: 'Prefix Pruning' },
  { id: 'source', label: 'C Source Code' },
];

function loadInitialTree(): WordNode | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return rebuildDictionary(parsed);
      }
    }
  } catch {
    // Fall back to default assignment seed words
  }
  return buildTreeFromList(ASSIGNMENT_SEED_WORDS);
}

export default function App() {
  const [activeView, setActiveView] = useState<LabView>('tree');
  const [root, setRoot] = useState<WordNode | null>(() => loadInitialTree());

  useEffect(() => {
    try {
      const serialized = saveDictionary(root);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(serialized));
    } catch {
      // Ignore storage quota errors
    }
  }, [root]);

  const handleInsertWord = (word: string, meaning: string) => {
    setRoot((prev) => insertWord(prev, word, meaning).root);
  };

  const handleLoadAssignmentPreset = () => {
    setRoot(buildTreeFromList(ASSIGNMENT_SEED_WORDS));
  };

  const handleLoadPrefixPreset = () => {
    setRoot(buildTreeFromList(PREFIX_DEMO_SEED_WORDS));
  };

  const handleClearTree = () => {
    setRoot(null);
  };

  const handleDownloadC = () => {
    const blob = new Blob([FULL_C_PROGRAM], {
      type: 'text/x-csrc;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lexicon_bst.c';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const totalWords = countNodes(root);
  const treeHeight = getTreeHeight(root);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-8 px-4 py-3.5 sm:px-6">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveView('tree')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-700"
          >
            Retreeve
          </button>

          {/* Zone 2: 5 concise single-line navigation links */}
          <nav
            aria-label="Primary lab sections"
            className="hidden items-center gap-6 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`whitespace-nowrap shrink-0 border-b-2 py-1 text-sm font-medium transition-colors ${
                    isActive
                      ? 'border-sky-700 text-slate-900'
                      : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleDownloadC}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download .c
            </button>
          </div>
        </div>

        {/* Mobile navigation row */}
        <nav
          aria-label="Mobile lab sections"
          className="flex items-center gap-4 overflow-x-auto border-t border-slate-100 px-4 py-2 md:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveView(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap shrink-0 border-b-2 py-1 text-xs font-medium ${
                  isActive
                    ? 'border-sky-700 text-slate-900'
                    : 'border-transparent text-slate-600'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto max-w-[1320px] px-4 py-6 sm:px-6 sm:py-8">
        {/* Clean Editorial Intro Strip */}
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5">
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl [text-wrap:balance]">
              Alphabetical BST Dictionary &amp; Word-Processor Lab
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Interactive exploration of <code className="font-mono text-slate-800">WordNode</code> insertion,{' '}
              <code className="font-mono text-slate-800">strcmp()</code> validation, preorder serialization, subtree-pruned prefix matching, and search traces.
            </p>
          </div>

          <div className="text-xs text-slate-600 tabular-nums">
            <span>{totalWords} stored words</span>
            <span aria-hidden="true" className="mx-1.5 text-slate-400">
              ·
            </span>
            <span>Tree height {treeHeight}</span>
            <span aria-hidden="true" className="mx-1.5 text-slate-400">
              ·
            </span>
            <span>C11 standard implementation</span>
          </div>
        </div>

        {activeView === 'tree' && (
          <TreeAndTraceWorkspace
            root={root}
            onInsertWord={handleInsertWord}
            onLoadAssignmentPreset={handleLoadAssignmentPreset}
            onLoadPrefixPreset={handleLoadPrefixPreset}
            onClearTree={handleClearTree}
          />
        )}

        {activeView === 'editor' && (
          <WordProcessorPanel root={root} onInsertWord={handleInsertWord} />
        )}

        {activeView === 'rebuild' && (
          <SaveRebuildAndProofPanel
            root={root}
            onReplaceTree={(next) => setRoot(next)}
          />
        )}

        {activeView === 'prefix' && (
          <PrefixPruningPanel
            root={root}
            onLoadPrefixPreset={handleLoadPrefixPreset}
            onLoadAssignmentPreset={handleLoadAssignmentPreset}
          />
        )}

        {activeView === 'source' && <CImplementationPanel />}
      </main>
    </div>
  );
}
