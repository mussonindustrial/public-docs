import { execFileSync } from 'node:child_process'

export type GitHubAsset = {
  name: string
  browser_download_url: string
  size: number
  digest: string | null
}

export type GitHubRelease = {
  tag_name: string
  published_at: string | null
  assets: GitHubAsset[]
}

const pageSize = 100

export async function fetchGitHubReleases(repository: string, token?: string) {
  const releases = new Map<string, GitHubRelease>()
  for (let page = 1; ; page++) {
    const batch = await fetchReleasePage(repository, page, token)
    batch.forEach((release) => releases.set(release.tag_name, release))
    if (batch.length < pageSize) return releases
  }
}

async function fetchReleasePage(repository: string, page: number, token?: string) {
  const url = `https://api.github.com/repos/${repository}/releases?per_page=${pageSize}&page=${page}`
  const response = await fetch(url, {
    headers: {
      Accept: 'application/vnd.github+json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  })
  if (!response.ok) {
    throw new Error(`GitHub releases request failed (${response.status}): ${url}`)
  }
  return (await response.json()) as GitHubRelease[]
}

export function resolveGitHubToken(): string | undefined {
  if (process.env.GITHUB_TOKEN) return process.env.GITHUB_TOKEN
  try {
    return execFileSync('gh', ['auth', 'token'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim()
  } catch {
    console.warn('No GITHUB_TOKEN and no GitHub CLI login: build previews are skipped')
    return undefined
  }
}
