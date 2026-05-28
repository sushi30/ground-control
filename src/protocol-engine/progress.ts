import type { Protocol, ProtocolNode } from './types'

type ProtocolProgress = {
  totalSegments: number
  emptySegments: number
  filledSegments: number
}

const getOutgoingNodeIds = (node: ProtocolNode): string[] => {
  if (node.type === 'question') {
    return node.options.map((option) => option.nextNodeId)
  }

  if (node.type === 'action' && node.nextNodeId) {
    return [node.nextNodeId]
  }

  return []
}

const getLongestPathToTerminal = (
  protocol: Protocol,
  nodeId: string,
  cache: Map<string, number | null>,
  path: Set<string>,
): number | null => {
  const cached = cache.get(nodeId)
  if (cached !== undefined) return cached

  if (path.has(nodeId)) return null

  const node = protocol.nodes[nodeId]
  if (!node) return null
  if (node.type === 'terminal') {
    cache.set(nodeId, 0)
    return 0
  }

  const nextPath = new Set(path)
  nextPath.add(nodeId)

  const longestChildPath = getOutgoingNodeIds(node)
    .map((nextNodeId) => getLongestPathToTerminal(protocol, nextNodeId, cache, nextPath))
    .filter((length): length is number => length !== null)

  if (longestChildPath.length === 0) {
    cache.set(nodeId, null)
    return null
  }

  const result = Math.max(...longestChildPath) + 1
  cache.set(nodeId, result)
  return result
}

export const getProtocolProgress = (protocol: Protocol, currentNodeId: string | null | undefined): ProtocolProgress => {
  const cache = new Map<string, number | null>()
  const totalSegments = Math.max(0, getLongestPathToTerminal(protocol, protocol.startNodeId, cache, new Set()) ?? 0)
  const currentNode = currentNodeId ? protocol.nodes[currentNodeId] : undefined
  let emptySegments = totalSegments

  if (currentNodeId && currentNode) {
    emptySegments = Math.max(0, getLongestPathToTerminal(protocol, currentNodeId, cache, new Set()) ?? totalSegments)
  }

  const filledSegments = Math.min(totalSegments, Math.max(0, totalSegments - emptySegments))

  return { totalSegments, emptySegments, filledSegments }
}
