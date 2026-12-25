import { spawn } from 'node:child_process'
import assert from 'node:assert/strict'
import QRCode from 'qrcode'
const p = spawn(process.execPath, ['server.mjs', '--lan'], {
  env: { ...process.env, CHECK_DB: ':memory:', PORT: '4188' },
  windowsHide: true,
})
try {
  await new Promise((ok, fail) => {
    p.stdout.once('data', ok)
    p.on('exit', fail)
  })
  const url = 'http://127.0.0.1:4188'
  const page = await (await fetch(url + '/scan')).text()
  assert(page.includes(await QRCode.toDataURL(url + '/', { width: 560, margin: 4 })))
  assert(page.includes('href="' + url + '/"'))
  assert((await (await fetch(url)).text()).includes('送你一个只有你拥有的世界'))
  assert.equal((await fetch(url + '/api/claim', { method: 'POST' })).status, 403)
  assert.equal((await fetch(url + '/data/worlds.sqlite')).status, 404)
  console.log('二维码内容和页面一致，局域网模式不开放领取接口或数据库。')
} finally {
  p.kill()
}
