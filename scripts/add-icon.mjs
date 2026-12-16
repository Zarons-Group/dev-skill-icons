import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises'
import { basename, extname, join } from 'node:path'
import { createInterface } from 'node:readline'
import sharp from 'sharp'
import { alphaBounds, badgeSize, prepareIcon } from '../src/icon-svg.ts'

async function visibleBounds(svg) {
  const { data, info } = await sharp(Buffer.from(svg), { limitInputPixels: 1024 ** 2 })
    .toColourspace('srgb').ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  return alphaBounds(data, info.width, info.height, info.channels)
}

async function main() {
  if (process.argv.length > 2) throw new Error('Run npm run icon:add without arguments.')

  const publicDir = join(import.meta.dirname, '../public')
  const workDir = join(publicDir, 'work')
  await mkdir(workDir, { recursive: true })
  const files = (await readdir(workDir, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && extname(entry.name).toLowerCase() === '.svg')
    .map((entry) => entry.name)
    .sort()
  if (!files.length) throw new Error('Put a symbol SVG in public/work and run the command again.')
  console.log('Available symbols:')
  for (const file of files) console.log(`  ${file}`)

  const terminal = createInterface({ input: process.stdin, output: process.stdout })
  const answers = terminal[Symbol.asyncIterator]()
  async function ask(prompt, findValue, hint) {
    for (;;) {
      terminal.setPrompt(prompt)
      terminal.prompt()
      const answer = await answers.next()
      if (answer.done) throw new Error('Preview canceled.')
      const value = findValue(answer.value.trim())
      if (value) return value
      console.log(hint)
    }
  }

  let file
  let hex
  try {
    file = await ask('Symbol SVG name: ', (name) => files.find((candidate) =>
      candidate === name || basename(candidate, extname(candidate)) === name),
    'Enter a filename from public/work, with or without .svg.')
    hex = await ask('Background hex color: ', (value) =>
      /^#?(?:[a-f0-9]{3}|[a-f0-9]{6})$/i.test(value) && value.replace(/^#/, '').toLowerCase(),
    'Enter a 3- or 6-digit hex color, such as #242938.')
  } finally {
    terminal.close()
  }

  const input = await readFile(join(workDir, file))
  if (input.length > 256 * 1024) throw new Error('Export an SVG smaller than 256 KiB.')
  const { render, bounds } = await prepareIcon(new TextDecoder('utf-8', { fatal: true }).decode(input), visibleBounds)
  const slug = basename(file, extname(file)).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const filename = `${slug || 'symbol'}-${hex}.svg`
  const reviewDir = join(publicDir, 'review')
  await mkdir(reviewDir, { recursive: true })
  try {
    await writeFile(join(reviewDir, filename), render(`#${hex}`), { flag: 'wx' })
  } catch (error) {
    if (error.code !== 'EEXIST') throw error
    throw new Error(`public/review/${filename} already exists. Move it aside to regenerate this preview.`)
  }
  console.log(`Review: public/review/${filename}`)
  console.log(`Artwork: ${bounds.width} × ${bounds.height} px. Padding: ${bounds.top}/${badgeSize - bounds.right}/${badgeSize - bounds.bottom}/${bounds.left} px (top/right/bottom/left).`)
}

main().catch((error) => {
  console.error(error.message)
  process.exitCode = 1
})
