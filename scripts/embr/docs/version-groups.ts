export type DocSnapshot = {
  ref: string
  treeHash: string
  version: string
}

export type DocSnapshotGroup = {
  ref: string
  versions: string[]
}

export function groupUnchangedSnapshots(snapshotsOldestFirst: DocSnapshot[]): DocSnapshotGroup[] {
  const groups: (DocSnapshotGroup & { treeHash: string })[] = []
  for (const snapshot of snapshotsOldestFirst) {
    const current = groups.at(-1)
    if (current && current.treeHash === snapshot.treeHash) {
      current.ref = snapshot.ref
      if (current.versions.at(-1) !== snapshot.version) current.versions.push(snapshot.version)
      continue
    }
    groups.push({ ref: snapshot.ref, treeHash: snapshot.treeHash, versions: [snapshot.version] })
  }
  return groups.map(({ ref, versions }) => ({ ref, versions }))
}
