import { protocolSchema } from './schema'
import type { Protocol, ProtocolValidationResult, ProtocolNode } from './types'

const MAX_QUESTION_DEPTH = 5

const isProtocolNode = (node: ProtocolNode | undefined): node is ProtocolNode =>
  Boolean(node)

const collectDepth = (protocol: Protocol): number => {
  const visit = (nodeId: string, depth: number, seen: Set<string>): number => {
    if (seen.has(nodeId)) return depth
    const node = protocol.nodes[nodeId]
    if (!isProtocolNode(node)) return depth
    if (node.type === 'terminal') return depth

    const nextSeen = new Set(seen)
    nextSeen.add(nodeId)

    if (node.type === 'question') {
      return Math.max(
        ...node.options.map((option) => visit(option.nextNodeId, depth + 1, nextSeen)),
      )
    }

    return node.nextNodeId ? visit(node.nextNodeId, depth, nextSeen) : depth
  }

  return visit(protocol.startNodeId, 0, new Set())
}

export const validateProtocol = (input: unknown): ProtocolValidationResult => {
  const parsed = protocolSchema.safeParse(input)
  if (!parsed.success) {
    return {
      valid: false,
      errors: parsed.error.issues.map((issue) => `${issue.path.join('.') || 'protocol'}: ${issue.message}`),
      warnings: [],
    }
  }

  const protocol = parsed.data as Protocol
  const errors: string[] = []
  const warnings: string[] = []

  if (!protocol.nodes[protocol.startNodeId]) {
    errors.push(`startNodeId "${protocol.startNodeId}" does not exist in nodes`)
  }

  for (const [nodeId, node] of Object.entries(protocol.nodes)) {
    if (!node.title.trim()) errors.push(`node "${nodeId}" has an empty title`)

    if (node.type === 'question') {
      for (const option of node.options) {
        if (!protocol.nodes[option.nextNodeId]) {
          errors.push(`question node "${nodeId}" references missing nextNodeId "${option.nextNodeId}"`)
        }
      }
    }

    if (node.type === 'action' && node.nextNodeId && !protocol.nodes[node.nextNodeId]) {
      errors.push(`action node "${nodeId}" references missing nextNodeId "${node.nextNodeId}"`)
    }
  }

  const depth = collectDepth(protocol)
  if (depth > MAX_QUESTION_DEPTH) {
    warnings.push(`protocol depth ${depth} exceeds intended ${MAX_QUESTION_DEPTH}-question triage flow`)
  }

  return { valid: errors.length === 0, errors, warnings }
}
