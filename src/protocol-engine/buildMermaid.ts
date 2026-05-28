import type { Protocol, ProtocolNode } from './types'

const escapeMermaidLabel = (value: string) => value.replace(/\\/g, '\\\\').replace(/"/g, '\\"')

type BuildMermaidOverviewOptions = {
  getNodeHref?: (nodeId: string) => string | undefined
}

const buildNodeLine = (safeId: string, nodeId: string, node: ProtocolNode): string => {
  const label = escapeMermaidLabel(nodeId)

  switch (node.type) {
    case 'question':
      return `  ${safeId}{"${label}"}`
    case 'action':
      return `  ${safeId}["${label}"]`
    case 'terminal':
      return `  ${safeId}(["${label}"])`
  }
}

export const buildMermaidOverview = (protocol: Protocol, options: BuildMermaidOverviewOptions = {}): string => {
  const nodeIds = Object.keys(protocol.nodes)
  const safeIds = new Map(nodeIds.map((nodeId, index) => [nodeId, `n${index}`] as const))
  const lines = ['flowchart TD']

  for (const nodeId of nodeIds) {
    const node = protocol.nodes[nodeId]
    lines.push(buildNodeLine(safeIds.get(nodeId) ?? nodeId, nodeId, node))
  }

  for (const nodeId of nodeIds) {
    const node = protocol.nodes[nodeId]
    const safeId = safeIds.get(nodeId) ?? nodeId

    if (node.type === 'question') {
      for (const option of node.options) {
        const nextSafeId = safeIds.get(option.nextNodeId)
        if (!nextSafeId) continue
        lines.push(`  ${safeId} -- "${escapeMermaidLabel(option.label)}" --> ${nextSafeId}`)
      }
    }

    if (node.type === 'action' && node.nextNodeId) {
      const nextSafeId = safeIds.get(node.nextNodeId)
      if (nextSafeId) {
        lines.push(`  ${safeId} --> ${nextSafeId}`)
      }
    }
  }

  if (typeof options.getNodeHref === 'function') {
    for (const nodeId of nodeIds) {
      const safeId = safeIds.get(nodeId) ?? nodeId
      const href = options.getNodeHref(nodeId)
      if (!href) continue
      lines.push(`  click ${safeId} "${escapeMermaidLabel(href)}"`)
    }
  }

  return lines.join('\n')
}
