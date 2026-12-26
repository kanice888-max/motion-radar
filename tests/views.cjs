// Run with Playwright and a local Chromium browser. All page requests are intercepted.
const {chromium} = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const {readFile} = require('node:fs/promises')
const root = path.resolve(__dirname, '..')
const example = {
  id:'2026-01-01-01', date:'2026-01-01', category:'微动效',
  title:'案例编号甲', source_url:'https://example.org/demo', image_url:'https://example.org/one.json',
  question:'如何辨认来路？', phenomenon:'核心规律：余迹后退\n交互逻辑：输入时改变方向\n可变因素：余迹宽度\n设计权衡：是否干扰读数？',
  contexts:'设计价值：分清先后\n创意延伸：如何表达历史？'
}
const archive = {...example, id:'2026-01-01-02', title:'旧版原作', image_url:'',
  question:'能否保留方向？', phenomenon:'视觉特征：旧形态\n运动规律：旧变化\n交互逻辑：旧演示操作\n技术线索：旧实现', contexts:'旧延伸'}
const manifest = {id:example.id, source:'素材来源', author:'作者甲',
  analysis:{visual:'原作画面',motion:'原作动作',interaction:'实测入口',tech:'实现细节'}}
const privateToMaterials = /案例编号甲|原作画面|作者甲|实现细节|旧实现|旧演示操作|example\.org|source_url|image_url|"tech"/

async function verify(browser, ideas, width) {
  const page = await browser.newPage({viewport:{width,height:840}})
  page.setDefaultTimeout(5000)
  const errors=[], requests=[]
  page.on('pageerror', e => errors.push(e.message))
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'clipboard', {value:{writeText:async t=>{window.copied=t}}})
  })
  await page.route('**/*', async route=>{
    const u = new URL(route.request().url())
    requests.push(u.pathname)
    if (u.pathname === '/rest/v1/cards') {
      const fields = u.searchParams.get('select').split(',')
      if(ideas && fields.slice().sort().join() !== 'category,contexts,date,id,phenomenon,question')errors.push('wrong selection')
      return route.fulfill({headers:{'access-control-allow-origin':'*'},json:[example,archive]})
    }
    if(u.hostname==='example.org')return route.fulfill({headers:{'access-control-allow-origin':'*'},json:manifest})
    if(u.hostname!=='localhost')return route.abort()
    const file=u.pathname==='/'?'index.html':u.pathname.slice(1)
    if (!/^(index\.html|app\.js|idea\.mjs|feed\.js|radar\.css|mark\.svg)$/.test(file)){
      errors.push('unexpected request: '+file)
      return route.abort()
    }
    return route.fulfill({path:path.join(root,file),...(/\.m?js$/.test(file)?{contentType:'text/javascript'}:{})})
  })
  await page.goto('http://localhost/'+(ideas?'?mode=ideas':''))
  const first = page.locator('.card .open').filter({hasText:ideas?example.question:example.title})
  await first.click()
  const detail=page.locator('dialog')
  if(ideas) {
    const text=await detail.innerText()
    for(const label of ['设计价值','核心规律','交互逻辑','可变因素','设计权衡','创意延伸'])assert.ok(text.includes(label),label)
    assert.doesNotMatch(text,privateToMaterials)
    assert(!requests.includes('/one.json'))
  }else{
    await detail.getByText('实现细节',{exact:true}).waitFor()
    assert.match(await detail.innerText(),/原作画面/)
    assert.match(await detail.innerText(),/作者甲/)
  }
  await page.locator('#copy').click()
  await page.waitForFunction(()=>Boolean(window.copied))
  const copy=await page.evaluate(()=>window.copied)
  assert.match(copy,/分清先后/)
  assert.doesNotMatch(copy,privateToMaterials)
  await page.locator('#next').click()
  const old=await detail.innerText()
  assert.match(old,/旧变化/)
  if(ideas)assert.doesNotMatch(old,privateToMaterials)
  else assert.match(old,/旧实现/)
  await page.locator('#close').click()
  if(ideas){
    const [download]=await Promise.all([page.waitForEvent('download'),page.locator('#download').click()])
    const data=await readFile(await download.path(),'utf8')
    assert.doesNotMatch(data,privateToMaterials)
    const rows=JSON.parse(data)
    assert.equal(rows.length,2)
    assert.equal(rows[0].title,example.question)
    assert.equal(rows[0].variables,'余迹宽度')
    assert.equal(rows[1].principle,'旧形态 旧变化')
    assert(!rows[1].value)
    await page.locator('input').fill('余迹宽度')
    assert.equal(await page.locator('.card').count(),1)
  }
  await page.locator('input').fill('实现细节')
  assert.equal(await page.locator('.card').count(),ideas?0:1)
  assert.deepEqual(errors,[])
  await page.close()
  console.log(width,ideas?'ideas':'materials','OK')
}

;(async()=>{
  const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_BIN ||
    (process.platform==='win32'?String.raw`C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`:undefined)})
  try{
    for(const width of [1366,390])for(const ideas of [true,false])await verify(browser,ideas,width)
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
