import { useMemo, useRef, useState } from 'react'
import { Button, Input, Label } from './components/controls'
import { alphaBounds, badgeSize, prepareIcon } from './icon-svg'

async function measureArtwork(svg: string) {
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const canvas = document.createElement('canvas')
    const { naturalWidth: width, naturalHeight: height } = image
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) throw new Error('Your browser could not read the artwork.')
    context.drawImage(image, 0, 0)
    return alphaBounds(context.getImageData(0, 0, width, height).data, width, height, 4)
  } finally {
    URL.revokeObjectURL(url)
  }
}

function normalizeHex(input: string) {
  const hex = input.trim().replace(/^#/, '').toLowerCase()
  if (/^[a-f0-9]{6}$/.test(hex)) return `#${hex}`
  if (/^[a-f0-9]{3}$/.test(hex)) return `#${[...hex].map((digit) => digit + digit).join('')}`
  return null
}

type Upload =
  | { status: 'idle' | 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; icon: Awaited<ReturnType<typeof prepareIcon>>; slug: string }

const downloadClass = 'inline-flex min-h-11 items-center justify-center rounded-lg bg-accent px-5 text-sm font-semibold text-white'

export default function Creator() {
  const [upload, setUpload] = useState<Upload>({ status: 'idle' })
  const [hex, setHex] = useState('#242938')
  const [color, setColor] = useState(hex)
  const [hexTouched, setHexTouched] = useState(false)
  const request = useRef(0)
  const invalidHex = !normalizeHex(hex)
  const showHexError = hexTouched && invalidHex
  const icon = upload.status === 'ready' ? upload.icon : null
  const preview = useMemo(
    () => icon ? `data:image/svg+xml;charset=utf-8,${encodeURIComponent(icon.render(color))}` : undefined,
    [icon, color],
  )

  function changeColor(value: string) {
    setHex(value)
    const normalized = normalizeHex(value)
    if (normalized) setColor(normalized)
  }

  async function readFile(file: File | undefined) {
    const current = ++request.current
    if (!file) {
      setUpload({ status: 'idle' })
      return
    }
    setUpload({ status: 'loading' })
    try {
      if (!/\.svg$/i.test(file.name)) throw new Error('Choose an SVG file.')
      if (file.size > 256 * 1024) throw new Error('Choose an SVG smaller than 256 KiB.')
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
      const icon = await prepareIcon(text, measureArtwork)
      const slug = file.name.slice(0, -4).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      if (request.current === current) setUpload({ status: 'ready', icon, slug: slug || 'icon' })
    } catch (error) {
      if (request.current === current) {
        setUpload({ status: 'error', message: error instanceof Error ? error.message : 'Could not read this SVG.' })
      }
    }
  }

  return (
    <main>
      <header className="border-b border-line bg-hero">
        <div className="mx-auto max-w-5xl px-5 pt-6 pb-9 sm:px-8 sm:pb-12">
          <a href="/" className="inline-flex min-h-11 items-center gap-2 rounded-sm text-sm font-semibold underline-offset-4 hover:underline">
            <span aria-hidden="true">←</span> Icon gallery
          </a>
          <h1 className="mt-3 font-serif text-4xl leading-none sm:text-6xl">Icon creator</h1>
          <p className="mt-4 text-muted">Turn an SVG symbol into a rounded icon.</p>
        </div>
      </header>

      <div className="mx-auto grid max-w-5xl gap-8 px-5 py-8 sm:px-8 sm:py-12 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] md:gap-12">
        <div className="min-w-0 space-y-6">
          <div>
            <Label htmlFor="symbol" className="font-semibold">Upload SVG symbol</Label>
            <Input
              id="symbol"
              type="file"
              accept=".svg,image/svg+xml"
              onChange={(event) => void readFile(event.currentTarget.files?.[0])}
              aria-invalid={upload.status === 'error'}
              aria-describedby={upload.status === 'error' ? 'symbol-hint symbol-error' : 'symbol-hint'}
              className="min-h-11 w-full rounded-lg border border-control bg-white text-sm text-muted file:mr-3 file:min-h-11 file:cursor-pointer file:border-0 file:border-r file:border-line file:bg-hover file:px-3 file:font-semibold file:text-ink aria-invalid:border-red-700"
            />
            <p id="symbol-hint" className="mt-2 text-sm text-muted">SVG only, up to 256 KiB. Your file stays on this device.</p>
            <p id="symbol-error" className="mt-1 text-sm text-red-800 empty:mt-0" aria-live="polite">
              {upload.status === 'error' ? upload.message : ''}
            </p>
          </div>

          <div>
            <Label htmlFor="hex" className="font-semibold">Background hex color</Label>
            <div className="flex gap-2">
              <Input
                aria-label="Pick background color"
                type="color"
                value={color}
                onChange={(event) => changeColor(event.currentTarget.value)}
                className="size-11 shrink-0 cursor-pointer rounded-lg border border-control bg-white p-1"
              />
              <Input
                id="hex"
                value={hex}
                onChange={(event) => changeColor(event.currentTarget.value)}
                onBlur={() => setHexTouched(true)}
                aria-invalid={showHexError}
                aria-describedby={showHexError ? 'hex-error' : undefined}
                spellCheck={false}
                autoComplete="off"
                className="min-h-11 w-full min-w-0 rounded-lg border border-control px-3 font-mono text-base aria-invalid:border-red-700"
              />
            </div>
            <p id="hex-error" className="mt-2 text-sm text-red-800 empty:mt-0" aria-live="polite">
              {showHexError ? 'Enter a 3- or 6-digit hex color, such as #242938.' : ''}
            </p>
          </div>

        </div>

        <section aria-labelledby="preview-heading" className="min-w-0 overflow-hidden rounded-xl border border-line">
          <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
            <h2 id="preview-heading" className="font-semibold">Preview</h2>
            <span className="text-sm tabular-nums text-muted">{badgeSize} × {badgeSize} px</span>
          </div>
          <div className="icon-preview-grid grid min-h-60 place-items-center p-6 sm:min-h-80">
            {preview ? (
              <img src={preview} alt="Finished rounded icon" width={badgeSize} height={badgeSize} className="h-auto w-52 max-w-full sm:w-64" />
            ) : (
              <div className="grid aspect-square w-52 max-w-full place-items-center rounded-[23.4375%] border border-dashed border-control bg-white px-5 text-center text-sm text-muted sm:w-64">
                {upload.status === 'loading' ? 'Preparing preview…' : 'Upload an SVG to see it here'}
              </div>
            )}
          </div>
          <div className="flex justify-end border-t border-line px-4 py-3 sm:px-5">
            {preview && upload.status === 'ready' && !invalidHex ? (
              <a className={`${downloadClass} hover:bg-[#3e492e]`} href={preview} download={`${upload.slug}-${color.slice(1)}.svg`}>
                Download SVG
              </a>
            ) : (
              <Button className={`${downloadClass} opacity-50`} disabled>Download SVG</Button>
            )}
          </div>
          <p role="status" className="sr-only">
            {upload.status === 'loading' ? 'Preparing preview.' : upload.status === 'ready' ? 'Preview ready.' : ''}
          </p>
        </section>
      </div>
    </main>
  )
}
