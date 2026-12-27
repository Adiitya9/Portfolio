import { useState } from 'react'

interface ArtworkProps {
  file: string
  fallback?: string
  width: number
  height: number
  className?: string
  priority?: boolean
}

export default function Artwork({ file, fallback, width, height, className, priority }: ArtworkProps) {
  const [source, setSource] = useState<string | undefined>(file)
  if (!source) return null

  return (
    <img
      alt=""
      className={className}
      width={width}
      height={height}
      decoding="async"
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      src={import.meta.env.BASE_URL + source}
      onError={() => setSource(source === file ? fallback : undefined)}
    />
  )
}
