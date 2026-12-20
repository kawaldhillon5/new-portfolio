export interface ProjectMetric {
  value: string;
  label: string;
}

export interface ArchitectureBlock {
  tag: string;
  name: string;
  summary: string;
  details: string[];
}

export interface EngineeringDecision {
  title: string;
  problem: string;
  solution: string;
}

export interface ProjectCaseStudy {
  slug: 'mycelium' | 'pc-control' | 'calibertrack';
  title: string;
  tagline: string;
  category: string;
  accent: string;
  repoStatus: string;
  liveUrl?: string;
  overview: string;
  metrics: ProjectMetric[];
  stack: string[];
  architecture: ArchitectureBlock[];
  decisions: EngineeringDecision[];
  demoAccess?: {
    username: string;
    password: string;
    note: string;
  };
  demoNote?: string;
  nextSlug: 'mycelium' | 'pc-control' | 'calibertrack';
  nextTitle: string;
}

export const PROJECTS: Record<ProjectCaseStudy['slug'], ProjectCaseStudy> = {
  mycelium: {
    slug: 'mycelium',
    title: 'MYCELIUM',
    tagline: 'Graph-Native IDE & Engine for Engineering-First Human–AI Symbiosis',
    category: 'Developer Tooling · Compilers · Systems',
    accent: '#818cf8',
    repoStatus: 'Private Repository · Paired with AMAR (M2 C++ Engine)',
    overview:
      'Mycelium rethinks code editing around the thesis that software engineering is system design while implementation is a bounded task. Named after the underground fungal network linking forest trees, every function lives in its own atomic directory (Functions-as-a-File) while a real-time AST engine links calls and feeds bounded context to AMAR—keeping every node 100% standard Python, Go, TypeScript, or C++ with zero custom dialect.',
    metrics: [
      { value: '96.7% Less Memory', label: 'Per-edge injection drops 5k-node footprint from 510 MB → 17 MB' },
      { value: '4 Languages', label: 'Python, Go, TypeScript & C++20 feasibility spikes' },
      { value: '56 Tests', label: 'Passing engine, adapter & refactoring suite' },
      { value: '25 Docs · 33 DDRs', label: 'Recorded architecture & design decisions' },
    ],
    stack: ['C++20', 'Tree-sitter', 'Python 3.14', 'Go', 'TypeScript', 'CMake / Ninja', 'Pyright', 'clangd'],
    architecture: [
      {
        tag: 'CORE ENGINE',
        name: 'Graph Discovery & Resolution (engine.py → C++20)',
        summary: 'Language-agnostic core joining adapters and runners solely through .proto/graph.json.',
        details: [
          'Discovers fn_* nodes, package groups, and type-shelf classes (nodes/types/) with strict namespace rules.',
          'Derives call edges, reference edges (functions passed as values), and sprouts in-memory Ghost Nodes from unresolved calls.',
          'Tracks review state via AST syntax-tree fingerprints in meta.json—editing reviewed code automatically invalidates review.',
        ],
      },
      {
        tag: 'LANGUAGE ADAPTERS',
        name: 'Python, C++, Go & TypeScript Proven',
        summary: 'Adapters handle Run, Edit (LSP stubs), and Observe (execution tracing) without changing language semantics.',
        details: [
          'Python runner uses a sys.meta_path import hook to load only reachable nodes and inject only each node’s direct edges.',
          'Generates zero-false-error editor stubs: __builtins__.pyi (Pyright), globals.d.ts (TS), symlink package (Go), and clangd preludes (C++).',
          'C++ spike uses tree-sitter-cpp, #line wrapper translation units, topological types.hpp, and CMake + Ninja builds.',
        ],
      },
      {
        tag: 'REFACTORING & NAVIGATION',
        name: 'Verified Refactorings & Modal Graph Navigator',
        summary: 'Deterministic refactorings and keyboard-first call-chain navigation built as composable engine commands.',
        details: [
          'Plan → Verify → Apply: applies byte-offset edits & moves on a scratch copy first to prove call-graph equivalence.',
          'Supports rename, move, privacy changes, class/member refactors, and safe deletion to .proto/trash/.',
          'nav.py provides a Vim-style NAVIGATE/EDIT 3-column terminal navigator switching between Follow Calls and Follow Groups.',
        ],
      },
    ],
    decisions: [
      {
        title: 'Per-Edge Import Hook Instead of Single-File Bundling',
        problem: 'Bundling all nodes into one giant file complicated stack traces and debuggers, while injecting every node into every namespace scaled O(N²) to 510 MB at 5,000 nodes.',
        solution: 'Replaced bundling with a sys.meta_path import hook that loads each fn.py as a real module and injects only its direct outgoing graph edges—dropping 5,000-node memory to 17 MB while keeping native breakpoints and tracebacks intact.',
      },
      {
        title: 'Scratch-Copy Verification Before Applying Refactorings',
        problem: 'Text-based or naive AST renames can silently retarget a call to a shadowing local variable or another package group.',
        solution: 'Every refactoring plans exact byte edits, applies them to an isolated scratch copy, rebuilds the graph, and verifies that every call edge still points to the exact same logical target before touching the real workspace.',
      },
      {
        title: 'Zero-Instrumentation Tracing via Python sys.monitoring',
        problem: 'Static call scans miss higher-order functions (e.g., passing run_task into with_retry), and AST instrumentation mutates source lines.',
        solution: 'Used Python 3.12+ sys.monitoring to capture 10/10 call, return, raise, and recursive self-call events with zero source rewriting, and added static "reference edges" for functions passed as values.',
      },
      {
        title: 'Standard Language Code Over Custom Syntax',
        problem: 'Proprietary visual languages lock developers out of existing debuggers, type checkers, and real-world codebases.',
        solution: 'Enforced "layout and checks, never a dialect": class method files compile with their real __class__ cell so zero-arg super() and name mangling behave identically to standard Python.',
      },
    ],
    demoNote: 'Interactive terminal walkthrough (nav.py) & C++20 Tree-sitter engine demo videos coming next—architecture visuals on the homepage reflect the live engine design.',
    nextSlug: 'pc-control',
    nextTitle: 'PC CONTROL',
  },

  'pc-control': {
    slug: 'pc-control',
    title: 'PC CONTROL',
    tagline: 'ESP32 Remote Wake-on-LAN & Real-Time Linux Hardware Telemetry Suite',
    category: 'Embedded · Distributed Systems · Linux',
    accent: '#34d399',
    repoStatus: 'Private Repository · Deployed & Running 24/7',
    overview:
      'A 4-tier distributed system that lets me wake my home Linux workstation from anywhere in the world—without opening a single router port or relying on dynamic DNS—and immediately stream live CPU, NVIDIA GPU, memory, and fan telemetry to a web/mobile control dashboard.',
    metrics: [
      { value: '4 Tiers', label: 'ESP32 · Cloud Bridge · Linux Daemon · React UI' },
      { value: '0 Open Ports', label: 'Outbound TLS WebSockets from inside LAN' },
      { value: '~0.5 W', label: '24/7 ESP32 standby power draw' },
      { value: '102 Bytes × 3', label: 'Raw UDP WoL magic packet burst reliability' },
    ],
    stack: ['C++ / ESP32', 'ArduinoJson', 'Python / asyncio', 'Linux systemd', 'sysfs hwmon', 'Node.js / TS', 'WebSockets (ws)', 'Zod + JWT', 'React + Tailwind'],
    architecture: [
      {
        tag: 'TIER 1 · EMBEDDED FIRMWARE',
        name: 'ESP32 Always-On LAN Bridge (C++)',
        summary: 'Runs 24/7 on a 5V standby USB port (~0.5W), holding a persistent WSS connection to the cloud server.',
        details: [
          'Parses MAC addresses and constructs standard 102-byte Wake-on-LAN magic packets (6× 0xFF + 16× MAC) broadcast in 3 UDP bursts to 255.255.255.255.',
          'Returns structured WOL_ACK telemetry frames back to the dashboard and blinks GPIO 2 LED states (connecting / armed / packet fired).',
          'Combines RFC 6455 heartbeats with 15s JSON keep-alive pings to prevent home router NAT tables from dropping idle sockets.',
        ],
      },
      {
        tag: 'TIER 2 · CLOUD ROUTER',
        name: 'Railway WebSocket Bridge (Node.js + TypeScript)',
        summary: 'Authenticated multi-role message broker connecting external clients with internal home hardware.',
        details: [
          'Separates connection roles (esp32, pc_agent, client) with pre-shared device keys and JWT-authenticated dashboard sessions.',
          'Validates command and telemetry payloads with Zod schemas and maintains live online/offline presence state.',
          'Includes local simulation scripts (sim:esp32, sim:pc, sim:client) for end-to-end protocol testing without physical hardware.',
        ],
      },
      {
        tag: 'TIER 3 · LINUX HOST DAEMON',
        name: 'Hardware Telemetry Agent (Python + systemd)',
        summary: 'Lightweight asyncio daemon managed by systemd --user that auto-connects immediately on boot.',
        details: [
          'Extracts CPU package temperatures via psutil with direct fallback to /sys/class/hwmon (coretemp, k10temp, zenpower) and thermal zones.',
          'Queries NVIDIA GPU temperature and load via nvidia-smi subprocesses with tight timeouts.',
          'Supports remote start/pause, live interval reconfiguration (CMD_SET_TELEMETRY_INTERVAL), exponential backoff reconnect, and SIGTERM shutdown notices.',
        ],
      },
      {
        tag: 'TIER 4 · CONTROL DASHBOARD',
        name: 'Real-Time Control Client (React + TypeScript)',
        summary: 'Responsive dashboard for power wake triggers, fan PWM duty-cycle control, live metrics, and event logs.',
        details: [
          'Displays live ESP32 and Linux host online presence badges with last-seen state.',
          'Streams real-time CPU, GPU, RAM, and uptime telemetry alongside a timestamped 50-entry event log.',
        ],
      },
    ],
    decisions: [
      {
        title: 'Outbound TLS WebSockets Instead of Router Port Forwarding',
        problem: 'Traditional remote Wake-on-LAN requires exposing UDP ports or running DDNS through a home router, increasing attack surface and breaking under CGNAT.',
        solution: 'Inverted the connection direction: both the ESP32 and the Linux daemon initiate outbound WSS connections to a Railway cloud bridge, requiring zero router configuration or open ports.',
      },
      {
        title: 'Dual Heartbeats & 3× UDP Magic Packet Bursts',
        problem: 'Residential routers silently expire idle TCP NAT mappings, and single UDP broadcasts over Wi-Fi can occasionally drop.',
        solution: 'Paired RFC 6455 ping/pong frames with 15-second JSON keep-alives in firmware, and sent three 102-byte UDP magic packets spaced 20ms apart per wake command with explicit WOL_ACK confirmation.',
      },
      {
        title: 'Layered Linux Sensor Discovery (psutil → sysfs hwmon → thermal_zone)',
        problem: 'Hardware thermal sensor naming varies across Intel/AMD Linux kernels and distributions.',
        solution: 'Implemented a 3-tier fallback in metrics.py—preferring psutil coretemp/k10temp, falling back to direct /sys/class/hwmon/hwmon*/temp1_input reads, and gracefully isolating optional nvidia-smi GPU queries.',
      },
    ],
    demoNote: 'Live dashboard wake-to-telemetry screen recording coming next—architecture and telemetry mockups on the homepage match the running system schema.',
    nextSlug: 'calibertrack',
    nextTitle: 'CALIBERTRACK',
  },

  calibertrack: {
    slug: 'calibertrack',
    title: 'CALIBERTRACK',
    tagline: 'Clean Modern Exercise Tracker · Shipped End-to-End in Production',
    category: 'Full-Stack Web Application · Production',
    accent: '#a1a1aa',
    repoStatus: 'Shipped Production App',
    liveUrl: 'https://calibertrack.com',
    overview:
      'A mobile-first workout tracking platform built for fast, frictionless logging during real training sessions. Designed end-to-end with a strongly typed React + TypeScript frontend, a FastAPI + SQLModel backend, PostgreSQL persistence, and JWT session management.',
    metrics: [
      { value: 'Live', label: 'Deployed in production at calibertrack.com' },
      { value: 'FastAPI', label: 'Async Python API with SQLModel ORM' },
      { value: 'PostgreSQL', label: 'Normalized relational workout schema' },
      { value: 'Mobile-First', label: 'Built for one-handed gym logging' },
    ],
    stack: ['React', 'TypeScript', 'Vite', 'Python', 'FastAPI', 'SQLModel', 'PostgreSQL', 'JWT Auth'],
    architecture: [
      {
        tag: 'FRONTEND',
        name: 'Modular React + TypeScript SPA',
        summary: 'Responsive mobile-first UI engineered for low-tap workout editing and instant state updates.',
        details: [
          'Structured around modular workout/set components with optimistic UI responsiveness.',
          'Clean dark-mode mobile ergonomics optimized for phone viewports.',
        ],
      },
      {
        tag: 'BACKEND API',
        name: 'FastAPI + SQLModel REST Service',
        summary: 'Type-safe Python API combining Pydantic validation with relational SQLAlchemy/SQLModel models.',
        details: [
          'JWT-based authentication with persistent session handling and clean login/logout lifecycles.',
          'Normalized PostgreSQL schema supporting structured workouts, exercises, sets, and historical progress.',
        ],
      },
    ],
    decisions: [
      {
        title: 'SQLModel + FastAPI Shared Type Contracts',
        problem: 'Keeping ORM models and API request/response schemas synchronized often leads to duplicated boilerplate and drift.',
        solution: 'Used SQLModel to unify Pydantic validation schemas and PostgreSQL table definitions in a single typed Python layer.',
      },
      {
        title: 'Mobile-First Frictionless Editing Flow',
        problem: 'Most workout trackers bury edits behind nested modals that slow down logging between sets.',
        solution: 'Designed direct state-driven CRUD flows with immediate feedback and clean session persistence.',
      },
    ],
    demoAccess: {
      username: 'User',
      password: 'useR@123',
      note: 'Use this shared demo account to log in and test workout logging, set editing, and live session persistence directly in production.',
    },
    nextSlug: 'mycelium',
    nextTitle: 'MYCELIUM',
  },
};
