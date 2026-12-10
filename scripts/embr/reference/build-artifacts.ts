import { listModls } from './modl.ts'
import { downloadOnce } from './downloads.ts'

type WorkflowRun = { id: number; head_sha: string }
type Artifact = { name: string; expired: boolean; archive_download_url: string }

const api = 'https://api.github.com/repos/mussonindustrial/embr'

export async function fetchBranchModls(branch: string, token: string): Promise<Map<string, Uint8Array> | null> {
  const run = await latestSuccessfulBuild(branch, token)
  if (!run) {
    console.warn(`No successful Embr build for ${branch} yet`)
    return null
  }
  const artifacts = await githubJson<{ artifacts: Artifact[] }>(`${api}/actions/runs/${run.id}/artifacts`, token)
  const artifact = artifacts.artifacts.find((candidate) => !candidate.expired)
  if (!artifact) {
    console.warn(`Embr build ${run.id} for ${branch} has no unexpired module artifact`)
    return null
  }
  return listModls(await downloadOnce(artifact.archive_download_url, token))
}

async function latestSuccessfulBuild(branch: string, token: string): Promise<WorkflowRun | null> {
  const query = new URLSearchParams({ branch, status: 'success', per_page: '1' })
  const runs = await githubJson<{ workflow_runs: WorkflowRun[] }>(
    `${api}/actions/workflows/build.yml/runs?${query}`,
    token,
  )
  return runs.workflow_runs[0] ?? null
}

async function githubJson<T>(url: string, token: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}` },
  })
  if (!response.ok) throw new Error(`GitHub request failed (${response.status}): ${url}`)
  return (await response.json()) as T
}
