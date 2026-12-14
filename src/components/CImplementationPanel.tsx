import React, { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';
import { C_CODE_SECTIONS, FULL_C_PROGRAM } from '../bst/cSourceCode';

export function CImplementationPanel() {
  const [selectedSection, setSelectedSection] = useState<string>('all');
  const [copied, setCopied] = useState(false);

  const displayedSections =
    selectedSection === 'all'
      ? C_CODE_SECTIONS
      : C_CODE_SECTIONS.filter((s) => s.id === selectedSection);

  const handleCopyAll = async () => {
    try {
      await navigator.clipboard.writeText(FULL_C_PROGRAM);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleDownloadC = () => {
    const blob = new Blob([FULL_C_PROGRAM], { type: 'text/x-csrc;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'lexicon_bst.c';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Original C11 Implementation (lexicon_bst.c)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Authored from scratch with safe bounded string copying, linear preorder reconstruction, and pruned prefix scanning.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyAll}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
            ) : (
              <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {copied ? 'Copied Full C Program' : 'Copy Full C Code'}
          </button>
          <button
            type="button"
            onClick={handleDownloadC}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download lexicon_bst.c
          </button>
        </div>
      </div>

      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-100 p-1 w-fit">
        {[
          { id: 'all', label: 'Complete Program' },
          ...C_CODE_SECTIONS.map((s) => ({ id: s.id, label: s.label })),
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setSelectedSection(tab.id)}
            className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              selectedSection === tab.id
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Code Sections */}
      <div className="space-y-6">
        {displayedSections.map((sec) => (
          <article
            key={sec.id}
            className="overflow-hidden rounded-xl border border-slate-200 bg-white"
          >
            <div className="border-b border-slate-200 px-5 py-4">
              <div className="text-xs font-medium text-sky-700">
                {sec.label}
              </div>
              <h3 className="mt-0.5 text-base font-semibold text-slate-900">
                {sec.title}
              </h3>
              <p className="mt-1 text-sm text-slate-600">{sec.summary}</p>
            </div>
            <pre className="overflow-x-auto bg-slate-950 p-5 font-mono text-xs leading-relaxed text-slate-100">
              <code>{sec.snippet}</code>
            </pre>
          </article>
        ))}
      </div>

      {/* Written Solution Summary for Parts (b) and (d) */}
      <section className="grid grid-cols-1 gap-5 rounded-xl border border-slate-200 bg-white p-6 md:grid-cols-2">
        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Part (b) Inorder Ambiguity Explanation
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            Inorder traversal visits every BST in sorted ascending order, discarding which word served as the root and where left/right subtrees branched. Consequently, any of the Catalan number{' '}
            <span className="font-mono">Cₙ</span> structurally distinct trees over the same words yields an identical inorder array. Recording nodes in preorder preserves each subtree root ahead of its children, allowing exact{' '}
            <span className="font-mono">O(n)</span> reconstruction via lexicographical bounds.
          </p>
        </div>

        <div>
          <h3 className="text-base font-semibold text-slate-900">
            Part (d) Search Traces Summary
          </h3>
          <dl className="mt-2 space-y-2 text-sm text-slate-700">
            <div>
              <dt className="font-medium text-slate-900">
                Searching for &quot;cherry&quot; (Found):
              </dt>
              <dd className="mt-0.5 font-mono text-xs text-emerald-800">
                mango → apple → banana → cherry (4 comparisons; exact match at cherry)
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-900">
                Searching for &quot;grape&quot; (Not Found):
              </dt>
              <dd className="mt-0.5 font-mono text-xs text-red-800">
                mango → apple → banana → cherry → NULL (4 comparisons; cherry-&gt;right is NULL)
              </dd>
            </div>
          </dl>
        </div>
      </section>
    </div>
  );
}
