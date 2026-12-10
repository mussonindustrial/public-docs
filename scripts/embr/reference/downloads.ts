const downloads = new Map<string, Promise<Uint8Array>>()

export function downloadOnce(url: string, token?: string): Promise<Uint8Array> {
  if (!downloads.has(url)) downloads.set(url, download(url, token))
  return downloads.get(url)!
}

async function download(url: string, token?: string) {
  const response = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`)
  return new Uint8Array(await response.arrayBuffer())
}
