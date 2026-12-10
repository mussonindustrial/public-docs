import type { GitHubAsset } from './github.ts'
import type { ModuleDownload, ModuleSummary } from './types.ts'

export type ShippedModule = {
  assetModule: string
  version: string
  asset: GitHubAsset
}

const moduleAssetPattern = /^Embr-(.+)-Ignition[^-]+-(.+)\.modl$/

export function parseShippedModules(assets: GitHubAsset[]): ShippedModule[] {
  return assets.flatMap((asset) => {
    const match = moduleAssetPattern.exec(asset.name)
    return match ? [{ assetModule: match[1], version: match[2], asset }] : []
  })
}

export function identifyShippedModule(
  shipped: ShippedModule,
  knownModules: ModuleSummary[],
): ModuleSummary {
  const assetModule = shipped.assetModule.toLowerCase()
  const module = knownModules.find(
    ({ id, name }) => id === assetModule || name.toLowerCase().includes(assetModule),
  )
  if (!module) {
    throw new Error(`No Embr module matches release asset ${shipped.asset.name}`)
  }
  return module
}

export function toModuleDownload(asset: GitHubAsset): ModuleDownload {
  return {
    fileName: asset.name,
    url: asset.browser_download_url,
    size: asset.size,
    sha256: asset.digest?.replace(/^sha256:/, '') ?? null,
  }
}
