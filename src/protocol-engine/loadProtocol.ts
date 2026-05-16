import { readFile } from 'node:fs/promises'
import YAML from 'yaml'
import { validateProtocol } from './validateProtocol'
import type { Protocol } from './types'

export const loadProtocolFromYaml = (source: string): Protocol => {
  const parsed = YAML.parse(source) as unknown
  const result = validateProtocol(parsed)

  if (!result.valid) {
    throw new Error(`Invalid protocol:\n${result.errors.map((error) => `- ${error}`).join('\n')}`)
  }

  if (result.warnings.length > 0) {
    console.warn(result.warnings.join('\n'))
  }

  return parsed as Protocol
}

export const loadProtocolFromFile = async (filePath: string): Promise<Protocol> => {
  const yaml = await readFile(filePath, 'utf8')
  return loadProtocolFromYaml(yaml)
}
