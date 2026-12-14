import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Plus } from 'lucide-react';
import {
  WordNode,
  isValidWord,
  normalizeWordInput,
  traceWordSearch,
  validateWordInput,
} from '../bst/lexiconBst';

interface WordProcessorPanelProps {
  root: WordNode | null;
  onInsertWord: (word: string, meaning: string) => void;
}

interface Token {
  raw: string;
  isWord: boolean;
  cleanWord: string;
  valid: boolean;
}

const DEFAULT_DOCUMENT =
  'mango, apple, orange, banana, peach, cherry, zebra, grape, plum, apricot';

export function WordProcessorPanel({
  root,
  onInsertWord,
}: WordProcessorPanelProps) {
  const [documentText, setDocumentText] = useState(DEFAULT_DOCUMENT);
  const [selectedUnknown, setSelectedUnknown] = useState<string | null>(null);
  const [selectedValidInfo, setSelectedValidInfo] = useState<{
    word: string;
    meaning: string;
    path: string[];
  } | null>(null);
  const [quickMeaning, setQuickMeaning] = useState('');
  const [meaningError, setMeaningError] = useState<string | null>(null);

  const tokens = useMemo<Token[]>(() => {
    const parts = documentText.split(/([a-zA-Z]+)/);
    return parts
      .filter((p) => p.length > 0)
      .map((part) => {
        const isWord = /^[a-zA-Z]+$/.test(part);
        const cleanWord = isWord ? normalizeWordInput(part) : '';
        const valid = isWord ? isValidWord(root, cleanWord) : true;
        return { raw: part, isWord, cleanWord, valid };
      });
  }, [documentText, root]);

  const wordTokens = tokens.filter((t) => t.isWord);
  const validCount = wordTokens.filter((t) => t.valid).length;
  const unknownWordsUnique = Array.from(
    new Set(wordTokens.filter((t) => !t.valid).map((t) => t.cleanWord))
  );

  const handleSelectToken = (tok: Token) => {
    if (!tok.isWord) return;
    if (tok.valid) {
      const trace = traceWordSearch(root, tok.cleanWord);
      setSelectedUnknown(null);
      setSelectedValidInfo({
        word: tok.cleanWord,
        meaning: trace.meaning ?? '',
        path: trace.visitedWords,
      });
    } else {
      setSelectedValidInfo(null);
      setSelectedUnknown(tok.cleanWord);
      setQuickMeaning('');
      setMeaningError(null);
    }
  };

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUnknown) return;
    const err = validateWordInput(selectedUnknown);
    if (err) {
      setMeaningError(err);
      return;
    }
    if (!quickMeaning.trim()) {
      setMeaningError('Enter a definition before saving this word to the dictionary.');
      return;
    }
    onInsertWord(selectedUnknown, quickMeaning.trim());
    setSelectedUnknown(null);
    setQuickMeaning('');
    setMeaningError(null);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Document Editor & Live Highlight View */}
      <section className="space-y-5 lg:col-span-7 xl:col-span-8">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold text-slate-900">
                Word-Processor Live Spellchecker
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                Every typed token is checked against the BST via{' '}
                <code className="font-mono text-slate-800">isValidWord()</code>.
              </p>
            </div>
            <div className="text-xs text-slate-600 tabular-nums">
              <span>{wordTokens.length} words</span>
              <span aria-hidden="true" className="mx-1.5 text-slate-400">
                ·
              </span>
              <span className="font-medium text-emerald-700">{validCount} valid</span>
              <span aria-hidden="true" className="mx-1.5 text-slate-400">
                ·
              </span>
              <span className="font-medium text-red-700">
                {wordTokens.length - validCount} unknown
              </span>
            </div>
          </div>

          <div className="mt-4">
            <label
              htmlFor="word-processor-textarea"
              className="block text-xs font-medium text-slate-700"
            >
              Document Draft
            </label>
            <textarea
              id="word-processor-textarea"
              rows={4}
              value={documentText}
              onChange={(e) => setDocumentText(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-slate-50/40 p-3.5 text-sm leading-relaxed text-slate-900 focus:border-sky-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-sky-600/20"
            />
          </div>

          <div className="mt-5 border-t border-slate-100 pt-4">
            <div className="text-xs font-medium text-slate-700">
              Interactive Spellcheck Markup (click any word to inspect or add)
            </div>
            <div
              data-testid="spellcheck-preview"
              className="mt-2 rounded-lg border border-slate-200 bg-slate-50/60 p-4 text-base leading-8 text-slate-900"
            >
              {tokens.map((tok, index) => {
                if (!tok.isWord) {
                  return <span key={index}>{tok.raw}</span>;
                }
                if (tok.valid) {
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleSelectToken(tok)}
                      className="inline rounded px-0.5 text-slate-900 underline decoration-emerald-500/40 decoration-2 underline-offset-4 transition-colors hover:bg-emerald-50"
                      aria-label={`Inspect valid word "${tok.cleanWord}"`}
                    >
                      {tok.raw}
                    </button>
                  );
                }
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => handleSelectToken(tok)}
                    className="inline rounded bg-red-50/80 px-1 font-medium text-red-800 underline decoration-red-500 decoration-wavy underline-offset-4 transition-colors hover:bg-red-100"
                    aria-label={`Add unknown word "${tok.cleanWord}"`}
                  >
                    {tok.raw}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Inspector / Quick-Add Drawer */}
      <aside className="space-y-5 lg:col-span-5 xl:col-span-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h3 className="text-base font-semibold text-slate-900">
            Word Inspector &amp; Quick Insert
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Click any highlighted word in the draft or queue to inspect its BST path or insert a missing <code className="font-mono">WordNode</code>.
          </p>

          {selectedUnknown && (
            <form
              onSubmit={handleQuickAdd}
              className="mt-4 space-y-3 rounded-lg border border-sky-200 bg-sky-50/50 p-3.5"
            >
              <div className="text-xs font-semibold text-slate-900">
                Add <span className="font-mono text-sky-800">&quot;{selectedUnknown}&quot;</span> via{' '}
                <code className="font-mono">insertWord()</code>
              </div>
              <div>
                <label
                  htmlFor="quick-add-meaning"
                  className="block text-xs font-medium text-slate-700"
                >
                  Meaning
                </label>
                <input
                  id="quick-add-meaning"
                  type="text"
                  value={quickMeaning}
                  onChange={(e) => setQuickMeaning(e.target.value)}
                  placeholder={`Define "${selectedUnknown}"`}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-600/20"
                />
              </div>

              {meaningError && (
                <p role="alert" className="text-xs text-red-700">
                  {meaningError}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-sky-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-800"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Save to BST Dictionary
              </button>
            </form>
          )}

          {selectedValidInfo && (
            <div className="mt-4 space-y-1.5 rounded-lg border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs">
              <div className="flex items-center gap-2 font-semibold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <span>Valid Entry: &quot;{selectedValidInfo.word}&quot;</span>
              </div>
              <p className="text-slate-700">{selectedValidInfo.meaning}</p>
              <p className="font-mono text-[11px] text-slate-600">
                Lookup path: {selectedValidInfo.path.join(' → ')}
              </p>
            </div>
          )}

          <div className="mt-4 border-t border-slate-100 pt-4">
            <div className="text-xs font-semibold text-slate-900">
              Unknown Words Queue ({unknownWordsUnique.length})
            </div>

            {unknownWordsUnique.length === 0 ? (
              <div className="mt-2 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />
                <span>All words in the draft exist in the BST dictionary.</span>
              </div>
            ) : (
              <ul className="mt-2 max-h-[260px] divide-y divide-slate-100 overflow-y-auto rounded-lg border border-slate-200">
                {unknownWordsUnique.map((word) => (
                  <li
                    key={word}
                    className="flex items-center justify-between gap-3 px-3 py-2.5"
                  >
                    <span className="flex items-center gap-2 font-mono text-sm text-red-800">
                      <AlertCircle className="h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
                      {word}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedValidInfo(null);
                        setSelectedUnknown(word);
                        setQuickMeaning('');
                        setMeaningError(null);
                      }}
                      className="whitespace-nowrap shrink-0 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800 hover:border-sky-300 hover:bg-sky-50"
                    >
                      Add &quot;{word}&quot;
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
