import { useState } from 'react'
import { Button, Input } from './components/controls'
import type { Icon } from './icons'

function IconPreview({ path, label, onCopy }: { path: string; label: string; onCopy: (path: string) => Promise<void> }) {
  return (
    <div className="group relative grid justify-items-center px-3 py-5">
      <img src={path} width="56" height="56" alt="" loading="lazy" />
      <Button
        className="absolute top-2 right-2 grid size-11 cursor-pointer place-items-center rounded-md border border-control bg-white hover:bg-hover focus-visible:opacity-100 group-hover:opacity-100 [@media(hover:hover)]:opacity-0"
        aria-label={`Copy SVG URL for ${label}`}
        title="Copy SVG URL"
        onClick={() => void onCopy(path)}
      >
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
          <path d="M10 13a4 4 0 0 0 5.7 0l3.3-3.3a4 4 0 1 0-5.7-5.7l-1.4 1.4m2.1 5.6a4 4 0 0 0-5.7 0L5 14.3a4 4 0 1 0 5.7 5.7l1.4-1.4" />
        </svg>
      </Button>
    </div>
  )
}

export function IconCard({ icon, onAction }: { icon: Icon; onAction: (message: string) => void }) {
  const [fallbackText, setFallbackText] = useState('')
  const path = `/icons/${icon.slug}.svg`

  async function copyUrl(previewPath: string) {
    const url = new URL(previewPath, window.location.origin).href
    try {
      await navigator.clipboard.writeText(url)
      setFallbackText('')
      onAction('SVG URL copied.')
    } catch {
      setFallbackText(url)
      onAction('Couldn’t copy the SVG URL. Select and copy the URL in the card.')
    }
  }

  return (
    <li className="min-w-0 overflow-hidden rounded-xl border border-line bg-white">
      <div className={`grid divide-x divide-line border-b border-line ${icon.hasLight ? 'grid-cols-2' : 'grid-cols-1'}`}>
        {icon.hasLight && (
          <IconPreview path={`/icons/${icon.slug}-light.svg`} label={`${icon.name} (light)`} onCopy={copyUrl} />
        )}
        <IconPreview path={path} label={icon.hasLight ? `${icon.name} (dark)` : icon.name} onCopy={copyUrl} />
      </div>

      <div className="p-4">
        <h3 className="text-lg font-semibold tracking-tight">{icon.name}</h3>
        <p className="mt-1 text-sm text-muted">{icon.category}</p>
        {fallbackText && (
          <Input
            className="mt-2 w-full rounded-md border border-control px-2 py-2 font-mono text-xs"
            aria-label={`Copyable SVG URL for ${icon.name}`}
            value={fallbackText}
            readOnly
            onFocus={(event) => event.currentTarget.select()}
          />
        )}
      </div>
    </li>
  )
}
