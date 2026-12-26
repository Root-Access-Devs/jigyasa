import { actionSchema, type Server } from './contract.ts'
import {
  CanvasIntentSchema,
  type ActionResult,
  type CanvasIntent,
  type GraphEdge,
  type GraphNode,
  type GraphScene,
  type LessonMode,
  type Locale,
  type NodeId,
  type ServerId,
  type TraceEvent,
} from './contracts/index.ts'

// ============================================================================
// S0 Legacy 2-Backend Simulation (retained until #3/#7 replace GuidedLesson.tsx)
// ============================================================================

const servers = ['A', 'B'] as const

export function initial() {
  return {
    revision: 0,
    cursor: 0,
    online: { A: true, B: true },
    eligible: { A: true, B: true },
    counts: { A: 0, B: 0 },
    last: null as Server | null,
    failed: false,
  }
}
export type Scene = ReturnType<typeof initial>

export function applyAction(s: Scene, input: unknown): Scene {
  const action = actionSchema.safeParse(input)
  if (!action.success || action.data.sceneRevision !== s.revision) return s
  const { target, online } = action.data
  if (s.online[target] === online) return s
  return { ...s, online: { ...s.online, [target]: online }, revision: s.revision + 1, last: null, failed: false }
}

export function checkHealth(s: Scene): Scene {
  return { ...s, eligible: { ...s.online }, last: null, failed: false, revision: s.revision + 1 }
}

export function send(s: Scene): Scene {
  const next = [s.cursor, 1 - s.cursor].find(i => s.eligible[servers[i]])
  const last = next === undefined ? null : servers[next]
  const failed = last === null || !s.online[last]
  const counts = last && !failed ? { ...s.counts, [last]: s.counts[last] + 1 } : s.counts
  return { ...s, revision: s.revision + 1, cursor: next === undefined ? s.cursor : 1 - next, last, failed, counts }
}

// ============================================================================
// #4 Deterministic 4-Node Graph Simulation Engine (Learn · Draw · Test)
// ============================================================================

const KNOWN_NODE_IDS = new Set<string>(['client', 'lb', 'A', 'B'])
const LEGAL_EDGES = new Set<string>(['client>lb', 'lb>A', 'lb>B'])
const REVERSED_EDGES = new Set<string>(['lb>client', 'A>lb', 'B>lb'])

const DEFAULT_ALLOWED_INTENTS: Record<LessonMode, readonly CanvasIntent['type'][]> = {
  learn: ['sendRequest', 'setAvailability', 'checkHealth', 'reset'],
  draw: ['addNode', 'connectEdge', 'removeEdge', 'reverseEdge', 'sendRequest', 'setAvailability', 'checkHealth', 'reset'],
  test: ['connectEdge', 'removeEdge', 'reverseEdge', 'checkHealth', 'sendRequest', 'reset'],
}

const CANONICAL_NODE_NAMES: Record<NodeId, string> = {
  client: 'Client',
  lb: 'Load balancer',
  A: 'Server A',
  B: 'Server B',
}

function edgeKey(from: NodeId, to: NodeId): string {
  return `${from}>${to}`
}

function makeEdge(from: NodeId, to: NodeId): GraphEdge {
  return { id: edgeKey(from, to), from, to, sourcePort: 'out', targetPort: 'in' }
}

function baseNodes(serverBPresent: boolean): GraphNode[] {
  return [
    { id: 'client', kind: 'client', labelKey: 'client', present: true, position: { x: 60, y: 150 } },
    { id: 'lb', kind: 'balancer', labelKey: 'lb', present: true, position: { x: 260, y: 150 } },
    { id: 'A', kind: 'server', labelKey: 'A', present: true, position: { x: 480, y: 70 } },
    { id: 'B', kind: 'server', labelKey: 'B', present: serverBPresent, position: { x: 480, y: 230 } },
  ]
}

export function isNodePresent(scene: GraphScene, id: NodeId): boolean {
  return scene.nodes.some(n => n.id === id && n.present)
}

export function hasEdge(scene: GraphScene, from: NodeId, to: NodeId): boolean {
  return scene.edges.some(e => e.from === from && e.to === to)
}

/**
 * Constructs a clean canonical 4-node graph scene for Learn, Draw, or Test mode.
 * Pass `startingRevision` > 0 on Reset so `revision` remains strictly monotonic.
 */
export function createGraphScene(mode: LessonMode, startingRevision = 0): GraphScene {
  if (mode === 'draw') {
    return {
      activityId: 'network-failover',
      activityVersion: 1,
      mode: 'draw',
      revision: startingRevision,
      cursor: 0,
      nodes: baseNodes(false),
      edges: [makeEdge('client', 'lb'), makeEdge('lb', 'A')],
      online: { A: true, B: true },
      eligible: { A: true, B: false },
      counts: { A: 0, B: 0 },
      lastRoutedTo: null,
      lastRequestFailed: false,
    }
  }
  if (mode === 'test') {
    return {
      activityId: 'network-failover',
      activityVersion: 1,
      mode: 'test',
      revision: startingRevision,
      cursor: 0,
      nodes: baseNodes(true),
      edges: [makeEdge('client', 'lb'), makeEdge('lb', 'B')],
      online: { A: true, B: false },
      eligible: { A: false, B: true },
      counts: { A: 0, B: 0 },
      lastRoutedTo: null,
      lastRequestFailed: false,
    }
  }
  return {
    activityId: 'network-failover',
    activityVersion: 1,
    mode: 'learn',
    revision: startingRevision,
    cursor: 0,
    nodes: baseNodes(true),
    edges: [makeEdge('client', 'lb'), makeEdge('lb', 'A'), makeEdge('lb', 'B')],
    online: { A: true, B: true },
    eligible: { A: true, B: true },
    counts: { A: 0, B: 0 },
    lastRoutedTo: null,
    lastRequestFailed: false,
  }
}

function makeTrace(
  revision: number,
  partial: Omit<TraceEvent, 'id' | 'revision'>,
): TraceEvent {
  return { id: `trace-${revision}`, revision, ...partial }
}

function hasUnknownNodeField(raw: unknown): boolean {
  if (!raw || typeof raw !== 'object') return false
  const obj = raw as Record<string, unknown>
  for (const field of ['from', 'to', 'target', 'nodeId']) {
    if (field in obj && (typeof obj[field] !== 'string' || !KNOWN_NODE_IDS.has(obj[field]))) {
      return true
    }
  }
  return false
}

export interface ApplyIntentOptions {
  allowedIntents?: readonly CanvasIntent['type'][]
}

/**
 * Pure, deterministic state transition for all 4-node Learn, Draw, and Test actions.
 * Rejects stale revisions, unknown nodes, mode-disallowed edits, and invalid edges
 * without mutating the input scene.
 */
export function applyCanvasIntent(
  scene: GraphScene,
  rawIntent: unknown,
  options?: ApplyIntentOptions,
): ActionResult {
  const parsed = CanvasIntentSchema.safeParse(rawIntent)
  if (!parsed.success) {
    if (hasUnknownNodeField(rawIntent)) {
      return { ok: false, code: 'UNKNOWN_NODE', reasonKey: 'reject.unknown_node', scene }
    }
    return { ok: false, code: 'DISALLOWED_IN_MODE', reasonKey: 'reject.disallowed_in_mode', scene }
  }

  const intent = parsed.data
  if (intent.sceneRevision !== scene.revision) {
    return { ok: false, code: 'STALE_REVISION', reasonKey: 'reject.stale_revision', scene }
  }

  const allowed = options?.allowedIntents ?? DEFAULT_ALLOWED_INTENTS[scene.mode]
  if (!allowed.includes(intent.type)) {
    return { ok: false, code: 'DISALLOWED_IN_MODE', reasonKey: 'reject.disallowed_in_mode', scene }
  }

  const nextRev = scene.revision + 1

  switch (intent.type) {
    case 'reset': {
      // Strictly monotonic revision across reset prevents stale in-flight turns from applying.
      const resetScene = createGraphScene(scene.mode, nextRev)
      return {
        ok: true,
        scene: resetScene,
        trace: makeTrace(nextRev, {
          kind: 'reset',
          path: [],
          target: null,
          succeeded: true,
          messageKey: 'trace.reset',
        }),
      }
    }

    case 'addNode': {
      if (isNodePresent(scene, intent.nodeId)) {
        return {
          ok: false,
          code: 'NODE_ALREADY_PRESENT',
          reasonKey: 'reject.node_already_present',
          scene,
        }
      }
      const nextScene: GraphScene = {
        ...scene,
        revision: nextRev,
        nodes: scene.nodes.map(n => (n.id === intent.nodeId ? { ...n, present: true } : n)),
        lastRoutedTo: null,
        lastRequestFailed: false,
      }
      return {
        ok: true,
        scene: nextScene,
        trace: makeTrace(nextRev, {
          kind: 'graph_edit',
          path: [intent.nodeId],
          target: intent.nodeId,
          succeeded: true,
          messageKey: 'trace.node_added',
          params: { target: CANONICAL_NODE_NAMES[intent.nodeId] },
        }),
      }
    }

    case 'connectEdge': {
      const { from, to } = intent
      if (from === to) {
        return { ok: false, code: 'SELF_LINK', reasonKey: 'reject.self_link', scene }
      }
      if (!isNodePresent(scene, from) || !isNodePresent(scene, to)) {
        return {
          ok: false,
          code: 'NODE_NOT_PRESENT',
          reasonKey: 'reject.node_not_present',
          hintKey: 'hint.draw.missing_server_b',
          scene,
        }
      }
      if (hasEdge(scene, from, to)) {
        return { ok: false, code: 'DUPLICATE_EDGE', reasonKey: 'reject.duplicate_edge', scene }
      }
      const key = edgeKey(from, to)
      if (REVERSED_EDGES.has(key)) {
        return {
          ok: false,
          code: 'REVERSED_EDGE',
          reasonKey: 'reject.reversed_edge',
          hintKey: 'hint.draw.direction',
          scene,
        }
      }
      if (!LEGAL_EDGES.has(key)) {
        return {
          ok: false,
          code: 'INVALID_PORT',
          reasonKey: 'reject.invalid_port',
          hintKey: from === 'client' ? 'hint.draw.missing_client_link' : 'hint.draw.direction',
          scene,
        }
      }
      // In Draw mode, a newly connected healthy backend joins rotation immediately;
      // in Test mode, eligibility updates explicitly on checkHealth (preserving health-check lag).
      const nextEligible = { ...scene.eligible }
      if (scene.mode === 'draw' && from === 'lb' && (to === 'A' || to === 'B')) {
        nextEligible[to] = scene.online[to]
      }
      const nextScene: GraphScene = {
        ...scene,
        revision: nextRev,
        edges: [...scene.edges, makeEdge(from, to)],
        eligible: nextEligible,
        lastRoutedTo: null,
        lastRequestFailed: false,
      }
      return {
        ok: true,
        scene: nextScene,
        trace: makeTrace(nextRev, {
          kind: 'graph_edit',
          path: [from, to],
          target: to,
          succeeded: true,
          messageKey: 'trace.edge_connected',
          params: { from: CANONICAL_NODE_NAMES[from], to: CANONICAL_NODE_NAMES[to] },
        }),
      }
    }

    case 'removeEdge': {
      const { from, to } = intent
      if (!hasEdge(scene, from, to)) {
        return { ok: false, code: 'EDGE_NOT_FOUND', reasonKey: 'reject.edge_not_found', scene }
      }
      const nextEligible = { ...scene.eligible }
      if (from === 'lb' && (to === 'A' || to === 'B')) {
        nextEligible[to] = false
      }
      const nextScene: GraphScene = {
        ...scene,
        revision: nextRev,
        edges: scene.edges.filter(e => !(e.from === from && e.to === to)),
        eligible: nextEligible,
        lastRoutedTo: null,
        lastRequestFailed: false,
      }
      return {
        ok: true,
        scene: nextScene,
        trace: makeTrace(nextRev, {
          kind: 'graph_edit',
          path: [from, to],
          target: to,
          succeeded: true,
          messageKey: 'trace.edge_removed',
          params: { from: CANONICAL_NODE_NAMES[from], to: CANONICAL_NODE_NAMES[to] },
        }),
      }
    }

    case 'reverseEdge': {
      const { from, to } = intent
      if (!hasEdge(scene, from, to)) {
        return { ok: false, code: 'EDGE_NOT_FOUND', reasonKey: 'reject.edge_not_found', scene }
      }
      const flippedKey = edgeKey(to, from)
      if (!LEGAL_EDGES.has(flippedKey)) {
        return {
          ok: false,
          code: 'REVERSED_EDGE',
          reasonKey: 'reject.reversed_edge',
          hintKey: 'hint.draw.direction',
          scene,
        }
      }
      if (hasEdge(scene, to, from)) {
        return { ok: false, code: 'DUPLICATE_EDGE', reasonKey: 'reject.duplicate_edge', scene }
      }
      const nextEligible = { ...scene.eligible }
      if (scene.mode === 'draw' && to === 'lb' && (from === 'A' || from === 'B')) {
        nextEligible[from] = scene.online[from]
      }
      const nextScene: GraphScene = {
        ...scene,
        revision: nextRev,
        edges: scene.edges.map(e => (e.from === from && e.to === to ? makeEdge(to, from) : e)),
        eligible: nextEligible,
        lastRoutedTo: null,
        lastRequestFailed: false,
      }
      return {
        ok: true,
        scene: nextScene,
        trace: makeTrace(nextRev, {
          kind: 'graph_edit',
          path: [to, from],
          target: from,
          succeeded: true,
          messageKey: 'trace.edge_reversed',
          params: { from: CANONICAL_NODE_NAMES[to], to: CANONICAL_NODE_NAMES[from] },
        }),
      }
    }

    case 'setAvailability': {
      const { target, online } = intent
      if (!isNodePresent(scene, target)) {
        return {
          ok: false,
          code: 'NODE_NOT_PRESENT',
          reasonKey: 'reject.node_not_present',
          hintKey: 'hint.draw.missing_server_b',
          scene,
        }
      }
      if (scene.online[target] === online) {
        return {
          ok: true,
          scene,
          trace: makeTrace(scene.revision, {
            kind: 'availability',
            path: [target],
            target,
            succeeded: true,
            messageKey: online ? 'trace.server_online_pending_check' : 'trace.server_offline_pending_check',
            params: { target: CANONICAL_NODE_NAMES[target] },
          }),
        }
      }
      // Physical availability changes without modifying `eligible` until checkHealth runs.
      const nextScene: GraphScene = {
        ...scene,
        revision: nextRev,
        online: { ...scene.online, [target]: online },
        lastRoutedTo: null,
        lastRequestFailed: false,
      }
      return {
        ok: true,
        scene: nextScene,
        trace: makeTrace(nextRev, {
          kind: 'availability',
          path: [target],
          target,
          succeeded: true,
          messageKey: online ? 'trace.server_online_pending_check' : 'trace.server_offline_pending_check',
          params: { target: CANONICAL_NODE_NAMES[target] },
        }),
      }
    }

    case 'checkHealth': {
      // Only present and connected backends can be eligible; cursor is preserved.
      const eligible = {
        A: isNodePresent(scene, 'A') && hasEdge(scene, 'lb', 'A') && scene.online.A,
        B: isNodePresent(scene, 'B') && hasEdge(scene, 'lb', 'B') && scene.online.B,
      }
      const nextScene: GraphScene = {
        ...scene,
        revision: nextRev,
        eligible,
        lastRoutedTo: null,
        lastRequestFailed: false,
      }
      return {
        ok: true,
        scene: nextScene,
        trace: makeTrace(nextRev, {
          kind: 'health_check',
          path: ['lb'],
          target: 'lb',
          succeeded: true,
          messageKey: 'trace.health_check_complete',
        }),
      }
    }

    case 'sendRequest': {
      const hasClientLink = isNodePresent(scene, 'client') && isNodePresent(scene, 'lb') && hasEdge(scene, 'client', 'lb')
      if (!hasClientLink) {
        const nextScene: GraphScene = {
          ...scene,
          revision: nextRev,
          lastRoutedTo: null,
          lastRequestFailed: true,
        }
        return {
          ok: true,
          scene: nextScene,
          trace: makeTrace(nextRev, {
            kind: 'outage',
            path: ['client'],
            target: null,
            succeeded: false,
            messageKey: 'trace.no_healthy_backend',
          }),
        }
      }

      const candidateIndices = [scene.cursor, 1 - scene.cursor] as const
      const chosenIdx = candidateIndices.find(idx => {
        const id: ServerId = servers[idx]
        return isNodePresent(scene, id) && hasEdge(scene, 'lb', id) && scene.eligible[id]
      })

      if (chosenIdx === undefined) {
        const nextScene: GraphScene = {
          ...scene,
          revision: nextRev,
          lastRoutedTo: null,
          lastRequestFailed: true,
        }
        return {
          ok: true,
          scene: nextScene,
          trace: makeTrace(nextRev, {
            kind: 'outage',
            path: ['client', 'lb'],
            target: null,
            succeeded: false,
            messageKey: 'trace.no_healthy_backend',
          }),
        }
      }

      const chosenServer: ServerId = servers[chosenIdx]
      const failed = !scene.online[chosenServer]
      const nextCounts = failed
        ? scene.counts
        : { ...scene.counts, [chosenServer]: scene.counts[chosenServer] + 1 }
      const totalServed = nextCounts.A + nextCounts.B

      const nextScene: GraphScene = {
        ...scene,
        revision: nextRev,
        cursor: 1 - chosenIdx,
        counts: nextCounts,
        lastRoutedTo: chosenServer,
        lastRequestFailed: failed,
      }
      return {
        ok: true,
        scene: nextScene,
        trace: makeTrace(nextRev, {
          kind: 'route',
          path: ['client', 'lb', chosenServer],
          target: chosenServer,
          succeeded: !failed,
          messageKey: failed ? 'trace.failed_before_check' : 'trace.routed',
          params: failed
            ? { target: CANONICAL_NODE_NAMES[chosenServer] }
            : { count: totalServed, target: CANONICAL_NODE_NAMES[chosenServer] },
        }),
      }
    }
  }
}

/** Accessible non-visual summary of the current graph state for screen readers & #5 Canvas. */
export function describeGraphScene(scene: GraphScene, locale: Locale): string {
  const bPresent = isNodePresent(scene, 'B')
  const links = scene.edges.map(e => `${CANONICAL_NODE_NAMES[e.from]} → ${CANONICAL_NODE_NAMES[e.to]}`)
  if (locale === 'hi') {
    const aState = scene.online.A ? 'स्वस्थ' : 'ऑफ़लाइन'
    const bState = !bPresent ? 'पैलेट में' : scene.online.B ? 'स्वस्थ' : 'ऑफ़लाइन'
    const linkList = links.length ? links.join(', ') : 'कोई कनेक्शन नहीं'
    return `मोड: ${scene.mode}। कनेक्शन: ${linkList}। Server A ${aState} (${scene.counts.A} सर्व), Server B ${bState} (${scene.counts.B} सर्व)।`
  }
  const aState = scene.online.A ? 'healthy' : 'offline'
  const bState = !bPresent ? 'in palette' : scene.online.B ? 'healthy' : 'offline'
  const linkList = links.length ? links.join(', ') : 'none'
  return `Mode: ${scene.mode}. Links: ${linkList}. Server A ${aState} (${scene.counts.A} served), Server B ${bState} (${scene.counts.B} served).`
}
