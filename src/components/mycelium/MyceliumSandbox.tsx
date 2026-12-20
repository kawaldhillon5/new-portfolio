import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MYCELIUM_GROUPS,
  MYCELIUM_NODES,
  ROOT_NODE_ID,
  getCallersOf,
  type CodeNode,
} from '../../data/myceliumData';
import { highlightPythonLine } from './CodeLine';
import './MyceliumSandbox.css';

type FollowMode = 'calls' | 'groups';
type EditorMode = 'navigate' | 'edit';

export const MyceliumSandbox = () => {
  const containerRef = useRef<HTMLDivElement>(null);

  const [followMode, setFollowMode] = useState<FollowMode>('calls');
  const [editorMode, setEditorMode] = useState<EditorMode>('navigate');

  const [history, setHistory] = useState<string[]>([ROOT_NODE_ID]);
  const [selectedCallIdx, setSelectedCallIdx] = useState<number>(0);

  const [selectedGroupId, setSelectedGroupId] = useState<string>('orders');
  const [selectedGroupNodeIdx, setSelectedGroupNodeIdx] = useState<number>(0);
  const [inspectingGroupMember, setInspectingGroupMember] = useState<boolean>(false);

  const [lastKeyFlash, setLastKeyFlash] = useState<string | null>(null);

  const flashKey = useCallback((keyLabel: string) => {
    setLastKeyFlash(keyLabel);
    window.setTimeout(() => setLastKeyFlash(null), 320);
  }, []);

  const currentNodeId = history[history.length - 1];
  const parentNodeId = history.length > 1 ? history[history.length - 2] : null;

  const activeGroup = useMemo(
    () => MYCELIUM_GROUPS.find((g) => g.id === selectedGroupId) ?? MYCELIUM_GROUPS[0],
    [selectedGroupId]
  );

  const focusedNode: CodeNode | null = useMemo(() => {
    if (followMode === 'calls') {
      return MYCELIUM_NODES[currentNodeId];
    }
    if (selectedGroupId === 'root') {
      return MYCELIUM_NODES[ROOT_NODE_ID];
    }
    if (inspectingGroupMember) {
      const memberId = activeGroup.nodeIds[selectedGroupNodeIdx] ?? activeGroup.nodeIds[0];
      return MYCELIUM_NODES[memberId];
    }
    return null;
  }, [followMode, currentNodeId, selectedGroupId, inspectingGroupMember, activeGroup, selectedGroupNodeIdx]);

  const callSiblings = useMemo(() => {
    if (!parentNodeId) return [ROOT_NODE_ID];
    const parent = MYCELIUM_NODES[parentNodeId];
    const ids = Array.from(new Set(parent.calls.map((c) => c.targetId)));
    return ids.length > 0 ? ids : [currentNodeId];
  }, [parentNodeId, currentNodeId]);

  const activeNodeCalls = focusedNode?.calls ?? [];
  const safeCallIdx = Math.min(selectedCallIdx, Math.max(0, activeNodeCalls.length - 1));
  const highlightedCall = followMode === 'calls' ? activeNodeCalls[safeCallIdx] ?? null : null;

  const jumpToNode = useCallback((nodeId: string, pushToHistory = true) => {
    if (!MYCELIUM_NODES[nodeId]) return;
    setFollowMode('calls');
    setEditorMode('navigate');
    setSelectedCallIdx(0);
    setHistory((prev) => {
      if (!pushToHistory) return [nodeId];
      if (prev[prev.length - 1] === nodeId) return prev;
      return [...prev, nodeId];
    });
  }, []);

  const stepInto = useCallback(() => {
    flashKey('→');
    if (followMode === 'groups') {
      if (selectedGroupId !== 'root') {
        if (!inspectingGroupMember) {
          setInspectingGroupMember(true);
          setSelectedGroupNodeIdx(0);
        } else {
          const memberId = activeGroup.nodeIds[selectedGroupNodeIdx];
          if (memberId) jumpToNode(memberId, true);
        }
      }
      return;
    }

    if (highlightedCall) {
      jumpToNode(highlightedCall.targetId, true);
    }
  }, [
    flashKey,
    followMode,
    selectedGroupId,
    inspectingGroupMember,
    activeGroup,
    selectedGroupNodeIdx,
    highlightedCall,
    jumpToNode,
  ]);

  const stepBack = useCallback(() => {
    flashKey('←');
    if (followMode === 'groups' && inspectingGroupMember) {
      setInspectingGroupMember(false);
      return;
    }
    setHistory((prev) => (prev.length > 1 ? prev.slice(0, -1) : prev));
    setSelectedCallIdx(0);
  }, [flashKey, followMode, inspectingGroupMember]);

  const toggleFollowMode = useCallback(() => {
    flashKey('Tab');
    setFollowMode((prev) => {
      const next = prev === 'calls' ? 'groups' : 'calls';
      if (next === 'groups') {
        const curGroup = MYCELIUM_NODES[currentNodeId]?.group;
        setSelectedGroupId(curGroup ?? 'orders');
        setInspectingGroupMember(false);
        setSelectedGroupNodeIdx(0);
      }
      return next;
    });
  }, [flashKey, currentNodeId]);

  const jumpToTypes = useCallback(() => {
    flashKey('t');
    jumpToNode('types.OrderError', true);
  }, [flashKey, jumpToNode]);

  const jumpToRoot = useCallback(() => {
    flashKey('r');
    setFollowMode('calls');
    setEditorMode('navigate');
    setHistory([ROOT_NODE_ID]);
    setSelectedCallIdx(0);
  }, [flashKey]);

  const toggleEdit = useCallback(() => {
    flashKey('Enter');
    setEditorMode((m) => (m === 'navigate' ? 'edit' : 'navigate'));
  }, [flashKey]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditorMode('navigate');
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        toggleEdit();
        return;
      }
      if (editorMode === 'edit') return;

      if (e.key === 'Tab') {
        e.preventDefault();
        toggleFollowMode();
      } else if (e.key === 'ArrowDown' || e.key === 'j') {
        e.preventDefault();
        flashKey('↓');
        if (followMode === 'calls') {
          if (activeNodeCalls.length > 0) {
            setSelectedCallIdx((i) => (i + 1) % activeNodeCalls.length);
          }
        } else if (inspectingGroupMember) {
          setSelectedGroupNodeIdx((i) => (i + 1) % activeGroup.nodeIds.length);
        } else {
          const allGroupKeys = [...MYCELIUM_GROUPS.map((g) => g.id), 'root'];
          const idx = allGroupKeys.indexOf(selectedGroupId);
          setSelectedGroupId(allGroupKeys[(idx + 1) % allGroupKeys.length]);
        }
      } else if (e.key === 'ArrowUp' || e.key === 'k') {
        e.preventDefault();
        flashKey('↑');
        if (followMode === 'calls') {
          if (activeNodeCalls.length > 0) {
            setSelectedCallIdx((i) => (i - 1 + activeNodeCalls.length) % activeNodeCalls.length);
          }
        } else if (inspectingGroupMember) {
          setSelectedGroupNodeIdx(
            (i) => (i - 1 + activeGroup.nodeIds.length) % activeGroup.nodeIds.length
          );
        } else {
          const allGroupKeys = [...MYCELIUM_GROUPS.map((g) => g.id), 'root'];
          const idx = allGroupKeys.indexOf(selectedGroupId);
          setSelectedGroupId(allGroupKeys[(idx - 1 + allGroupKeys.length) % allGroupKeys.length]);
        }
      } else if (e.key === 'ArrowRight' || e.key === 'l') {
        e.preventDefault();
        stepInto();
      } else if (e.key === 'ArrowLeft' || e.key === 'h' || e.key === 'b') {
        e.preventDefault();
        stepBack();
      } else if (e.key === 't') {
        e.preventDefault();
        jumpToTypes();
      } else if (e.key === 'r') {
        e.preventDefault();
        jumpToRoot();
      }
    };

    el.addEventListener('keydown', handleKeyDown);
    return () => el.removeEventListener('keydown', handleKeyDown);
  }, [
    editorMode,
    followMode,
    activeNodeCalls.length,
    inspectingGroupMember,
    activeGroup.nodeIds.length,
    selectedGroupId,
    flashKey,
    toggleEdit,
    toggleFollowMode,
    stepInto,
    stepBack,
    jumpToTypes,
    jumpToRoot,
  ]);

  const activeGraphNodeId = focusedNode?.id ?? null;
  const activeGroupMemberSet = useMemo(() => {
    if (followMode === 'groups' && !inspectingGroupMember && selectedGroupId !== 'root') {
      return new Set(activeGroup.nodeIds);
    }
    return new Set<string>();
  }, [followMode, inspectingGroupMember, selectedGroupId, activeGroup]);

  const callersOfFocused = useMemo(
    () => (activeGraphNodeId ? getCallersOf(activeGraphNodeId) : []),
    [activeGraphNodeId]
  );
  const callerIds = useMemo(() => new Set(callersOfFocused.map((c) => c.callerId)), [callersOfFocused]);
  const outgoingIds = useMemo(
    () => new Set((focusedNode?.calls ?? []).map((c) => c.targetId)),
    [focusedNode]
  );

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

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      className={`sandbox-shell ${editorMode === 'edit' ? 'edit-mode' : ''}`}
      aria-label="Interactive Mycelium IDE Sandbox"
    >
      <div className="sandbox-guide-bar">
        <span className="guide-label">Try it live:</span>
        <button
          type="button"
          className="guide-chip"
          onClick={() => {
            setFollowMode('calls');
            setHistory([ROOT_NODE_ID, 'billing.charge_card']);
            setSelectedCallIdx(1);
          }}
        >
          1. Follow checkout → charge_card
        </button>
        <button
          type="button"
          className="guide-chip"
          onClick={() => {
            setFollowMode('groups');
            setSelectedGroupId('orders');
            setInspectingGroupMember(false);
          }}
        >
          2. Preview Group Signatures (Tab)
        </button>
        <button type="button" className="guide-chip" onClick={jumpToTypes}>
          3. Inspect OrderError Callers (t)
        </button>
        <button type="button" className="guide-chip" onClick={toggleEdit}>
          4. Toggle Modal Edit (Enter)
        </button>
      </div>

      <div className="sandbox-workspace">
        <div className="sandbox-ide">
          <div className="sandbox-ide-columns">
            <div className="ide-col col-left">
              <div className="ide-col-header">
                <span className="col-badge">1</span>
                <span>{followMode === 'calls' ? 'Context / Siblings' : 'Groups'}</span>
              </div>

              <div className="ide-col-list">
                {followMode === 'calls' ? (
                  callSiblings.map((id) => {
                    const node = MYCELIUM_NODES[id];
                    const isCurrent = id === currentNodeId;
                    return (
                      <button
                        key={id}
                        type="button"
                        className={`ide-list-row ${isCurrent ? 'active' : ''} ${
                          node.isGhost ? 'ghost' : ''
                        } ${node.isType ? 'type' : ''}`}
                        onClick={() => {
                          setHistory((prev) =>
                            prev.length > 1 ? [...prev.slice(0, -1), id] : [id]
                          );
                          setSelectedCallIdx(0);
                        }}
                      >
                        <span className="row-name">{node.displayName}</span>
                        {node.isPrivate && <em className="row-tag">priv</em>}
                        {node.isGhost && <em className="row-tag ghost">ghost</em>}
                      </button>
                    );
                  })
                ) : (
                  <>
                    {MYCELIUM_GROUPS.map((g) => {
                      const isSel = g.id === selectedGroupId;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          className={`ide-list-row ${isSel ? 'active' : ''}`}
                          onClick={() => {
                            setSelectedGroupId(g.id);
                            setInspectingGroupMember(false);
                            setSelectedGroupNodeIdx(0);
                          }}
                        >
                          <span className="row-name">{g.name}</span>
                          <span className="row-count">{g.nodeIds.length}</span>
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      className={`ide-list-row ${selectedGroupId === 'root' ? 'active' : ''}`}
                      onClick={() => {
                        setSelectedGroupId('root');
                        setInspectingGroupMember(false);
                      }}
                    >
                      <span className="row-name">checkout</span>
                      <em className="row-tag">root</em>
                    </button>
                  </>
                )}
              </div>
            </div>

            <div className="ide-col col-center">
              <div className="ide-col-header">
                <span className="col-badge">2</span>
                <span>
                  {focusedNode
                    ? focusedNode.path
                    : `group ${activeGroup.name} (signature preview)`}
                </span>
                {editorMode === 'edit' && <span className="edit-indicator">● EDITING</span>}
              </div>

              {focusedNode ? (
                <>
                  <div className="ide-callers-bar">
                    <span className="callers-label">called by:</span>
                    {callersOfFocused.length === 0 ? (
                      <span className="caller-none">nobody (root entry)</span>
                    ) : (
                      <div className="caller-chips">
                        {callersOfFocused.map((c) => (
                          <button
                            key={`${c.callerId}:${c.line}`}
                            type="button"
                            className="caller-chip"
                            onClick={() => jumpToNode(c.callerId, true)}
                          >
                            {c.callerId}:{c.line}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="ide-code-surface">
                    {focusedNode.code.map((line, i) => {
                      const lineNum = i + 1;
                      const isHighlighted = highlightedCall?.line === lineNum;
                      return (
                        <div
                          key={lineNum}
                          className={`myc-code-line ${isHighlighted ? 'highlighted' : ''}`}
                        >
                          <span className="myc-ln">{lineNum}</span>
                          <span className="myc-code-text">{highlightPythonLine(line)}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="ide-node-footnote">{focusedNode.summary}</div>
                </>
              ) : (
                <div className="ide-group-preview">
                  <p className="group-preview-desc">{activeGroup.summary}</p>
                  <div className="group-sig-list">
                    {activeGroup.nodeIds.map((nid, idx) => {
                      const n = MYCELIUM_NODES[nid];
                      return (
                        <button
                          key={nid}
                          type="button"
                          className={`group-sig-row ${n.isPrivate ? 'private' : ''} ${
                            n.isGhost ? 'ghost' : ''
                          }`}
                          onClick={() => {
                            setInspectingGroupMember(true);
                            setSelectedGroupNodeIdx(idx);
                          }}
                        >
                          <code>{n.signature}</code>
                          <span>
                            {n.isPrivate ? 'group-private' : n.isGhost ? 'ghost node' : 'public'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            <div className="ide-col col-right">
              <div className="ide-col-header">
                <span className="col-badge">3</span>
                <span>{followMode === 'calls' ? 'Calls, in order' : 'Contents'}</span>
              </div>

              <div className="ide-col-list">
                {followMode === 'calls' ? (
                  activeNodeCalls.length === 0 ? (
                    <div className="ide-empty-note">Leaf node — no outgoing calls</div>
                  ) : (
                    activeNodeCalls.map((call, idx) => {
                      const isSelected = idx === safeCallIdx;
                      return (
                        <button
                          key={`${call.targetId}:${call.line}:${idx}`}
                          type="button"
                          className={`ide-list-row call-row ${isSelected ? 'selected-call' : ''}`}
                          onMouseEnter={() => setSelectedCallIdx(idx)}
                          onClick={() => jumpToNode(call.targetId, true)}
                        >
                          <span className="call-sym">
                            {call.kind === 'reference'
                              ? '⇢'
                              : call.kind === 'recursive'
                              ? '↻'
                              : call.kind === 'type'
                              ? '◆'
                              : '→'}
                          </span>
                          <span className="row-name">{call.label}</span>
                          <span className="row-line">:{call.line}</span>
                        </button>
                      );
                    })
                  )
                ) : selectedGroupId === 'root' ? (
                  <button
                    type="button"
                    className="ide-list-row"
                    onClick={() => jumpToNode(ROOT_NODE_ID, false)}
                  >
                    <span className="row-name">checkout</span>
                    <em className="row-tag">open →</em>
                  </button>
                ) : (
                  activeGroup.nodeIds.map((nid, idx) => {
                    const n = MYCELIUM_NODES[nid];
                    const isSel = inspectingGroupMember && idx === selectedGroupNodeIdx;
                    return (
                      <button
                        key={nid}
                        type="button"
                        className={`ide-list-row ${isSel ? 'selected-call' : ''}`}
                        onClick={() => {
                          if (inspectingGroupMember && idx === selectedGroupNodeIdx) {
                            jumpToNode(nid, true);
                          } else {
                            setInspectingGroupMember(true);
                            setSelectedGroupNodeIdx(idx);
                          }
                        }}
                      >
                        <span className="row-name">{n.name}</span>
                        {n.isPrivate && <em className="row-tag">priv</em>}
                        {n.isGhost && <em className="row-tag ghost">ghost</em>}
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="ide-statusbar">
            <div className="status-left">
              <span className={`status-mode ${editorMode}`}>
                {editorMode === 'navigate' ? 'NAVIGATE' : 'EDIT'}
              </span>
              <span className="status-follow">
                {followMode === 'calls' ? 'FOLLOWING: CALLS' : 'FOLLOWING: GROUPS'}
              </span>
            </div>

            <div className="status-keys">
              <button
                type="button"
                className={`skey ${lastKeyFlash === 'Tab' ? 'flash' : ''}`}
                onClick={toggleFollowMode}
              >
                Tab <span>mode</span>
              </button>
              <button
                type="button"
                className={`skey ${lastKeyFlash === '←' ? 'flash' : ''}`}
                onClick={stepBack}
              >
                ← <span>back</span>
              </button>
              <button
                type="button"
                className={`skey ${lastKeyFlash === '→' ? 'flash' : ''}`}
                onClick={stepInto}
              >
                → <span>step in</span>
              </button>
              <button
                type="button"
                className={`skey ${lastKeyFlash === 't' ? 'flash' : ''}`}
                onClick={jumpToTypes}
              >
                t <span>types</span>
              </button>
              <button
                type="button"
                className={`skey ${lastKeyFlash === 'Enter' ? 'flash' : ''}`}
                onClick={toggleEdit}
              >
                Enter <span>edit</span>
              </button>
              <button
                type="button"
                className={`skey ${lastKeyFlash === 'r' ? 'flash' : ''}`}
                onClick={jumpToRoot}
              >
                r <span>root</span>
              </button>
            </div>
          </div>
        </div>

        <div className="sandbox-graph-panel">
          <div className="graph-panel-head">
            <span className="graph-panel-title">Live Call Graph</span>
            <span className="graph-panel-hint">Click any node to jump</span>
          </div>

          <svg
            className="sandbox-graph-svg"
            viewBox="0 0 500 360"
            role="img"
            aria-label="Synchronized Mycelium call graph"
          >
            {graphEdges.map((edge) => {
              const x1 = (edge.from.graphPos.x / 100) * 500;
              const y1 = (edge.from.graphPos.y / 100) * 360;
              const x2 = (edge.to.graphPos.x / 100) * 500;
              const y2 = (edge.to.graphPos.y / 100) * 360;

              const isFocusedOutgoing =
                activeGraphNodeId === edge.from.id &&
                highlightedCall?.targetId === edge.to.id &&
                highlightedCall?.line === edge.line;
              const isAnyOutgoing = activeGraphNodeId === edge.from.id;
              const isIncoming = activeGraphNodeId === edge.to.id && edge.from.id !== edge.to.id;
              const isDimmed =
                activeGraphNodeId !== null && !isAnyOutgoing && !isIncoming && !isFocusedOutgoing;

              if (edge.kind === 'recursive') {
                return (
                  <path
                    key={edge.key}
                    d={`M ${x1 - 24} ${y1 + 6} C ${x1 - 54} ${y1 - 14}, ${x1 - 54} ${y1 + 30}, ${x1 - 22} ${y1 + 14}`}
                    className={`sg-edge recursive ${
                      isFocusedOutgoing ? 'focus' : isAnyOutgoing ? 'outgoing' : isDimmed ? 'dim' : ''
                    }`}
                  />
                );
              }

              const midY = (y1 + y2) / 2;
              return (
                <path
                  key={edge.key}
                  d={`M ${x1} ${y1 + 14} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2 - 14}`}
                  className={`sg-edge ${edge.kind} ${
                    isFocusedOutgoing
                      ? 'focus'
                      : isAnyOutgoing
                      ? 'outgoing'
                      : isIncoming
                      ? 'incoming'
                      : isDimmed
                      ? 'dim'
                      : ''
                  }`}
                />
              );
            })}

            {Object.values(MYCELIUM_NODES).map((node) => {
              const cx = (node.graphPos.x / 100) * 500;
              const cy = (node.graphPos.y / 100) * 360;
              const isActive = activeGraphNodeId === node.id;
              const isInHighlightedGroup = activeGroupMemberSet.has(node.id);
              const isCaller = callerIds.has(node.id);
              const isOutgoing = outgoingIds.has(node.id);
              const isTargetHighlight = highlightedCall?.targetId === node.id;
              const isDim =
                activeGraphNodeId !== null &&
                !isActive &&
                !isCaller &&
                !isOutgoing &&
                !isInHighlightedGroup;

              const boxW = Math.max(76, node.name.length * 6.8 + 20);
              const boxH = 28;

              return (
                <g
                  key={node.id}
                  transform={`translate(${cx - boxW / 2}, ${cy - boxH / 2})`}
                  className={`sg-node-group ${isActive ? 'active' : ''} ${
                    isTargetHighlight ? 'target' : ''
                  } ${isCaller ? 'caller' : ''} ${isOutgoing ? 'outgoing' : ''} ${
                    isInHighlightedGroup ? 'group-hl' : ''
                  } ${node.isGhost ? 'ghost' : ''} ${node.isType ? 'type' : ''} ${
                    isDim ? 'dim' : ''
                  }`}
                  onClick={() => jumpToNode(node.id, true)}
                >
                  <rect width={boxW} height={boxH} rx={node.id === ROOT_NODE_ID ? 14 : 9} />
                  <text x={boxW / 2} y={17.5} textAnchor="middle">
                    {node.name}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="sandbox-graph-legend">
            <span><i className="sgl active" /> Active</span>
            <span><i className="sgl caller" /> Caller</span>
            <span><i className="sgl out" /> Outgoing</span>
            <span><i className="sgl type" /> Type Shelf</span>
            <span><i className="sgl ghost" /> Ghost</span>
          </div>
        </div>
      </div>
    </div>
  );
};
