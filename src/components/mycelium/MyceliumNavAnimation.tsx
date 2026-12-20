import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';
import { BEAT2_SEQUENCE, MYCELIUM_NODES, ROOT_NODE_ID, type CodeNode } from '../../data/myceliumData';
import './MyceliumVisuals.css';

export const MyceliumNavAnimation = () => {
  const cardRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(cardRef, { amount: 0.3 });

  const [stepIdx, setStepIdx] = useState(0);
  const [pressedKey, setPressedKey] = useState<'↓' | '→' | 'r' | null>(null);

  useEffect(() => {
    if (!isInView) return;

    const timer = window.setInterval(() => {
      setStepIdx((prev) => {
        const next = (prev + 1) % BEAT2_SEQUENCE.length;
        const key = BEAT2_SEQUENCE[next].keyPressed;
        setPressedKey(key);
        if (key) {
          window.setTimeout(() => setPressedKey(null), 520);
        }
        return next;
      });
    }, 2100);

    return () => window.clearInterval(timer);
  }, [isInView]);

  const frame = BEAT2_SEQUENCE[stepIdx];
  const sourceNode = MYCELIUM_NODES[frame.sourceNodeId];
  const targetNode = MYCELIUM_NODES[frame.previewNodeId];
  const highlightedCall = sourceNode.calls[frame.highlightedCallIndex];

  const graphEdges = useMemo(() => {
    const edges: {
      key: string;
      from: CodeNode;
      to: CodeNode;
      kind: 'call' | 'recursive' | 'reference' | 'type';
      line: number;
    }[] = [];

    for (const node of Object.values(MYCELIUM_NODES)) {
      for (const call of node.calls) {
        const target = MYCELIUM_NODES[call.targetId];
        if (!target) continue;
        edges.push({
          key: `${node.id}->${target.id}:${call.line}`,
          from: node,
          to: target,
          kind: call.kind,
          line: call.line,
        });
      }
    }
    return edges;
  }, []);

  const outgoingIds = useMemo(
    () => new Set(sourceNode.calls.map((c) => c.targetId)),
    [sourceNode]
  );

  return (
    <div ref={cardRef} className="myc-card">
      <div className="myc-topbar">
        <span className="myc-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="myc-title">mycelium · Call-Following Navigation</span>
        <span className="myc-pill-badge">AUTO DEMO</span>
      </div>

      <div className="myc-nav-split fixed-height">
        <div className="myc-nav-left">
          <div className="myc-panel-head">
            <span className="myc-panel-tag">ACTIVE FILE</span>
            <AnimatePresence mode="wait">
              <motion.code
                key={sourceNode.id}
                initial={{ opacity: 0, y: 3 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -3 }}
                transition={{ duration: 0.18 }}
                className="myc-panel-path"
              >
                {sourceNode.path}
              </motion.code>
            </AnimatePresence>
          </div>

          <div className="myc-call-list-label">calls, in order</div>

          <div className="myc-call-list">
            {sourceNode.calls.map((call, idx) => {
              const isSelected = idx === frame.highlightedCallIndex;
              return (
                <div
                  key={`${sourceNode.id}-${call.targetId}-${call.line}`}
                  className={`myc-call-item ${isSelected ? 'selected' : ''}`}
                >
                  <span className="myc-call-arrow">
                    {call.kind === 'recursive' ? '↻' : call.kind === 'reference' ? '⇢' : '→'}
                  </span>
                  <span className="myc-call-name">{call.label}</span>
                  <span className="myc-call-line">:{call.line}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="myc-nav-right graph-mode">
          <div className="myc-panel-head row-head">
            <span className="myc-panel-tag preview">LIVE CALL GRAPH</span>
            <code className="myc-graph-focus-label">
              {sourceNode.name} → {targetNode.name}
            </code>
          </div>

          <svg
            className="myc-nav-graph-svg"
            viewBox="0 0 500 360"
            role="img"
            aria-label="Live call graph synchronized with active call list"
          >
            {graphEdges.map((edge) => {
              const x1 = (edge.from.graphPos.x / 100) * 500;
              const y1 = (edge.from.graphPos.y / 100) * 360;
              const x2 = (edge.to.graphPos.x / 100) * 500;
              const y2 = (edge.to.graphPos.y / 100) * 360;

              const isTargetEdge =
                edge.from.id === sourceNode.id &&
                highlightedCall?.targetId === edge.to.id &&
                highlightedCall?.line === edge.line;
              const isSourceOutgoing = edge.from.id === sourceNode.id;

              if (edge.kind === 'recursive') {
                return (
                  <path
                    key={edge.key}
                    d={`M ${x1 - 24} ${y1 + 6} C ${x1 - 58} ${y1 - 16}, ${x1 - 58} ${y1 + 32}, ${x1 - 22} ${y1 + 14}`}
                    className={`b2-edge recursive ${
                      isTargetEdge ? 'focus' : isSourceOutgoing ? 'out' : 'dim'
                    }`}
                  />
                );
              }

              const midY = (y1 + y2) / 2;
              return (
                <path
                  key={edge.key}
                  d={`M ${x1} ${y1 + 14} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2 - 14}`}
                  className={`b2-edge ${edge.kind} ${
                    isTargetEdge ? 'focus' : isSourceOutgoing ? 'out' : 'dim'
                  }`}
                />
              );
            })}

            {Object.values(MYCELIUM_NODES).map((node) => {
              const cx = (node.graphPos.x / 100) * 500;
              const cy = (node.graphPos.y / 100) * 360;
              const isSource = node.id === sourceNode.id;
              const isTarget = node.id === targetNode.id && !isSource;
              const isOutgoing = outgoingIds.has(node.id);
              const isDim = !isSource && !isTarget && !isOutgoing;

              const boxW = Math.max(76, node.name.length * 6.8 + 20);
              const boxH = 28;

              return (
                <g
                  key={node.id}
                  transform={`translate(${cx - boxW / 2}, ${cy - boxH / 2})`}
                  className={`b2-node ${isSource ? 'source' : ''} ${
                    isTarget ? 'target' : ''
                  } ${isOutgoing ? 'out' : ''} ${node.isGhost ? 'ghost' : ''} ${
                    node.isType ? 'type' : ''
                  } ${isDim ? 'dim' : ''}`}
                >
                  <rect width={boxW} height={boxH} rx={node.id === ROOT_NODE_ID ? 14 : 9} />
                  <text x={boxW / 2} y={17.5} textAnchor="middle">
                    {node.name}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      <div className="myc-nav-footer">
        <div className="myc-keycaps" aria-label="Active navigation key indicator">
          <span className={`myc-keycap ${pressedKey === '↓' ? 'pressed' : ''}`}>
            ↓ <small>next call</small>
          </span>
          <span className={`myc-keycap enter ${pressedKey === '→' ? 'pressed' : ''}`}>
            → <small>step in</small>
          </span>
          <span className={`myc-keycap ${pressedKey === 'r' ? 'pressed' : ''}`}>
            r <small>root</small>
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.span
            key={stepIdx}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="myc-nav-caption"
          >
            {frame.caption}
          </motion.span>
        </AnimatePresence>
      </div>
    </div>
  );
};
