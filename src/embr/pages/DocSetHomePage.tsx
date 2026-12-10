import { Redirect } from '@docusaurus/router'
import { useDocsVersionCandidates } from '@docusaurus/plugin-content-docs/client'
import Layout from '@theme/Layout'

type DocSetHomePageProps = { pluginId: string }

export default function DocSetHomePage({ pluginId }: DocSetHomePageProps) {
  return (
    <Layout>
      <PreferredVersionRedirect pluginId={pluginId} />
    </Layout>
  )
}

function PreferredVersionRedirect({ pluginId }: DocSetHomePageProps) {
  const [version] = useDocsVersionCandidates(pluginId)
  const mainDoc = version.docs.find((doc) => doc.id === version.mainDocId)!
  return <Redirect to={mainDoc.path} />
}
