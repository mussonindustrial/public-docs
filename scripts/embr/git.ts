import { execFileSync } from 'node:child_process'

export type Git = {
  run: (...args: string[]) => string
  readBlobs: (specs: string[]) => Map<string, Buffer | null>
  readFiles: (specs: string[]) => Map<string, string | null>
}

const maxBuffer = 256 * 1024 * 1024

export function createGit(repository: string): Git {
  const run = (...args: string[]) =>
    execFileSync('git', ['-C', repository, ...args], { encoding: 'utf8', maxBuffer })

  const readBlobs = (specs: string[]) => {
    const output = execFileSync('git', ['-C', repository, 'cat-file', '--batch'], {
      input: specs.join('\n') + '\n',
      maxBuffer,
    })
    return parseCatFileBatch(specs, output)
  }

  const readFiles = (specs: string[]) =>
    new Map([...readBlobs(specs)].map(([spec, blob]) => [spec, blob?.toString('utf8') ?? null]))

  return { run, readBlobs, readFiles }
}

function parseCatFileBatch(specs: string[], output: Buffer) {
  const blobs = new Map<string, Buffer | null>()
  let offset = 0
  for (const spec of specs) {
    const headerEnd = output.indexOf(0x0a, offset)
    const header = output.subarray(offset, headerEnd).toString('utf8')
    offset = headerEnd + 1
    if (header.endsWith(' missing') || header.endsWith(' ambiguous')) {
      blobs.set(spec, null)
      continue
    }
    const size = Number(header.split(' ')[2])
    blobs.set(spec, output.subarray(offset, offset + size))
    offset += size + 1
  }
  return blobs
}
