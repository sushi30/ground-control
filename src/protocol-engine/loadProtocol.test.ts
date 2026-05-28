import { describe, expect, it } from 'vitest'
import { readFile } from 'node:fs/promises'
import { loadProtocolFromYaml } from './loadProtocol'

describe('loadProtocolFromYaml', () => {
  it('loads the sample protocol yaml', async () => {
    const yaml = await readFile(new URL('../protocols/unknown-crisis.v1.yaml', import.meta.url), 'utf8')
    const protocol = loadProtocolFromYaml(yaml)

    expect(protocol.id).toBe('unknown-crisis-v1')
    expect(protocol.startNodeId).toBe('immediate-danger')
    expect(protocol.nodes['immediate-danger'].type).toBe('question')
    expect(protocol.nodes['emergency-action'].type).toBe('terminal')
    expect(protocol.nodes['stressful-event'].type).toBe('question')
    expect(protocol.nodes['heart-beating-fast'].type).toBe('question')
    expect(protocol.nodes['shortness-of-breath'].type).toBe('question')
    expect(protocol.nodes['fear-of-death'].type).toBe('question')
  })

  it('throws on invalid yaml protocol shape', () => {
    expect(() =>
      loadProtocolFromYaml(`
id: broken
title: Broken
locale: he-IL
startNodeId: missing
nodes: {}
`),
    ).toThrow(/Invalid protocol/)
  })
})
