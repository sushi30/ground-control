const adminNodeRoutePrefix = '/admin/node/'

const normalizePathname = (pathname: string) => (pathname !== '/' ? pathname.replace(/\/+$/, '') || '/' : pathname)

export const buildAdminNodePath = (nodeId: string) => `${adminNodeRoutePrefix}${encodeURIComponent(nodeId)}`

export const getAdminNodeIdFromPath = (pathname: string): string | null => {
  const normalizedPathname = normalizePathname(pathname)
  const match = normalizedPathname.match(/^\/admin\/node\/([^/]+)$/)

  if (!match) return null

  try {
    return decodeURIComponent(match[1])
  } catch {
    return null
  }
}
