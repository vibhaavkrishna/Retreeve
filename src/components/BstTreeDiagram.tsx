import React, { useMemo } from 'react';
import { WordNode } from '../bst/lexiconBst';

export interface PositionedNode {
  node: WordNode;
  x: number;
  y: number;
  depth: number;
  parentX: number | null;
  parentY: number | null;
  branchSide: 'root' | 'left' | 'right';
  parentWord: string | null;
}

interface BstTreeDiagramProps {
  root: WordNode | null;
  highlightedPath?: string[];
  activeNodeWord?: string | null;
  foundNodeWord?: string | null;
  notFoundStopWord?: string | null;
  matchedWords?: Set<string>;
  prunedWords?: Set<string>;
  visitedWords?: Set<string>;
  selectedWord?: string | null;
  onSelectNode?: (node: WordNode) => void;
  compact?: boolean;
  emptyMessage?: string;
  testId?: string;
  ariaLabel?: string;
}

export function BstTreeDiagram({
  root,
  highlightedPath = [],
  activeNodeWord = null,
  foundNodeWord = null,
  notFoundStopWord = null,
  matchedWords,
  prunedWords,
  visitedWords,
  selectedWord = null,
  onSelectNode,
  compact = false,
  emptyMessage = 'Dictionary tree is empty. Insert a word or load a preset to begin.',
  testId = 'bst-svg-diagram',
  ariaLabel = 'Binary Search Tree diagram',
}: BstTreeDiagramProps) {
  const layout = useMemo(() => {
    if (!root) {
      return { nodes: [] as PositionedNode[], width: 640, height: compact ? 220 : 340 };
    }

    const xStep = compact ? 54 : 88;
    const yStep = compact ? 58 : 84;
    const padX = compact ? 46 : 74;
    const padY = compact ? 38 : 54;

    let inorderIndex = 0;
    let maxDepth = 0;
    const raw: {
      node: WordNode;
      ix: number;
      depth: number;
      parentIx: number | null;
      parentDepth: number | null;
      branchSide: 'root' | 'left' | 'right';
      parentWord: string | null;
    }[] = [];

    function assignCoords(
      curr: WordNode | null,
      depth: number,
      parentRef: { ix: number; depth: number; word: string } | null,
      branchSide: 'root' | 'left' | 'right'
    ): { ix: number; depth: number; word: string } | null {
      if (!curr) return null;
      if (depth > maxDepth) maxDepth = depth;

      // Placeholder index resolved during inorder
      const entry = {
        node: curr,
        ix: 0,
        depth,
        parentIx: parentRef ? parentRef.ix : null,
        parentDepth: parentRef ? parentRef.depth : null,
        branchSide,
        parentWord: parentRef ? parentRef.word : null,
      };

      const leftInfo = assignCoords(curr.left, depth + 1, null, 'left');
      const myIx = inorderIndex++;
      entry.ix = myIx;
      raw.push(entry);

      const selfInfo = { ix: myIx, depth, word: curr.word };
      if (leftInfo) {
        const leftEntry = raw.find((r) => r.node === curr.left);
        if (leftEntry) {
          leftEntry.parentIx = myIx;
          leftEntry.parentDepth = depth;
          leftEntry.parentWord = curr.word;
        }
      }

      const rightInfo = assignCoords(curr.right, depth + 1, selfInfo, 'right');
      if (rightInfo) {
        const rightEntry = raw.find((r) => r.node === curr.right);
        if (rightEntry) {
          rightEntry.parentIx = myIx;
          rightEntry.parentDepth = depth;
          rightEntry.parentWord = curr.word;
        }
      }

      return selfInfo;
    }

    assignCoords(root, 0, null, 'root');

    const totalCount = raw.length;
    const width = Math.max(compact ? 360 : 680, padX * 2 + Math.max(0, totalCount - 1) * xStep);
    const height = Math.max(compact ? 220 : 360, padY * 2 + maxDepth * yStep + (compact ? 24 : 36));

    const nodes: PositionedNode[] = raw.map((item) => ({
      node: item.node,
      x: padX + item.ix * xStep,
      y: padY + item.depth * yStep,
      depth: item.depth,
      parentX: item.parentIx !== null ? padX + item.parentIx * xStep : null,
      parentY: item.parentDepth !== null ? padY + item.parentDepth * yStep : null,
      branchSide: item.branchSide,
      parentWord: item.parentWord,
    }));

    return { nodes, width, height };
  }, [root, compact]);

  const pathSet = useMemo(() => new Set(highlightedPath), [highlightedPath]);

  const isEdgeHighlighted = (item: PositionedNode) => {
    if (!item.parentWord) return false;
    const parentIdx = highlightedPath.indexOf(item.parentWord);
    const childIdx = highlightedPath.indexOf(item.node.word);
    return parentIdx !== -1 && childIdx === parentIdx + 1;
  };

  if (!root) {
    return (
      <div
        data-testid={testId}
        className="flex min-h-[240px] items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center"
      >
        <p className="max-w-sm text-sm text-slate-600">{emptyMessage}</p>
      </div>
    );
  }

  const rx = compact ? 30 : 42;
  const ry = compact ? 15 : 19;

  return (
    <div className="w-full overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <svg
        data-testid={testId}
        role="img"
        aria-label={ariaLabel}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        className="mx-auto block h-auto w-full min-w-[340px]"
        style={{ maxHeight: compact ? '270px' : '430px' }}
      >
        <defs>
          <pattern
            id={`grid-${testId}`}
            width="28"
            height="28"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 28 0 L 0 0 0 28"
              fill="none"
              stroke="#F1F5F9"
              strokeWidth="1"
            />
          </pattern>
        </defs>
        <rect width={layout.width} height={layout.height} fill={`url(#grid-${testId})`} />

        {/* Edges */}
        {layout.nodes.map((item) => {
          if (item.parentX === null || item.parentY === null) return null;
          const highlighted = isEdgeHighlighted(item);
          const isPruned = prunedWords?.has(item.node.word) ?? false;
          const midX = (item.parentX + item.x) / 2;
          const midY = (item.parentY + item.y) / 2;

          return (
            <g key={`edge-${item.node.word}`}>
              <line
                x1={item.parentX}
                y1={item.parentY + ry}
                x2={item.x}
                y2={item.y - ry}
                stroke={
                  highlighted
                    ? '#0284C7'
                    : isPruned
                      ? '#CBD5E1'
                      : '#94A3B8'
                }
                strokeWidth={highlighted ? 2.6 : 1.5}
                strokeDasharray={isPruned ? '4 4' : undefined}
              />
              {!compact && (
                <text
                  x={midX + (item.branchSide === 'left' ? -10 : 10)}
                  y={midY - 2}
                  textAnchor="middle"
                  className="fill-slate-400 font-mono text-[10px]"
                >
                  {item.branchSide === 'left' ? 'L' : 'R'}
                </text>
              )}
            </g>
          );
        })}

        {/* Nodes */}
        {layout.nodes.map((item) => {
          const word = item.node.word;
          const isFound = foundNodeWord === word;
          const isNotFoundStop = notFoundStopWord === word;
          const isActive = activeNodeWord === word;
          const isOnPath = pathSet.has(word);
          const isMatch = matchedWords?.has(word) ?? false;
          const isPruned = prunedWords?.has(word) ?? false;
          const isVisitedPrefix = visitedWords?.has(word) ?? false;
          const isSelected = selectedWord === word;

          let fill = '#FFFFFF';
          let stroke = '#CBD5E1';
          let textFill = '#0F172A';
          let strokeWidth = 1.5;

          if (isPruned) {
            fill = '#F8FAFC';
            stroke = '#E2E8F0';
            textFill = '#94A3B8';
          } else if (isFound || isMatch) {
            fill = '#ECFDF5';
            stroke = '#059669';
            textFill = '#065F46';
            strokeWidth = 2.2;
          } else if (isNotFoundStop) {
            fill = '#FEF2F2';
            stroke = '#DC2626';
            textFill = '#991B1B';
            strokeWidth = 2.2;
          } else if (isActive || isSelected) {
            fill = '#E0F2FE';
            stroke = '#0284C7';
            textFill = '#0C4A6E';
            strokeWidth = 2.4;
          } else if (isOnPath || isVisitedPrefix) {
            fill = '#F0F9FF';
            stroke = '#38BDF8';
            textFill = '#0369A1';
            strokeWidth = 2;
          }

          const clickable = Boolean(onSelectNode);

          return (
            <g
              key={word}
              transform={`translate(${item.x}, ${item.y})`}
              onClick={clickable ? () => onSelectNode?.(item.node) : undefined}
              style={{ cursor: clickable ? 'pointer' : 'default' }}
            >
              <rect
                x={-rx}
                y={-ry}
                width={rx * 2}
                height={ry * 2}
                rx={compact ? 8 : 10}
                fill={fill}
                stroke={stroke}
                strokeWidth={strokeWidth}
                strokeDasharray={isPruned ? '3 3' : undefined}
              />
              <text
                x={0}
                y={compact ? 4 : 4.5}
                textAnchor="middle"
                fill={textFill}
                className="font-mono font-medium"
                style={{ fontSize: compact ? '11px' : '12.5px' }}
              >
                {word.length > 9 && compact ? `${word.slice(0, 8)}…` : word}
              </text>
              {!compact && (isFound || isMatch) && (
                <text
                  x={0}
                  y={ry + 14}
                  textAnchor="middle"
                  fill="#059669"
                  className="font-mono text-[10px] font-semibold"
                >
                  {isFound ? 'FOUND' : 'MATCH'}
                </text>
              )}
              {!compact && isNotFoundStop && (
                <text
                  x={0}
                  y={ry + 14}
                  textAnchor="middle"
                  fill="#DC2626"
                  className="font-mono text-[10px] font-semibold"
                >
                  NULL STOP
                </text>
              )}
              {!compact && isPruned && (
                <text
                  x={0}
                  y={ry + 14}
                  textAnchor="middle"
                  fill="#94A3B8"
                  className="font-mono text-[9px]"
                >
                  PRUNED
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
