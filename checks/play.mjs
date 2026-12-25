import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { spawn } from 'node:child_process'
const proc = spawn(process.execPath, ['server.mjs'], {
  cwd: process.cwd(),
  env: { ...process.env, PORT: '4189', CHECK_DB: ':memory:' },
  windowsHide: true,
})
let browser
try {
  await new Promise((ok, fail) => {
    proc.stdout.once('data', ok)
    proc.on('exit', fail)
  })
  const url = 'http://127.0.0.1:4189/'
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-unsafe-swiftshader'], headless: true })
  const device = {
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
    isMobile: true,
    hasTouch: true,
    reducedMotion: 'reduce',
  }
  const ctx = await browser.newContext(device)
  const p = await ctx.newPage(),
    errors = []
  p.setDefaultTimeout(8000)
  p.on('pageerror', (e) => {
    errors.push(e)
    console.error(e)
  })
  const click = async (a) => {
    try {
      await p
        .locator('[data-act="' + a + '"]')
        .first()
        .click()
    } catch (e) {
      console.log('failed', a, await p.locator('body').innerText())
      throw e
    }
  }
  const shot = async (n) => {
    await p.waitForTimeout(400)
    await p.screenshot({ path: 'checks/' + n + '.png' })
  }
  const state = () =>
    p.evaluate(
      async () =>
        new Promise((ok, fail) => {
          const db = indexedDB.open('snowletter')
          db.onsuccess = () => {
            let r = db.result.transaction('worlds').objectStore('worlds').get('home')
            r.onsuccess = () => ok(r.result.s)
            r.onerror = fail
          }
        }),
    )
  await p.goto(url)
  await p.locator('#touch').tap()
  await p.locator('#name').fill('栖雪')
  await click('named')
  await click('close')
  await shot('初见')
  for (const [tab, kind] of [
    ['plant', '松树'],
    ['build', '圣诞小屋'],
  ]) {
    await click(tab)
    await click('add:' + kind)
    await shot('选择' + kind)
    await click('place')
  }
  const session = await ctx.newCDPSession(p)
  const touch = (type, pts) =>
    session.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) })
  await click('plant')
  await click('add:橡树')
  await touch('touchStart', [
    [143, 401],
    [216, 399],
  ])
  await touch('touchMove', [
    [109, 398],
    [230, 401],
  ])
  await touch('touchEnd', [])
  await click('cancel')
  await click('home')
  assert.equal((await state()).items.length, 2)
  console.log('触摸缩放未误种')
  await click('weather')
  await click('sky:3')
  await p.getByRole('button', { name: '大雪' }).waitFor()
  await click('stars')
  await click('star:0')
  await shot('点灯')
  await click('trail')
  await p.waitForTimeout(650)
  await shot('礼物')
  await click('trail')
  await click('memory')
  await p.locator('#picture').waitFor()
  await click('close')
  await click('letters')
  await click('write')
  await p.fill('#draft', '请给未来的自己 <b>好好休息</b>')
  await click('bury')
  await click('place')
  await p.waitForTimeout(450)
  const save = await state()
  assert.equal(save.items.length, 2)
  assert.equal(save.letters.length, 1)
  assert(save.photo.length > 100)
  await p.reload()
  await p.locator('#dock button').first().waitFor()
  assert.deepEqual((await state()).items, save.items)
  await p.evaluate(() => Object.defineProperty(crypto, 'subtle', { value: undefined, configurable: true }))
  await click('more')
  await click('backup')
  await p.fill('#password', 'check-only-password')
  await p.fill('#again', 'check-only-password')
  await click('export')
  const backup = await p.locator('#backupText').inputValue()
  assert(backup.startsWith('snow.'))
  assert(!backup.includes('未来'))
  await p.evaluate(() => delete crypto.subtle)
  await click('close')
  await click('more')
  await click('restore')
  await p.fill('#paste', backup)
  await p.fill('#password', 'not-correct')
  await click('import')
  await p.waitForFunction(() => document.querySelector('#toast').textContent.includes('密码不对'))
  await p.fill('#password', 'check-only-password')
  await click('import')
  await click('replace')
  await p.waitForTimeout(600)
  await p.locator('#dock button').first().waitFor()
  assert.equal((await state()).seed, save.seed)
  await p.evaluate(() => navigator.serviceWorker.ready.then(() => true))
  await ctx.setOffline(true)
  await p.reload()
  await p.locator('#dock button').first().waitFor()
  assert.equal((await state()).letters.length, 1)
  await ctx.setOffline(false)
  await p.clock.setFixedTime(new Date(save.time + 8 * 86400000))
  await p.reload()
  await p.locator('#guide').click()
  assert.match(await p.locator('#panel').innerText(), /好好休息/)
  assert.equal(await p.locator('#panel .script b').count(), 0)
  await click('close')
  await p.setViewportSize({ width: 320, height: 568 })
  await p.waitForTimeout(500)
  for (const sel of ['#dock', '#guide', '#nav', '#zoom']) {
    const rect = await p.locator(sel).boundingBox()
    assert(rect.x >= -1 && rect.y >= 0 && rect.x + rect.width <= 321 && rect.y + rect.height <= 569, sel)
  }
  console.log('到期信件与 320 宽屏幕检查通过')
  console.log('首次拆礼物、布置、星空、信件、加密恢复、离线重开通过')
  await p.goto(url + '?flat=1')
  await p.reload()
  await p.locator('#dock button').first().waitFor()
  await shot('轻量')
  await ctx.close()
  const migration = await browser.newPage(device)
  migration.setDefaultTimeout(10000)
  await migration.goto(url + '#gift=' + '2'.repeat(32))
  await migration.locator('[data-act=restore]').click()
  await migration.fill('#paste', backup)
  await migration.fill('#password', 'check-only-password')
  await migration.locator('[data-act=import]').click()
  await migration.locator('[data-act=replace]').click()
  await migration.locator('#title').getByText('栖雪').waitFor()
  const migrated = await migration.evaluate(
    async () =>
      new Promise((ok) => {
        const q = indexedDB.open('snowletter')
        q.onsuccess = () => {
          let r = q.result.transaction('worlds').objectStore('worlds').get('2'.repeat(32))
          r.onsuccess = () => ok(r.result.s)
        }
      }),
  )
  assert.equal(migrated.seed, save.seed)
  assert.deepEqual(migrated.letters, save.letters)
  assert.deepEqual(migrated.items, save.items)
  console.log('局域网兼容加密备份迁移至新卡，编号、信件、布置一致')
  await migration.close()
  const gift = url + '#gift=' + '1'.repeat(32)
  const a = await browser.newPage(device)
  a.setDefaultTimeout(9500)
  a.on('pageerror', console.error)
  await a.goto(gift)
  await a.locator('#touch').tap()
  await a.locator('#name').fill('测试卡')
  await a.locator('[data-act=named]').click()
  await a.locator('[data-act=close]').first().click()
  await a.locator('[data-act=more]').click()
  await a.locator('[data-act=showKey]').click()
  const recovery = await a.locator('#backupText').inputValue()
  assert.equal(recovery.length, 32)
  await a.waitForTimeout(2200)
  await a.close()
  const b = await browser.newPage(device)
  b.setDefaultTimeout(9500)
  await b.goto(gift)
  await b.locator('#touch').tap()
  await b.waitForFunction(() => document.querySelector('#toast').textContent.includes('已经有人'))
  await b.locator('[data-act=restore]').click()
  await b.fill('#owner', recovery)
  await b.locator('[data-act=recover]').click()
  await b.getByText('测试卡', { exact: true }).waitFor({ timeout: 8000 })
  assert(!errors.length)
  console.log('测试卡主动领取、重复领取拒绝、第二设备恢复通过')
} finally {
  if (browser) await browser.close()
  proc.kill()
}
