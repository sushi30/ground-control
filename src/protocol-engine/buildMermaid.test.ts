import { describe, expect, it } from 'vitest'

import { buildMermaidOverview } from './buildMermaid'

describe('buildMermaidOverview', () => {
  it('uses node ids only and type-based shapes', () => {
    const diagram = buildMermaidOverview({
      id: 'demo',
      title: 'Demo',
      locale: 'he-IL',
      startNodeId: 'start-node',
      nodes: {
        'start-node': {
          type: 'question',
          title: 'Start',
          options: [{ label: 'Yes', nextNodeId: 'action-node' }],
        },
        'action-node': {
          type: 'action',
          title: 'Action',
          nextNodeId: 'terminal-node',
        },
        'terminal-node': {
          type: 'terminal',
          title: 'Done',
        },
      },
    })

    expect(diagram).toContain('flowchart TD')
    expect(diagram).toContain('n0{"start-node"}')
    expect(diagram).toContain('n1["action-node"]')
    expect(diagram).toContain('n2(["terminal-node"])')
    expect(diagram).toContain('-- "Yes" -->')
    expect(diagram).not.toContain('Start')
    expect(diagram).not.toContain('Action')
    expect(diagram).not.toContain('Done')
  })

  it('adds click directives when node hrefs are provided', () => {
    const diagram = buildMermaidOverview(
      {
        id: 'demo',
        title: 'Demo',
        locale: 'he-IL',
        startNodeId: 'start-node',
        nodes: {
          'start-node': {
            type: 'question',
            title: 'Start',
            options: [{ label: 'Yes', nextNodeId: 'action-node' }],
          },
          'action-node': {
            type: 'action',
            title: 'Action',
            nextNodeId: 'terminal-node',
          },
          'terminal-node': {
            type: 'terminal',
            title: 'Done',
          },
        },
      },
      {
        getNodeHref: (nodeId) => `/admin/node/${nodeId}`,
      },
    )

    expect(diagram).toContain('click n0 "/admin/node/start-node"')
    expect(diagram).toContain('click n1 "/admin/node/action-node"')
    expect(diagram).toContain('click n2 "/admin/node/terminal-node"')
  })
})
