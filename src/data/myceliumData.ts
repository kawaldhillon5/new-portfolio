export type CallKind = 'call' | 'recursive' | 'reference' | 'type';

export interface OutgoingCall {
  targetId: string;
  label: string;
  line: number;
  kind: CallKind;
}

export interface CodeNode {
  id: string;
  name: string;
  displayName: string;
  group: string | null;
  isPrivate?: boolean;
  isType?: boolean;
  isGhost?: boolean;
  path: string;
  signature: string;
  summary: string;
  code: string[];
  calls: OutgoingCall[];
  graphPos: { x: number; y: number };
}

export interface GroupInfo {
  id: string;
  name: string;
  summary: string;
  nodeIds: string[];
}

export const MYCELIUM_NODES: Record<string, CodeNode> = {
  checkout: {
    id: 'checkout',
    name: 'checkout',
    displayName: 'checkout',
    group: null,
    path: 'nodes/fn_checkout/fn.py',
    signature: 'def checkout(cart: Cart, card: Card) -> Receipt:',
    summary: 'Entry point orchestrating validation, pricing, billing, and receipts.',
    code: [
      'def checkout(cart: Cart, card: Card) -> Receipt:',
      '    """Validate cart, charge payment, and send receipt."""',
      '    orders.validate_cart(cart)',
      '    total = orders.calc_total(cart)',
      '    tx = billing.charge_card(card, total)',
      '    return notify.send_receipt(cart.email, tx)',
    ],
    calls: [
      { targetId: 'orders.validate_cart', label: 'orders.validate_cart', line: 3, kind: 'call' },
      { targetId: 'orders.calc_total', label: 'orders.calc_total', line: 4, kind: 'call' },
      { targetId: 'billing.charge_card', label: 'billing.charge_card', line: 5, kind: 'call' },
      { targetId: 'notify.send_receipt', label: 'notify.send_receipt', line: 6, kind: 'call' },
    ],
    graphPos: { x: 50, y: 11 },
  },

  'orders.validate_cart': {
    id: 'orders.validate_cart',
    name: 'validate_cart',
    displayName: 'orders.validate_cart',
    group: 'orders',
    path: 'nodes/orders/fn_validate_cart/fn.py',
    signature: 'def validate_cart(cart: Cart) -> None:',
    summary: 'Ensures cart is non-empty and every item quantity is positive.',
    code: [
      'def validate_cart(cart: Cart) -> None:',
      '    """Reject empty carts or invalid quantities."""',
      '    if not cart.items:',
      '        raise OrderError("Cart cannot be empty")',
      '    for item in cart.items:',
      '        if item.qty <= 0:',
      '            raise OrderError(f"Invalid qty: {item.sku}")',
    ],
    calls: [
      { targetId: 'types.OrderError', label: 'OrderError', line: 4, kind: 'type' },
    ],
    graphPos: { x: 13, y: 37 },
  },

  'orders.calc_total': {
    id: 'orders.calc_total',
    name: 'calc_total',
    displayName: 'orders.calc_total',
    group: 'orders',
    path: 'nodes/orders/fn_calc_total/fn.py',
    signature: 'def calc_total(cart: Cart) -> int:',
    summary: 'Sums line items and applies regional tax via a group-private helper.',
    code: [
      'def calc_total(cart: Cart) -> int:',
      '    """Compute subtotal in cents plus regional tax."""',
      '    subtotal = sum(i.price * i.qty for i in cart.items)',
      '    return _apply_tax(subtotal, cart.region)',
    ],
    calls: [
      { targetId: 'orders._apply_tax', label: '_apply_tax', line: 4, kind: 'call' },
    ],
    graphPos: { x: 37, y: 37 },
  },

  'orders._apply_tax': {
    id: 'orders._apply_tax',
    name: '_apply_tax',
    displayName: 'orders._apply_tax',
    group: 'orders',
    isPrivate: true,
    path: 'nodes/orders/fn__apply_tax/fn.py',
    signature: 'def _apply_tax(cents: int, region: str) -> int:',
    summary: 'Private to the orders/ group—cannot be called from outside orders/.',
    code: [
      'def _apply_tax(cents: int, region: str) -> int:',
      '    """Private helper: apply provincial tax rate."""',
      '    rates = {"ON": 1.13, "BC": 1.12, "AB": 1.05}',
      '    return round(cents * rates.get(region, 1.13))',
    ],
    calls: [],
    graphPos: { x: 38, y: 66 },
  },

  'billing.charge_card': {
    id: 'billing.charge_card',
    name: 'charge_card',
    displayName: 'billing.charge_card',
    group: 'billing',
    path: 'nodes/billing/fn_charge_card/fn.py',
    signature: 'def charge_card(card: Card, cents: int) -> Tx:',
    summary: 'Delegates gateway submission to with_retry, passing post_charge as a value.',
    code: [
      'def charge_card(card: Card, cents: int) -> Tx:',
      '    """Charge card with automatic retry on transient failures."""',
      '    if cents <= 0:',
      '        raise OrderError("Charge amount must be positive")',
      '    return with_retry(post_charge, card, cents, tries=3)',
    ],
    calls: [
      { targetId: 'types.OrderError', label: 'OrderError', line: 4, kind: 'type' },
      { targetId: 'billing.with_retry', label: 'with_retry', line: 5, kind: 'call' },
      { targetId: 'billing.post_charge', label: 'post_charge (ref)', line: 5, kind: 'reference' },
    ],
    graphPos: { x: 63, y: 37 },
  },

  'billing.with_retry': {
    id: 'billing.with_retry',
    name: 'with_retry',
    displayName: 'billing.with_retry',
    group: 'billing',
    path: 'nodes/billing/fn_with_retry/fn.py',
    signature: 'def with_retry(fn: Callable, *args, tries: int) -> Tx:',
    summary: 'Higher-order retry wrapper with recursive self-call backoff.',
    code: [
      'def with_retry(fn: Callable, *args, tries: int) -> Tx:',
      '    """Retry fn recursively until attempts are exhausted."""',
      '    try:',
      '        return fn(*args)',
      '    except TimeoutError:',
      '        if tries <= 1: raise OrderError("Gateway timeout")',
      '        return with_retry(fn, *args, tries=tries - 1)',
    ],
    calls: [
      { targetId: 'types.OrderError', label: 'OrderError', line: 6, kind: 'type' },
      { targetId: 'billing.with_retry', label: 'with_retry ↻', line: 7, kind: 'recursive' },
    ],
    graphPos: { x: 60, y: 66 },
  },

  'billing.post_charge': {
    id: 'billing.post_charge',
    name: 'post_charge',
    displayName: 'billing.post_charge',
    group: 'billing',
    path: 'nodes/billing/fn_post_charge/fn.py',
    signature: 'def post_charge(card: Card, cents: int) -> Tx:',
    summary: 'Executes the idempotent payment gateway request.',
    code: [
      'def post_charge(card: Card, cents: int) -> Tx:',
      '    """Send idempotent charge payload to payment gateway."""',
      '    token = card.tokenize()',
      '    return gateway.submit(token=token, amount=cents)',
    ],
    calls: [],
    graphPos: { x: 72, y: 88 },
  },

  'notify.send_receipt': {
    id: 'notify.send_receipt',
    name: 'send_receipt',
    displayName: 'notify.send_receipt',
    group: 'notify',
    path: 'nodes/notify/fn_send_receipt/fn.py',
    signature: 'def send_receipt(email: str, tx: Tx) -> Receipt:',
    summary: 'Formats and dispatches confirmation email (calls a Ghost Node).',
    code: [
      'def send_receipt(email: str, tx: Tx) -> Receipt:',
      '    """Render receipt and dispatch asynchronously."""',
      '    body = format_receipt(tx)',
      '    mailer.send(to=email, subject="Receipt", body=body)',
      '    return Receipt(tx_id=tx.id, sent_to=email)',
    ],
    calls: [
      { targetId: 'notify.format_receipt', label: 'format_receipt (ghost)', line: 3, kind: 'call' },
    ],
    graphPos: { x: 87, y: 37 },
  },

  'notify.format_receipt': {
    id: 'notify.format_receipt',
    name: 'format_receipt',
    displayName: 'notify.format_receipt',
    group: 'notify',
    isGhost: true,
    path: 'nodes/notify/fn_format_receipt/fn.py (ghost)',
    signature: 'def format_receipt(tx: Tx) -> str:',
    summary: 'Ghost Node — automatically sprouted from send_receipt:3, awaiting implementation.',
    code: [
      '# Ghost Node — sprouted from notify.send_receipt:3',
      '# Signature inferred by Mycelium AST engine',
      '',
      'def format_receipt(tx: Tx) -> str:',
      '    """TODO: Ready for human or AMAR implementation."""',
      '    raise NotImplementedError',
    ],
    calls: [],
    graphPos: { x: 86, y: 66 },
  },

  'types.OrderError': {
    id: 'types.OrderError',
    name: 'OrderError',
    displayName: 'OrderError',
    group: 'types',
    isType: true,
    path: 'nodes/types/OrderError/class.py',
    signature: 'class OrderError(Exception):',
    summary: 'Shared type on nodes/types/ — visible everywhere by bare name without imports.',
    code: [
      'class OrderError(Exception):',
      '    """Raised on validation or payment failures."""',
      '    code: str = "ORDER_ERROR"',
    ],
    calls: [],
    graphPos: { x: 14, y: 66 },
  },
};

export const MYCELIUM_GROUPS: GroupInfo[] = [
  {
    id: 'orders',
    name: 'orders/',
    summary: 'Cart validation and regional pricing calculations',
    nodeIds: ['orders.validate_cart', 'orders.calc_total', 'orders._apply_tax'],
  },
  {
    id: 'billing',
    name: 'billing/',
    summary: 'Card charging, recursive retries, and gateway submission',
    nodeIds: ['billing.charge_card', 'billing.with_retry', 'billing.post_charge'],
  },
  {
    id: 'notify',
    name: 'notify/',
    summary: 'Receipt dispatch and sprouted ghost templates',
    nodeIds: ['notify.send_receipt', 'notify.format_receipt'],
  },
  {
    id: 'types',
    name: 'types/',
    summary: 'Type shelf — visible everywhere by bare name',
    nodeIds: ['types.OrderError'],
  },
];

export const ROOT_NODE_ID = 'checkout';

export function getCallersOf(targetId: string): { callerId: string; line: number; kind: CallKind }[] {
  const results: { callerId: string; line: number; kind: CallKind }[] = [];
  for (const node of Object.values(MYCELIUM_NODES)) {
    for (const call of node.calls) {
      if (call.targetId === targetId && node.id !== targetId) {
        results.push({ callerId: node.id, line: call.line, kind: call.kind });
      }
    }
  }
  return results;
}

export interface AutoNavFrame {
  sourceNodeId: string;
  highlightedCallIndex: number;
  previewNodeId: string;
  keyPressed: '↓' | '→' | 'r' | null;
  caption: string;
}

export const BEAT2_SEQUENCE: AutoNavFrame[] = [
  {
    sourceNodeId: 'checkout',
    highlightedCallIndex: 0,
    previewNodeId: 'orders.validate_cart',
    keyPressed: null,
    caption: 'Start at checkout · inspecting first call',
  },
  {
    sourceNodeId: 'checkout',
    highlightedCallIndex: 1,
    previewNodeId: 'orders.calc_total',
    keyPressed: '↓',
    caption: 'Move down list · graph tracks target',
  },
  {
    sourceNodeId: 'checkout',
    highlightedCallIndex: 2,
    previewNodeId: 'billing.charge_card',
    keyPressed: '↓',
    caption: 'Select billing.charge_card on line 5',
  },
  {
    sourceNodeId: 'billing.charge_card',
    highlightedCallIndex: 1,
    previewNodeId: 'billing.with_retry',
    keyPressed: '→',
    caption: 'Step directly into charge_card',
  },
  {
    sourceNodeId: 'billing.with_retry',
    highlightedCallIndex: 1,
    previewNodeId: 'billing.with_retry',
    keyPressed: '→',
    caption: 'Step into recursive with_retry',
  },
  {
    sourceNodeId: 'checkout',
    highlightedCallIndex: 3,
    previewNodeId: 'notify.send_receipt',
    keyPressed: 'r',
    caption: 'Jump back to root · inspect send_receipt',
  },
];
