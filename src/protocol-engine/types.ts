export type Locale = string

export type ProtocolActionLink = {
  label: string
  href: string
}

export type ProtocolQuestionOption = {
  label: string
  nextNodeId: string
}

export type BaseProtocolNode = {
  title: string
  body?: string
}

export type QuestionNode = BaseProtocolNode & {
  type: 'question'
  options: ProtocolQuestionOption[]
}

export type ActionNode = BaseProtocolNode & {
  type: 'action'
  priority?: 'normal' | 'critical'
  sayThis?: string[]
  askThis?: string[]
  doThis?: string[]
  avoidThis?: string[]
  actions?: ProtocolActionLink[]
  nextNodeId?: string
}

export type TerminalNode = BaseProtocolNode & {
  type: 'terminal'
}

export type ProtocolNode = QuestionNode | ActionNode | TerminalNode

export type Protocol = {
  id: string
  title: string
  locale: Locale
  version?: string
  startNodeId: string
  nodes: Record<string, ProtocolNode>
}

export type ProtocolValidationResult = {
  valid: boolean
  errors: string[]
  warnings: string[]
}
