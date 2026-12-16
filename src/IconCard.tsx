import { useEffect, useState } from 'react'
import { Button, Input } from './components/controls'
import type { Icon } from './icons'

function IconPreview({ path, label, onCopy }: { path: string; label: string; onCopy: (path: string) => Promise<boolean> }) {
  const [confirmation, setConfirmation] = useState<number | null>(null)

  useEffect(() => {
    if (confirmation === null) return
    const timeout = window.setTimeout(() => setConfirmation(null), 1000)
    return () => window.clearTimeout(timeout)
  }, [confirmation])

  async function copy() {
    const copied = await onCopy(path)
    setConfirmation((previous) => copied ? (previous ?? 0) + 1 : null)
  }

  return (
    <Button
      className="group relative grid cursor-pointer touch-manipulation place-items-center px-3 py-5 hover:bg-hover focus-visible:-outline-offset-4 motion-safe:transition-colors motion-safe:duration-200"
      aria-label={`Copy SVG URL for ${label}`}
      onClick={() => void copy()}
    >
      <img
        src={path}
        width="56"
        height="56"
        alt=""
        loading="lazy"
        className={`motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out ${confirmation === null ? 'motion-safe:group-hover:-translate-y-1 motion-safe:group-hover:scale-110' : ''}`}
      />
      {confirmation !== null && (
        <span key={confirmation} aria-hidden="true" className="icon-copy-check pointer-events-none absolute grid size-14 place-items-center rounded-xl bg-accent text-white">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="m5 12 4 4L19 6" />
          </svg>
        </span>
      )}
    </Button>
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
      return true
    } catch {
      setFallbackText(url)
      onAction('Couldn’t copy the SVG URL. Select and copy the URL in the card.')
      return false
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
