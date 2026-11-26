import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { runHeadlessFixture } from './run-headless-fixture.mjs'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const negative = process.argv.includes('--negative-control')
const plugin = negative ? [{name:'restore-old-tolerances',setup(build){build.onLoad({filter:/src[\\/]website-navigation\.ts$/},async args=>({contents:(await readFile(args.path,'utf8')).replace('rect.top <= 48','rect.top <= 32').replace('rect.width >= 14','rect.width >= 20'),loader:'ts'}))}}] : []
const bundle = await build({absWorkingDir:root,entryPoints:['tests/browser/website-new-layout.fixture.js'],bundle:true,write:false,format:'iife',platform:'browser',target:'chrome130',plugins:plugin})
let results
try {
  results = await runHeadlessFixture(`<!doctype html><meta charset="utf-8"><body><script>${bundle.outputFiles[0].text.replaceAll('</script','<\\/script')}</script></body>`)
} catch (error) {
  if (!negative) throw error
  console.log(JSON.stringify({passed:true,negativeControlCaught:true,source:'new-layout tolerances removed in memory'},null,2))
  process.exit(0)
}
assert.equal(negative, false, 'The new-layout fixture must reject the redesigned DOM without its tolerances')
assert.ok(results.length >= 10 && results.every(result => result.passed), JSON.stringify(results))
console.log(JSON.stringify({passed:true,cases:results.length,source:'redacted redesigned-site structure; synthetic checks, not real site acceptance',results},null,2))
