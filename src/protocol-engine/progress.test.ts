import { describe, expect, it } from 'vitest'

import { getProtocolProgress } from './progress'
import type { Protocol } from './types'

const protocol: Protocol = {
  id: 'progress-demo',
  title: 'Progress Demo',
  locale: 'he-IL',
  startNodeId: 'start',
  nodes: {
    start: {
      type: 'question',
      title: 'Start?',
      options: [
        { label: 'Long', nextNodeId: 'long-action' },
        { label: 'Short', nextNodeId: 'short-question' },
      ],
    },
    'long-action': {
      type: 'action',
      title: 'Long action',
      nextNodeId: 'long-action-2',
    },
    'long-action-2': {
      type: 'action',
      title: 'Long action 2',
      nextNodeId: 'long-terminal',
    },
    'long-terminal': {
      type: 'terminal',
      title: 'Done',
    },
    'short-question': {
      type: 'question',
      title: 'Short?',
      options: [
        { label: 'Yes', nextNodeId: 'shared-terminal' },
        { label: 'No', nextNodeId: 'shared-terminal' },
      ],
    },
    'shared-terminal': {
      type: 'terminal',
      title: 'Finish',
    },
    loop: {
      type: 'question',
      title: 'Loop?',
      options: [
        { label: 'Back', nextNodeId: 'start' },
        { label: 'Exit', nextNodeId: 'shared-terminal' },
      ],
    },
  },
}

describe('getProtocolProgress', () => {
  it('counts the longest path from start to any terminal', () => {
    const progress = getProtocolProgress(protocol, 'start')

    expect(progress.totalSegments).toBe(3)
    expect(progress.emptySegments).toBe(3)
    expect(progress.filledSegments).toBe(0)
  })

  it('advances by at least one segment on each question step', () => {
    const progress = getProtocolProgress(protocol, 'short-question')

    expect(progress.totalSegments).toBe(3)
    expect(progress.emptySegments).toBe(1)
    expect(progress.filledSegments).toBe(2)
  })

  it('includes action nodes in the segment count', () => {
    const progress = getProtocolProgress(protocol, 'long-action')

    expect(progress.totalSegments).toBe(3)
    expect(progress.emptySegments).toBe(2)
    expect(progress.filledSegments).toBe(1)
  })

  it('treats terminal nodes as fully complete', () => {
    const progress = getProtocolProgress(protocol, 'shared-terminal')

    expect(progress.emptySegments).toBe(0)
    expect(progress.filledSegments).toBe(3)
  })

  it('handles cycles without hanging', () => {
    const progress = getProtocolProgress(protocol, 'loop')

    expect(progress.totalSegments).toBe(3)
    expect(progress.emptySegments).toBe(4)
    expect(progress.filledSegments).toBe(0)
  })
})
