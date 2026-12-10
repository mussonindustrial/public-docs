import styles from './styles.module.css'

const scopeLabels: Record<string, string> = { gateway: 'Gateway', client: 'Vision Client', designer: 'Designer' }

export function ScopeList({ scopes }: { scopes: string[] }) {
  return (
    <p className={styles.meta}>
      <strong>Scope</strong> {scopes.map((scope) => scopeLabels[scope] ?? scope).join(', ')}
    </p>
  )
}
