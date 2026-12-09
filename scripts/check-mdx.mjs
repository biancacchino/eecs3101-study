// Compiles every .mdx under the given folders, so one unit can be checked without building the whole site.
import { compile } from '@mdx-js/mdx'
import remarkMath from 'remark-math'
import remarkGfm from 'remark-gfm'
import rehypeKatex from 'rehype-katex'
import { readFile, readdir } from 'node:fs/promises'
import { join } from 'node:path'

const dirs = process.argv.slice(2)
if (dirs.length === 0) throw new Error('usage: node scripts/check-mdx.mjs <folder>...')
let failed = 0
for (const dir of dirs) {
  for (const name of (await readdir(dir, { recursive: true })).filter((f) => f.endsWith('.mdx'))) {
    const path = join(dir, name)
    try {
      await compile(await readFile(path, 'utf8'), { remarkPlugins: [remarkGfm, remarkMath], rehypePlugins: [[rehypeKatex, { strict: 'error' }]] })
      console.log('ok  ', path)
    } catch (e) {
      failed++
      console.log('FAIL', path, String(e.message ?? e).split('\n')[0])
    }
  }
}
process.exit(failed ? 1 : 0)
