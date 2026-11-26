import { websiteCommandScript } from '../../src/website-navigation.ts'

// Redacted public DOM from the redesigned DeepSeek chat page (#29): the
// sidebar root starts below a 41px host bar, compact icon buttons are 16x16
// anonymous divs, and the footer account row is a div[tabindex=0] whose avatar
// is a plain div (no <img>). Synthetic structure, no site state or credentials.
window.fixtureDone = (async () => {
  const results = []
  const check = (name, value) => { results.push({name, passed: !!value}); if (!value) throw new Error(name) }
  const frame = document.createElement('iframe')
  frame.style.cssText = 'width:1024px;height:780px;border:0'
  document.body.append(frame)
  const doc = frame.contentDocument
  const iconButton = '<div class="iconbtn" role="button" tabindex="0"><svg width="16" height="16"><path d="M1 1h14"/></svg></div>'
  const style = `<style>
    html,body{margin:0;height:100%;font:14px Arial}.host{height:780px;box-sizing:border-box;padding-top:41px;display:flex}
    aside{position:relative;flex:none;width:261px;height:739px}main{flex:1;min-width:0}
    .toolbar{position:absolute;top:25px;left:198px;display:flex;gap:2px;width:50px;height:16px}
    .iconbtn{width:16px;height:16px;flex:none;display:flex;align-items:center;justify-content:center}
    .iconbtn svg{width:16px;height:16px}
    .new-chat{position:absolute;top:70px;left:12px;width:236px;height:40px;display:flex;align-items:center;gap:8px}
    .new-chat svg{width:16px;height:16px}
    .history{position:absolute;top:130px;left:12px;right:8px;display:flex;flex-direction:column;gap:6px}
    .history a{color:inherit;text-decoration:none;font-size:13px}
    .profile{position:absolute;bottom:10px;left:12px;width:236px;height:44px;display:flex;align-items:center;gap:8px}
    .avatar{width:32px;height:32px;flex:none;display:flex;align-items:center;justify-content:center;background:#888}
    .nickname{flex:1;min-width:0;overflow:hidden;white-space:nowrap;font-size:13px}
    .more{width:16px;height:16px;flex:none}textarea{margin:150px 20px;width:500px;height:60px}
  </style>`
  const page = ({toolbar = iconButton.repeat(3), newChat = true, profile = true} = {}) => `<!doctype html><html><head>${style}</head><body>
    <div class="host"><aside>
      <div class="toolbar">${toolbar}</div>
      ${newChat ? '<div class="new-chat" tabindex="0"><div class="ds-icon"><svg width="16" height="16"><path d="M2 2h12"/></svg></div><span>开启新对话</span></div>' : ''}
      <div class="history"><a href="/a/chat/s/abc-123">Fixture conversation</a></div>
      ${profile ? '<div class="profile" tabindex="0"><div class="avatar"></div><div class="nickname">Fixture new account</div><div class="ds-icon more"><svg width="16" height="16"><path d="M1 1L8 8"/></svg></div></div>' : ''}
    </aside><main><textarea aria-label="Fictional composer"></textarea></main></div>
  </body></html>`
  const compactPage = `<!doctype html><html><head><style>
    html,body{margin:0;height:100%;font:14px Arial}
    .row{position:absolute;top:20px;left:20px;display:flex;gap:8px;width:96px;height:26px}
    .iconbtn{width:16px;height:16px;flex:none;display:flex;align-items:center;justify-content:center}
    .iconbtn svg{width:16px;height:16px}textarea{margin:200px 20px;width:500px;height:60px}
  </style></head><body>
    <div class="row">${iconButton.repeat(3)}</div>
    <main><textarea aria-label="Fictional composer"></textarea></main>
  </body></html>`
  const setup = (html) => {
    doc.open(); doc.write(html); doc.close()
    doc.documentElement.setAttribute('data-dsh-chat-observing', '')
    doc.documentElement.setAttribute('data-dsh-chat-theme-complete', 'dark')
    doc.documentElement.setAttribute('data-dsh-chat-settings-theme-target', 'dark')
    doc.documentElement.setAttribute('data-dsh-chat-native-collapse-attempt', 'true')
  }
  const run = (command = {type:'snapshot',showOriginal:false}, pathname = '/') => frame.contentWindow.eval(`(()=>{const location={origin:'https://chat.deepseek.com',pathname:${JSON.stringify(pathname)}};return ${websiteCommandScript(command)}})()`)

  setup(page())
  let state = run()
  check('new layout sidebar below the host bar is recognized', state.status === 'ready' && state.authenticated === true)
  check('new layout account name comes from the nickname div', state.accountName === 'Fixture new account')
  check('new layout presents the chat instead of falling back', state.desktopReady === true)
  const aside = doc.querySelector('aside')
  check('recognized new-layout sidebar is taken over by the host layout', getComputedStyle(aside).display === 'none')
  check('new-layout toolbar buttons stay anonymous but three-in-a-row', doc.querySelectorAll('.toolbar [role="button"]').length === 3)

  setup(page({toolbar: iconButton.repeat(2)}))
  const two = run()
  check('sidebar proof does not depend on the compact toolbar count', two.status === 'ready' && two.authenticated === true)

  setup(page({newChat: false}))
  const noNew = run()
  check('missing New Chat marker is still rejected', noNew.status !== 'ready' || noNew.authenticated !== true)

  setup(page({profile: false}))
  const noProfile = run()
  check('missing account row never forges identity', noProfile.authenticated !== true)

  setup(compactPage)
  let clicked = 0
  doc.querySelector('.row .iconbtn').addEventListener('click', () => { clicked += 1 })
  state = run()
  check('compact 16px anonymous buttons open the sidebar once', state.status === 'loading' && clicked === 1)
  run()
  check('a repeated compact probe never clicks the toggle twice', clicked === 1)

  window.__results = results
  return results
})()
