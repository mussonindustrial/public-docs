import type { GitHubAsset } from './github.ts'
import type { ModuleDownload, ModuleSummary } from './types.ts'

export type ModuleFileName = {
  assetModule: string
  version: string
}

export type ShippedModule = ModuleFileName & {
  asset: GitHubAsset
}

const moduleFileNamePattern = /^Embr-(.+)-Ignition[^-]+-(.+)\.modl$/

export function parseModuleFileName(fileName: string): ModuleFileName | null {
  const match = moduleFileNamePattern.exec(fileName)
  return match ? { assetModule: match[1], version: match[2] } : null
}

export function isFileForModule(fileName: ModuleFileName, module: ModuleSummary): boolean {
  const assetModule = fileName.assetModule.toLowerCase()
  return assetModule === module.id || module.name.toLowerCase().includes(assetModule)
}

export function parseShippedModules(assets: GitHubAsset[]): ShippedModule[] {
  return assets.flatMap((asset) => {
    const fileName = parseModuleFileName(asset.name)
    return fileName ? [{ ...fileName, asset }] : []
  })
}

export function identifyShippedModule(
  shipped: ShippedModule,
  knownModules: ModuleSummary[],
): ModuleSummary {
  const module = knownModules.find((candidate) => isFileForModule(shipped, candidate))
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
