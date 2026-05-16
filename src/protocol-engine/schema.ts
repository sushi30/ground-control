import { z } from 'zod'

const nonEmptyString = z.string().trim().min(1)

const actionLinkSchema = z.object({
  label: nonEmptyString,
  href: nonEmptyString,
})

const questionOptionSchema = z.object({
  label: nonEmptyString,
  nextNodeId: nonEmptyString,
})

const baseNodeSchema = z.object({
  title: nonEmptyString,
  body: z.string().trim().min(1).optional(),
})

const questionNodeSchema = baseNodeSchema.extend({
  type: z.literal('question'),
  options: z.array(questionOptionSchema).min(2).max(4),
})

const actionNodeSchema = baseNodeSchema.extend({
  type: z.literal('action'),
  priority: z.enum(['normal', 'critical']).optional(),
  sayThis: z.array(nonEmptyString).optional(),
  askThis: z.array(nonEmptyString).optional(),
  doThis: z.array(nonEmptyString).optional(),
  avoidThis: z.array(nonEmptyString).optional(),
  actions: z.array(actionLinkSchema).optional(),
  nextNodeId: nonEmptyString.optional(),
})

const terminalNodeSchema = baseNodeSchema.extend({
  type: z.literal('terminal'),
})

export const protocolNodeSchema = z.discriminatedUnion('type', [
  questionNodeSchema,
  actionNodeSchema,
  terminalNodeSchema,
])

export const protocolSchema = z.object({
  id: nonEmptyString,
  title: nonEmptyString,
  locale: nonEmptyString,
  version: nonEmptyString.optional(),
  startNodeId: nonEmptyString,
  nodes: z.record(z.string(), protocolNodeSchema),
})

export type ProtocolSchema = z.infer<typeof protocolSchema>
