import { SaxesParser } from 'saxes'

const svgNamespace = 'http://www.w3.org/2000/svg'
export const badgeSize = 256
const artworkSize = 180
const elements = new Set(
  'svg g defs symbol use path rect circle ellipse line polyline polygon linearGradient radialGradient stop clipPath mask pattern'.split(' '),
)
const presentation = new Set(
  'color fill fill-opacity fill-rule stroke stroke-width stroke-linecap stroke-linejoin stroke-miterlimit stroke-dasharray stroke-dashoffset stroke-opacity opacity clip-path clip-rule mask stop-color stop-opacity display visibility vector-effect paint-order shape-rendering'.split(' '),
)
const geometry = new Set(
  'id viewBox preserveAspectRatio transform x y x1 y1 x2 y2 width height rx ry cx cy r d points pathLength fx fy fr offset gradientUnits gradientTransform spreadMethod clipPathUnits maskUnits maskContentUnits patternUnits patternContentUnits patternTransform'.split(' '),
)
const resource = new Set(['fill', 'stroke', 'clip-path', 'mask'])
const fragment = /^#[a-zA-Z0-9_.:-]+$/
const escapeXml = (value: string) => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const attributes = (map: Map<string, string>) => [...map].map(([name, value]) => ` ${name}="${escapeXml(value)}"`).join('')

function readArtwork(input: string) {
  const parser = new SaxesParser({ xmlns: true })
  const body: string[] = []
  let root: Map<string, string> | undefined
  let depth = 0
  let ignoredDepth = 0

  function property(name: string, value: string) {
    const reference = /^url\(\s*(['"]?)(#[a-zA-Z0-9_.:-]+)\1\s*\)$/i.exec(value)
    if (resource.has(name) && reference) return `url(${reference[2]})`
    const color = /^(?:rgba?|hsla?)\([+\-\d.%\s,/]+\)$/i.test(value)
    if (resource.has(name) && !color && !/^[#\w.-]+$/.test(value)) {
      throw new Error(`Unsupported ${name} value. Use a color or a local SVG reference.`)
    }
    return value
  }

  parser.on('doctype', () => { throw new Error('SVG document types are unsupported.') })
  parser.on('processinginstruction', () => { throw new Error('SVG processing instructions are unsupported.') })
  parser.on('opentag', (tag) => {
    depth++
    if (depth > 64) throw new Error('SVG nesting exceeds 64 levels.')
    if (ignoredDepth) return
    const element = tag.local
    if (depth > 1 && ['title', 'desc', 'metadata'].includes(element)) {
      ignoredDepth = depth
      return
    }
    if ((tag.uri && tag.uri !== svgNamespace) || !elements.has(element) || (depth === 1 && element !== 'svg')) {
      throw new Error(`Unsupported SVG element <${tag.name}>. Export the logo as vector shapes.`)
    }

    const attrs = new Map<string, string>()
    let style
    for (const { local, uri, value } of Object.values(tag.attributes)) {
      if (uri === 'http://www.w3.org/2000/xmlns/') continue
      if (!uri && (local === 'class' || local === 'version')) continue
      if (local === 'href' && (!uri || uri === 'http://www.w3.org/1999/xlink')) {
        if (!fragment.test(value) || attrs.has('href')) throw new Error('SVG links must be local references.')
        attrs.set('href', value)
      } else if (!uri && local === 'style') {
        style = value
      } else if (!uri && (geometry.has(local) || presentation.has(local))) {
        attrs.set(local, property(local, value.trim()))
      } else {
        throw new Error(`Unsupported SVG attribute "${local}". Export with presentation attributes.`)
      }
    }
    for (const declaration of (style ?? '').split(';').map((item) => item.trim()).filter(Boolean)) {
      const separator = declaration.indexOf(':')
      const name = declaration.slice(0, separator).trim()
      if (separator < 0 || !presentation.has(name)) throw new Error(`Unsupported SVG style "${name}".`)
      attrs.set(name, property(name, declaration.slice(separator + 1).trim()))
    }
    if (depth === 1) {
      root = attrs
    } else {
      body.push(`<${element}${attributes(attrs)}>`)
    }
  })
  parser.on('closetag', ({ local }) => {
    if (depth === ignoredDepth) ignoredDepth = 0
    else if (depth > 1 && !ignoredDepth) body.push(`</${local}>`)
    depth--
  })
  parser.write(input).close()

  if (!root) throw new Error('Provide an SVG document.')
  const rootAttrs = root

  const length = (name: string) => {
    const value = rootAttrs.get(name) ?? ''
    return /^[\d.]+(?:px)?$/.test(value) ? Number(value.replace(/px$/, '')) : NaN
  }
  const width = length('width')
  const height = length('height')
  const viewBox = (root.get('viewBox') ?? `0 0 ${width} ${height}`).trim().split(/[\s,]+/).map(Number)
  if (viewBox.length !== 4 || !viewBox.every(Number.isFinite) || viewBox[2] <= 0 || viewBox[3] <= 0) {
    throw new Error('Provide a valid viewBox or positive pixel width and height.')
  }
  const ratio = width > 0 && height > 0 ? width / height : viewBox[2] / viewBox[3]
  const probeWidth = Math.round(1024 * Math.min(1, ratio))
  const probeHeight = Math.round(1024 * Math.min(1, 1 / ratio))
  if (probeWidth < 1 || probeHeight < 1) throw new Error('The SVG canvas is too narrow to measure.')

  root.delete('x')
  root.delete('y')
  root.set('viewBox', viewBox.join(' '))
  root.set('width', String(probeWidth))
  root.set('height', String(probeHeight))
  return `<svg xmlns="${svgNamespace}" overflow="hidden"${attributes(root)}>${body.join('')}</svg>`
}

export type Bounds = {
  left: number
  top: number
  right: number
  bottom: number
  width: number
  height: number
}

export function alphaBounds(data: ArrayLike<number>, width: number, height: number, channels: number): Bounds {
  let left = width
  let top = height
  let right = 0
  let bottom = 0
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!data[(y * width + x + 1) * channels - 1]) continue
      left = Math.min(left, x)
      top = Math.min(top, y)
      right = Math.max(right, x + 1)
      bottom = Math.max(bottom, y + 1)
    }
  }
  if (left >= right) throw new Error('The SVG has no visible artwork.')
  return { left, top, right, bottom, width: right - left, height: bottom - top }
}

export async function prepareIcon(input: string, measure: (svg: string) => Promise<Bounds>) {
  const artwork = readArtwork(input)
  const source = await measure(artwork)
  const scale = artworkSize / Math.max(source.width, source.height)
  const x = (badgeSize - (source.left + source.right) * scale) / 2
  const y = (badgeSize - (source.top + source.bottom) * scale) / 2
  const mark = `<g transform="translate(${x} ${y}) scale(${scale})">${artwork}</g>`
  const badge = (content: string) => `<svg xmlns="${svgNamespace}" width="${badgeSize}" height="${badgeSize}" viewBox="0 0 ${badgeSize} ${badgeSize}">\n${content}\n</svg>\n`
  const bounds = await measure(badge(mark))
  if (Math.abs(bounds.width - source.width * scale) > 3
    || Math.abs(bounds.height - source.height * scale) > 3
    || Math.abs(bounds.left + bounds.right - badgeSize) > 3
    || Math.abs(bounds.top + bounds.bottom - badgeSize) > 3) {
    throw new Error('The rendered logo did not fit as expected. Try a tightly cropped vector export.')
  }
  return {
    bounds,
    render: (color: string) => badge(`<rect width="${badgeSize}" height="${badgeSize}" rx="60" fill="${escapeXml(color)}"/>\n${mark}`),
  }
}
