import type {
  ActionResult,
  CanvasIntent,
  GraphScene,
  RepairRubricResult,
} from '../learning/contracts/graph.ts'

export const learnInitialSceneFixture: GraphScene = {
  activityId: 'network-failover',
  activityVersion: 1,
  mode: 'learn',
  revision: 0,
  cursor: 0,
  nodes: [
    { id: 'client', kind: 'client', labelKey: 'client', present: true, position: { x: 60, y: 150 } },
    { id: 'lb', kind: 'balancer', labelKey: 'lb', present: true, position: { x: 260, y: 150 } },
    { id: 'A', kind: 'server', labelKey: 'A', present: true, position: { x: 480, y: 70 } },
    { id: 'B', kind: 'server', labelKey: 'B', present: true, position: { x: 480, y: 230 } },
  ],
  edges: [
    { id: 'client>lb', from: 'client', to: 'lb', sourcePort: 'out', targetPort: 'in' },
    { id: 'lb>A', from: 'lb', to: 'A', sourcePort: 'out', targetPort: 'in' },
    { id: 'lb>B', from: 'lb', to: 'B', sourcePort: 'out', targetPort: 'in' },
  ],
  online: { A: true, B: true },
  eligible: { A: true, B: true },
  counts: { A: 0, B: 0 },
  lastRoutedTo: null,
  lastRequestFailed: false,
}

/** Draw starts with Client, LB, and Server A only; backup Server B waits in the palette. */
export const drawInitialSceneFixture: GraphScene = {
  ...learnInitialSceneFixture,
  mode: 'draw',
  revision: 0,
  nodes: [
    { id: 'client', kind: 'client', labelKey: 'client', present: true, position: { x: 60, y: 150 } },
    { id: 'lb', kind: 'balancer', labelKey: 'lb', present: true, position: { x: 260, y: 150 } },
    { id: 'A', kind: 'server', labelKey: 'A', present: true, position: { x: 480, y: 70 } },
    { id: 'B', kind: 'server', labelKey: 'B', present: false, position: { x: 480, y: 230 } },
  ],
  edges: [
    { id: 'client>lb', from: 'client', to: 'lb', sourcePort: 'out', targetPort: 'in' },
    { id: 'lb>A', from: 'lb', to: 'A', sourcePort: 'out', targetPort: 'in' },
  ],
  online: { A: true, B: true },
  eligible: { A: true, B: false },
}

/** Test transfer scenario: Server B is offline and link lb -> A is missing. */
export const testInitialSceneFixture: GraphScene = {
  ...learnInitialSceneFixture,
  mode: 'test',
  revision: 0,
  edges: [
    { id: 'client>lb', from: 'client', to: 'lb', sourcePort: 'out', targetPort: 'in' },
    { id: 'lb>B', from: 'lb', to: 'B', sourcePort: 'out', targetPort: 'in' },
  ],
  online: { A: true, B: false },
  eligible: { A: false, B: true },
}

export const validAddServerBIntentFixture: CanvasIntent = {
  type: 'addNode',
  sceneRevision: 0,
  nodeId: 'B',
}

export const validConnectLbToBIntentFixture: CanvasIntent = {
  type: 'connectEdge',
  sceneRevision: 1,
  from: 'lb',
  to: 'B',
}

export const rejectedReversedEdgeResultFixture: ActionResult = {
  ok: false,
  code: 'REVERSED_EDGE',
  reasonKey: 'reject.reversed_edge',
  hintKey: 'hint.draw.direction',
  scene: drawInitialSceneFixture,
}

export const rejectedDuplicateEdgeResultFixture: ActionResult = {
  ok: false,
  code: 'DUPLICATE_EDGE',
  reasonKey: 'reject.duplicate_edge',
  scene: learnInitialSceneFixture,
}

export const rejectedStaleRevisionResultFixture: ActionResult = {
  ok: false,
  code: 'STALE_REVISION',
  reasonKey: 'reject.stale_revision',
  scene: { ...learnInitialSceneFixture, revision: 3 },
}

export const passedDrawRubricFixture: RepairRubricResult = {
  passed: true,
  score: 3,
  maxScore: 3,
  checks: {
    clientToBalancer: true,
    twoDistinctBackends: true,
    survivesSingleFailure: true,
  },
  firstUnmetHintKey: null,
}

export const failedDrawRubricFixture: RepairRubricResult = {
  passed: false,
  score: 1,
  maxScore: 3,
  checks: {
    clientToBalancer: true,
    twoDistinctBackends: false,
    survivesSingleFailure: false,
  },
  firstUnmetHintKey: 'hint.draw.missing_server_b',
}
