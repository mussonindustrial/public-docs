import Heading from '@theme/Heading'
import Layout from '@theme/Layout'
import type { ReactNode } from 'react'

type EmbrPageProps = {
  title: string
  description: string
  children: ReactNode
}

export function EmbrPage({ title, description, children }: EmbrPageProps) {
  return (
    <Layout title={title} description={description}>
      <main className="container margin-vert--lg">
        <Heading as="h1">{title}</Heading>
        <p>{description}</p>
        {children}
      </main>
    </Layout>
  )
}
