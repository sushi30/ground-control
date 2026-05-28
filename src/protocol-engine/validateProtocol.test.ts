import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import YAML from 'yaml'

import { validateProtocol } from './validateProtocol'

const sampleProtocol = {
  id: 'unknown-crisis-v1',
  title: 'אני לא בטוח/ה מה קורה',
  locale: 'he-IL',
  startNodeId: 'immediate-danger',
  nodes: {
    'immediate-danger': {
      type: 'question',
      title: 'האם קיימת סכנה מיידית?',
      options: [
        { label: 'כן', nextNodeId: 'emergency-action' },
        { label: 'לא', nextNodeId: 'monitor' },
      ],
    },
    'emergency-action': {
      type: 'action',
      title: 'פעל/י עכשיו',
      body: 'התקשר/י מיד לשירותי חירום.',
      priority: 'critical',
      nextNodeId: 'monitor',
    },
    monitor: {
      type: 'terminal',
      title: 'המשך/י להשגיח',
      body: 'אם מופיעה סכנה מיידית, חזור/י לשלב החירום.',
    },
  },
} as const

describe('validateProtocol', () => {
  it('accepts a valid protocol', () => {
    const result = validateProtocol(sampleProtocol)

    expect(result.valid).toBe(true)
    expect(result.errors).toEqual([])
  })

  it('rejects missing node references', () => {
    const result = validateProtocol({
      ...sampleProtocol,
      nodes: {
        ...sampleProtocol.nodes,
        'immediate-danger': {
          ...sampleProtocol.nodes['immediate-danger'],
          options: [
            { label: 'כן', nextNodeId: 'missing-node' },
            { label: 'לא', nextNodeId: 'monitor' },
          ],
        },
      },
    })

    expect(result.valid).toBe(false)
    expect(result.errors.join('\n')).toContain('missing-node')
  })

  it('warns on deep flows', () => {
    const deepProtocol = {
      ...sampleProtocol,
      nodes: {
        ...sampleProtocol.nodes,
        'immediate-danger': {
          type: 'question',
          title: 'האם קיימת סכנה מיידית?',
          options: [
            { label: 'כן', nextNodeId: 'step-1' },
            { label: 'לא', nextNodeId: 'step-1' },
          ],
        },
        'step-1': {
          type: 'question',
          title: 'שאלה נוספת?',
          options: [{ label: 'כן', nextNodeId: 'step-2' }, { label: 'לא', nextNodeId: 'step-2' }],
        },
        'step-2': {
          type: 'question',
          title: 'עוד שאלה?',
          options: [{ label: 'כן', nextNodeId: 'step-3' }, { label: 'לא', nextNodeId: 'step-3' }],
        },
        'step-3': {
          type: 'question',
          title: 'שאלה אחרונה?',
          options: [{ label: 'כן', nextNodeId: 'step-4' }, { label: 'לא', nextNodeId: 'step-4' }],
        },
        'step-4': {
          type: 'question',
          title: 'שאלה נוספת מאוד?',
          options: [{ label: 'כן', nextNodeId: 'step-5' }, { label: 'לא', nextNodeId: 'step-5' }],
        },
        'step-5': {
          type: 'question',
          title: 'שאלה סופית?',
          options: [{ label: 'כן', nextNodeId: 'monitor' }, { label: 'לא', nextNodeId: 'monitor' }],
        },
      },
    }

    const result = validateProtocol(deepProtocol)

    expect(result.valid).toBe(true)
    expect(result.warnings.length).toBeGreaterThan(0)
  })

  it('accepts the checked-in sample protocol yaml', () => {
    const protocolYaml = readFileSync(resolve(process.cwd(), 'src/protocols/unknown-crisis.v1.yaml'), 'utf8')
    const parsed = YAML.parse(protocolYaml) as unknown

    const result = validateProtocol(parsed)

    expect(result.valid).toBe(true)
    expect(result.errors).toEqual([])
  })
})
