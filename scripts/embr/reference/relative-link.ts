import { dirname, relative, sep } from 'node:path'

export function relativeLink(fromPage: string, toPage: string) {
  const link = relative(dirname(fromPage), toPage).split(sep).join('/')
  return link.startsWith('.') ? link : `./${link}`
}
