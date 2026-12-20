import './MyceliumVisuals.css';

const TREE_ITEMS = [
  { indent: 0, text: 'nodes/', kind: 'folder', note: 'project root' },
  { indent: 1, text: 'fn_checkout/fn.py', kind: 'root', note: 'entry point' },
  { indent: 1, text: 'orders/', kind: 'folder', note: 'package group' },
  { indent: 2, text: 'fn_validate_cart/fn.py', kind: 'file', note: '1 function = 1 file' },
  { indent: 2, text: 'fn_calc_total/fn.py', kind: 'file', note: '' },
  { indent: 2, text: 'fn__apply_tax/fn.py', kind: 'private', note: 'group-private (_)' },
  { indent: 1, text: 'billing/', kind: 'folder', note: 'package group' },
  { indent: 2, text: 'fn_charge_card/fn.py', kind: 'file', note: '' },
  { indent: 2, text: 'fn_with_retry/fn.py', kind: 'file', note: 'recursive helper' },
  { indent: 2, text: 'fn_post_charge/fn.py', kind: 'file', note: '' },
  { indent: 1, text: 'notify/', kind: 'folder', note: 'package group' },
  { indent: 2, text: 'fn_send_receipt/fn.py', kind: 'file', note: '' },
  { indent: 2, text: 'fn_format_receipt/', kind: 'ghost', note: 'sprouted ghost node' },
  { indent: 1, text: 'types/OrderError/class.py', kind: 'type', note: 'type shelf · bare name' },
];

export const MyceliumCallGraphBeat = () => {
  return (
    <div className="myc-card">
      <div className="myc-topbar">
        <span className="myc-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="myc-title">mycelium · Functions-as-a-File Layout</span>
        <span className="myc-pill-badge accent">1 Function = 1 Folder</span>
      </div>

      <div className="myc-faaf-tree" aria-label="Atomic node directory structure">
        {TREE_ITEMS.map((item) => (
          <div
            key={item.text}
            className={`myc-tree-row faaf ${item.kind}`}
            style={{ paddingLeft: `${item.indent * 22 + 12}px` }}
          >
            <span className="myc-tree-dot" aria-hidden="true" />
            <span className="myc-tree-name">{item.text}</span>
            {item.note && (
              <span className={`myc-tree-note ${item.kind}`}>{item.note}</span>
            )}
          </div>
        ))}
      </div>

      <div className="myc-metrics-bar">
        <div className="myc-metric">
          <strong>Bounded Context</strong>
          <span>One function at a time—less noise for developers, tighter context for AI</span>
        </div>
        <div className="myc-metric">
          <strong>Standard Code, Zero Dialect</strong>
          <span>Native debuggers, Pyright &amp; clangd out of the box</span>
        </div>
      </div>
    </div>
  );
};
