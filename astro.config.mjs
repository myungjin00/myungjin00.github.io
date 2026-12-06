import { defineConfig } from 'astro/config'
import { unified } from '@astrojs/markdown-remark'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'
import { visit } from 'unist-util-visit'

// Notes write figure paths as /assets/… ; this puts the configured base in front of them, so
// the same markdown builds correctly at / and at /site-lab/.
const BASE = (process.env.ASTRO_BASE ?? '/').replace(/\/$/, '')
function rehypeBase() {
  return tree => {
    visit(tree, 'element', node => {
      for (const k of ['src', 'href']) {
        const v = node.properties?.[k]
        if (typeof v === 'string' && v.startsWith('/assets/')) node.properties[k] = BASE + v
      }
    })
  }
}

// figures in the notes are written as literal HTML, which never becomes a hast element,
// so the same rewrite runs on the markdown side as well
function remarkBase() {
  return tree => visit(tree, ['html', 'image', 'link'], node => {
    if (typeof node.value === 'string') node.value = node.value.replaceAll('"/assets/', `"${BASE}/assets/`)
    if (typeof node.url === 'string' && node.url.startsWith('/assets/')) node.url = BASE + node.url
  })
}

export default defineConfig({
  site: 'https://myungjin00.github.io',
  base: (process.env.ASTRO_BASE ?? '/'),
  trailingSlash: 'always',
  markdown: {
    // the unified processor keeps the math and base-path plugins; Astro 7's default processor does not run them
    processor: unified({
      remarkPlugins: [remarkMath, remarkBase],
      rehypePlugins: [rehypeKatex, rehypeBase],
    }),
    // two themes, emitted as CSS variables rather than baked colours, because a single light
    // theme put dark syntax on a dark background the moment the page went dark
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' } },
  },
})
