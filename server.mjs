import { createServer } from 'node:http'
import { randomBytes, createHash } from 'node:crypto'
import { DatabaseSync } from 'node:sqlite'
import { mkdirSync, readFileSync, existsSync, writeFileSync } from 'node:fs'
import { join, extname } from 'node:path'
import { networkInterfaces } from 'node:os'
import { fileURLToPath } from 'node:url'
import QRCode from 'qrcode'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const lan = process.argv.includes('--lan')
const port = Number(process.env.PORT || (lan ? 4174 : 4173))
const testing = process.env.CHECK_DB === ':memory:'
const host =
  lan && !testing
    ? Object.values(networkInterfaces())
        .flat()
        .find(
          (a) =>
            a.family === 'IPv4' &&
            !a.internal &&
            (!process.env.LAN_GAME || process.env.LAN_GAME === a.address) &&
            /^(192\.168\.|10\.|172\.(1[6-9]|2[0-9]|3[01])\.)/.test(a.address),
        )?.address
    : '127.0.0.1'
if (!host) throw Error('请先连接 Wi-Fi，未找到局域网地址。')
const url = 'http://' + host + ':' + port
const origin = process.env.GAME_ORIGIN && !lan ? new URL(process.env.GAME_ORIGIN).origin : url
const hash = (s) => createHash('sha256').update(s).digest('hex')
const token = () => randomBytes(16).toString('hex')
mkdirSync('data', { recursive: true })
const db = new DatabaseSync(process.env.CHECK_DB || 'data/worlds.sqlite')
db.exec(
  'PRAGMA journal_mode=WAL;CREATE TABLE IF NOT EXISTS cards (id TEXT PRIMARY KEY,owner TEXT,seed TEXT,backup TEXT,rev INTEGER NOT NULL DEFAULT 0)',
)
if (process.argv.includes('--issue')) {
  const key = token()
  db.prepare('INSERT INTO cards(id) VALUES(?)').run(hash(key))
  writeFileSync('data/card-' + key.slice(0, 8) + '.txt', '#gift=' + key, { flag: 'wx' })
  console.log('已创建独立领取凭证，仅保存在 data 目录。')
  process.exit()
}
if (process.env.CHECK_DB === ':memory:')
  for (const c of ['1', '2']) db.prepare('INSERT OR IGNORE INTO cards(id) VALUES(?)').run(hash(c.repeat(32)))
const mime = {
  '.js': 'text/javascript',
  '.html': 'text/html',
  '.css': 'text/css',
  '.mp3': 'audio/mpeg',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
}
const qr = lan ? await QRCode.toDataURL(url + '/', { width: 560, margin: 4 }) : ''
const valid = (x, n) => typeof x === 'string' && x.length === n && /^[a-f0-9]+$/.test(x)
createServer(async (req, res) => {
  const send = (status, body, type = 'application/json') => {
    res.writeHead(status, {
      'Content-Type': type,
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
    })
    res.end(typeof body === 'object' && !Buffer.isBuffer(body) ? JSON.stringify(body) : body)
  }
  try {
    const path = new URL(req.url, url).pathname
    if (req.headers.host !== host + ':' + port && req.headers.host !== new URL(origin).host) return send(403, {})
    if (path === '/scan' && lan)
      return send(
        200,
        readFileSync('scan.html', 'utf8').replace('{{qr}}', qr).replaceAll('{{url}}', url),
        'text/html;charset=utf-8',
      )
    if (path.startsWith('/api/')) {
      if (
        lan ||
        req.method !== 'POST' ||
        req.headers.origin !== origin ||
        req.headers['content-type'] !== 'application/json'
      )
        return send(403, {})
      let body = ''
      for await (const chunk of req) {
        body += chunk
        if (body.length > 8000000) return send(413, {})
      }
      const { key, proof, backup, rev, seed } = JSON.parse(body)
      if (!valid(key, 32) || !valid(proof, 64)) return send(400, {})
      const id = hash(key),
        owner = hash(proof)
      if (path === '/api/claim')
        db.prepare('UPDATE cards SET owner=?,seed=? WHERE id=? AND owner IS NULL').run(
          owner,
          valid(seed, 32) ? seed : token(),
          id,
        )
      const row = db.prepare('SELECT * FROM cards WHERE id=?').get(id)
      if (!row) return send(404, {})
      if (row.owner !== owner) return send(403, {})
      if (path === '/api/save') {
        if (typeof backup !== 'string' || !backup.startsWith('snow.')) return send(400, {})
        if (
          !db
            .prepare('UPDATE cards SET backup=?,rev=rev+1 WHERE id=? AND rev=? AND owner=?')
            .run(backup, id, rev, owner).changes
        )
          return send(409, {})
        return send(200, { rev: rev + 1 })
      }
      if (!['/api/claim', '/api/restore'].includes(path)) return send(404, {})
      return send(200, { seed: row.seed, backup: row.backup, rev: row.rev })
    }
    if (req.method !== 'GET' || !/^\/(assets\/[\w.-]+|[\w.-]*)$/.test(path)) return send(404, {})
    const file = join('dist', path === '/' ? 'index.html' : path.slice(1))
    if (!existsSync(file) || !mime[extname(file)]) return send(404, {})
    send(200, readFileSync(file), mime[extname(file)])
  } catch {
    if (!res.headersSent) send(400, {})
  }
}).listen(port, host, () => {
  console.log('本地游戏 ' + url)
  if (!testing && (lan || process.argv.includes('--open'))) {
    console.log('打开游戏 ' + url)
    import('node:child_process').then(({ execFile }) =>
      execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url + (lan ? '/scan' : '/?look=1')]),
    )
  }
})
