import {build} from 'esbuild'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import path from 'node:path'
import assert from 'node:assert/strict'

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
// Dependency-free pure suite; no DSH, website or browser.
for(const entry of ['tests/shortcuts.test.ts','tests/website-shortcuts.test.ts','tests/dsh-new-session.test.ts']){
  const result=await build({absWorkingDir:root,entryPoints:[entry],bundle:true,write:false,format:'esm',platform:'node',target:'node22'})
  await import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`)
}

// The client must wire the listener with capture, filtering and cleanup.
const client=await readFile(path.join(root,'src/client.ts'),'utf8')
assert.match(client,/globalThis\.addEventListener\('keydown', handler as unknown as EventListener, true\)/)
assert.match(client,/globalThis\.removeEventListener\('keydown', handler as unknown as EventListener, true\)/)
assert.match(client,/shouldHandleShortcut\(\{ enabled: true, modeEnabled: true, capturing,/)
assert.match(client,/closest\('\[data-dsh-chat-shortcut-capture\]'\)/)
assert.match(client,/event\.code === 'KeyN'/)
assert.match(client,/bridge\.commandWebsite\(\{ type: 'new' \}\)/)
assert.match(client,/shortcutAction\(event, switchPreferences\.shortcutChat, switchPreferences\.shortcutHarness\)/)
assert.match(client,/shortcutTarget\(action, switchPreferences\.switchOrder \?\? 'chat-first'\)/)
assert.match(client,/validSwitchPreference\(field, value\)/)
assert.doesNotMatch(client,/: !validSwitchLabel\(value\)\}\) return false/)
assert.match(client,/selectMode: selected => \{ mode\.select\(selected\) \}/)
assert.match(client,/event\.preventDefault\(\)/)
assert.match(client,/event\.stopImmediatePropagation\(\)/)
// The recorder reuses DSH's ShortcutKeys presentation plus inline actions.
const ui=await readFile(path.join(root,'src/ui.tsx'),'utf8')
const styles=await readFile(path.join(root,'src/styles.ts'),'utf8')
assert.match(ui,/ShortcutKeys keys=\{keycaps\}/)
assert.match(ui,/shortcutKeycaps\(value,platform\)/)
assert.match(ui,/恢复默认/)
assert.match(ui,/移除/)
assert.match(ui,/'CHAT\/HARNESS模式切换快捷键。当两个快捷键相同时/)
assert.match(styles,/\.dsh-chat-shortcut-recorder\{/)
assert.match(styles,/\.dsh-chat-shortcut-inline-action\{/)
assert.match(styles,/\.dsh-chat-shortcut-recorder kbd\{/)
assert.match(styles,/\.dsh-chat-shortcut-field\[data-editing\] \.dsh-chat-shortcut-prefix\{display:none\}/)
const surface=await readFile(path.join(root,'src/web-surface.tsx'),'utf8')
assert.match(surface,/console-message/)
assert.match(surface,/action === 'new'/)
assert(surface.includes("'data-sidebar-browser-frame': 'webview'"), 'the CHAT guest must keep the DSH forwarding marker')
assert.match(client,/takeOverDshWebviewShortcuts/)
assert.match(client,/inject\(\['shortcuts'\]/)
assert.match(surface,/websiteShortcutScript\(/)
assert.match(surface,/parseWebsiteShortcutMessage\(/)
assert.match(surface,/injectShortcuts\(\)/)
assert.match(ui,/data-dsh-chat-shortcut-capture/)
const websiteShortcuts=await readFile(path.join(root,'src/website-shortcuts.ts'),'utf8')
assert.match(websiteShortcuts,/KeyN/)
assert.match(websiteShortcuts,/primary/)
console.log(JSON.stringify({passed:true,source:'pure shortcut contract plus production client wiring; no DSH or live window',cases:'suite above'},null,2))
