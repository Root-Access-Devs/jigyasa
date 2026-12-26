import { z } from 'zod'
import {
  LessonModeSchema,
  NodeIdSchema,
  NodeKindSchema,
  ServerIdSchema,
  ShortIdSchema,
} from './common.ts'
import {
  HintKeySchema,
  RejectionReasonKeySchema,
  TraceMessageKeySchema,
} from './messages.ts'

export const PositionSchema = z.strictObject({
  x: z.number().finite(),
  y: z.number().finite(),
})

export const GraphNodeSchema = z.strictObject({
  id: NodeIdSchema,
  kind: NodeKindSchema,
  labelKey: ShortIdSchema,
  present: z.boolean(),
  position: PositionSchema.optional(),
})
export type GraphNode = z.infer<typeof GraphNodeSchema>

export const GraphEdgeSchema = z.strictObject({
  id: ShortIdSchema,
  from: NodeIdSchema,
  to: NodeIdSchema,
  sourcePort: z.literal('out'),
  targetPort: z.literal('in'),
})
export type GraphEdge = z.infer<typeof GraphEdgeSchema>

export const GraphSceneSchema = z.strictObject({
  activityId: z.literal('network-failover'),
  activityVersion: z.literal(1),
  mode: LessonModeSchema,
  /** Monotonically increasing revision across mutations AND resets (never resets to 0). */
  revision: z.number().int().nonnegative(),
  cursor: z.number().int().min(0).max(1),
  nodes: z.array(GraphNodeSchema).min(3).max(4),
  edges: z.array(GraphEdgeSchema).max(6),
  online: z.strictObject({ A: z.boolean(), B: z.boolean() }),
  eligible: z.strictObject({ A: z.boolean(), B: z.boolean() }),
  counts: z.strictObject({
    A: z.number().int().nonnegative(),
    B: z.number().int().nonnegative(),
  }),
  lastRoutedTo: ServerIdSchema.nullable(),
  lastRequestFailed: z.boolean(),
})
export type GraphScene = z.infer<typeof GraphSceneSchema>

export const CanvasIntentSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('sendRequest'), sceneRevision: z.number().int().nonnegative() }),
  z.strictObject({ type: z.literal('checkHealth'), sceneRevision: z.number().int().nonnegative() }),
  z.strictObject({
    type: z.literal('setAvailability'),
    sceneRevision: z.number().int().nonnegative(),
    target: ServerIdSchema,
    online: z.boolean(),
  }),
  z.strictObject({
    type: z.literal('addNode'),
    sceneRevision: z.number().int().nonnegative(),
    nodeId: z.literal('B'),
  }),
  z.strictObject({
    type: z.literal('connectEdge'),
    sceneRevision: z.number().int().nonnegative(),
    from: NodeIdSchema,
    to: NodeIdSchema,
  }),
  z.strictObject({
    type: z.literal('removeEdge'),
    sceneRevision: z.number().int().nonnegative(),
    from: NodeIdSchema,
    to: NodeIdSchema,
  }),
  z.strictObject({
    type: z.literal('reverseEdge'),
    sceneRevision: z.number().int().nonnegative(),
    from: NodeIdSchema,
    to: NodeIdSchema,
  }),
  z.strictObject({ type: z.literal('reset'), sceneRevision: z.number().int().nonnegative() }),
])
export type CanvasIntent = z.infer<typeof CanvasIntentSchema>

export const ActionRejectionCodeSchema = z.enum([
  'STALE_REVISION',
  'REVERSED_EDGE',
  'DUPLICATE_EDGE',
  'SELF_LINK',
  'UNKNOWN_NODE',
  'NODE_ALREADY_PRESENT',
  'NODE_NOT_PRESENT',
  'EDGE_NOT_FOUND',
  'DISALLOWED_IN_MODE',
  'INVALID_PORT',
  'NO_HEALTHY_BACKEND',
])
export type ActionRejectionCode = z.infer<typeof ActionRejectionCodeSchema>

export const TraceEventSchema = z.strictObject({
  id: ShortIdSchema,
  revision: z.number().int().nonnegative(),
  kind: z.enum(['route', 'health_check', 'availability', 'graph_edit', 'reset', 'outage']),
  path: z.array(NodeIdSchema).max(4),
  target: NodeIdSchema.nullable(),
  succeeded: z.boolean(),
  messageKey: TraceMessageKeySchema,
  params: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
})
export type TraceEvent = z.infer<typeof TraceEventSchema>

export const RepairRubricResultSchema = z.strictObject({
  passed: z.boolean(),
  score: z.number().int().min(0).max(3),
  maxScore: z.literal(3),
  checks: z.strictObject({
    clientToBalancer: z.boolean(),
    twoDistinctBackends: z.boolean(),
    survivesSingleFailure: z.boolean(),
  }),
  firstUnmetHintKey: HintKeySchema.nullable(),
})
export type RepairRubricResult = z.infer<typeof RepairRubricResultSchema>

export const ActionResultSchema = z.discriminatedUnion('ok', [
  z.strictObject({
    ok: z.literal(true),
    scene: GraphSceneSchema,
    trace: TraceEventSchema,
    repairScore: RepairRubricResultSchema.optional(),
  }),
  z.strictObject({
    ok: z.literal(false),
    code: ActionRejectionCodeSchema,
    reasonKey: RejectionReasonKeySchema,
    hintKey: HintKeySchema.optional(),
    scene: GraphSceneSchema,
  }),
])
export type ActionResult = z.infer<typeof ActionResultSchema>
