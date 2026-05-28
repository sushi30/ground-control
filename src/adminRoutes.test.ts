import { describe, expect, it } from 'vitest'

import { buildAdminNodePath, getAdminNodeIdFromPath } from './adminRoutes'

describe('adminRoutes', () => {
  it('builds and parses encoded admin node paths', () => {
    const nodeId = 'node with spaces/and?symbols'
    const path = buildAdminNodePath(nodeId)

    expect(path).toBe('/admin/node/node%20with%20spaces%2Fand%3Fsymbols')
    expect(getAdminNodeIdFromPath(path)).toBe(nodeId)
  })

  it('accepts trailing slashes and rejects malformed paths', () => {
    expect(getAdminNodeIdFromPath('/admin/node/safety-check/')).toBe('safety-check')
    expect(getAdminNodeIdFromPath('/admin/node')).toBeNull()
    expect(getAdminNodeIdFromPath('/admin/node/safety-check/extra')).toBeNull()
    expect(getAdminNodeIdFromPath('/admin/node/%E0%A4%A')).toBeNull()
  })
})
