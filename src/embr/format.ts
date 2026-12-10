const megabyte = 1024 * 1024

export const formatFileSize = (bytes: number) => `${(bytes / megabyte).toFixed(1)} MB`

export const formatPublishedDate = (publishedAt: string | null) =>
  publishedAt
    ? new Date(publishedAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
      })
    : 'Unpublished'

export const lineLabel = (line: string) => `Ignition ${line}`
