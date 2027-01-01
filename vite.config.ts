import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { extname, join } from 'node:path'
import { brotliCompressSync, constants as zlibConstants, gzipSync } from 'node:zlib'
import { linkPlugin } from './scripts/links.mjs'
import { defineConfig } from 'vite'

const COMPRESSIBLE_EXT = new Set(['.js', '.mjs', '.css', '.html', '.svg', '.json', '.txt'])
const MIN_COMPRESS_BYTES = 1024

function precompressDir(dir: string) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry)
    const st = statSync(full)
    if (st.isDirectory()) {
      precompressDir(full)
      continue
    }
    if (!COMPRESSIBLE_EXT.has(extname(entry)) || st.size < MIN_COMPRESS_BYTES) continue
    const buf = readFileSync(full)
    const gz = gzipSync(buf, { level: 9 })
    if (gz.length < buf.length) writeFileSync(full + '.gz', gz)
    const br = brotliCompressSync(buf, {
      params: { [zlibConstants.BROTLI_PARAM_QUALITY]: 11 },
    })
    if (br.length < buf.length) writeFileSync(full + '.br', br)
  }
}

export default defineConfig({
  plugins: [
    linkPlugin(),
    {
      name: 'precompress-gzip-brotli',
      apply: 'build',
      closeBundle() {
        precompressDir('dist')
      },
    },
    {
      name: 'ride-recovery',
      apply: 'build',
      transformIndexHtml(_html, ctx) {
        const viewer = Object.values(ctx.bundle ?? {}).find(
          (chunk) => chunk.type === 'chunk' && chunk.isDynamicEntry && chunk.name === 'viewer',
        )
        if (!viewer || viewer.type !== 'chunk' || !viewer.exports.includes('crossing'))
          throw Error('Missing dynamic 3D viewer')
        return [{ tag: 'meta', attrs: { name: 'ride-module', content: '/' + viewer.fileName } }]
      },
    },
    {
      name: 'map-preview',
      transformIndexHtml() {
        const manifest = JSON.parse(readFileSync('public/data/snapshot.json', 'utf8'))
        return manifest.version
          ? [
              {
                tag: 'link',
                injectTo: 'head-prepend' as const,
                attrs: {
                  rel: 'preload',
                  as: 'fetch',
                  fetchpriority: 'high',
                  crossorigin: 'anonymous',
                  href: '/data/map/start.bin?v=' + manifest.version,
                },
              },
            ]
          : []
      },
    },
  ],
  build: {
    license: { fileName: 'third-party-licences.txt' },
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'map', test: /node_modules\/maplibre-gl\// },
            { name: 'react', test: /node_modules\/(react|react-dom|scheduler)\// },
          ],
        },
      },
    },
  },
})
