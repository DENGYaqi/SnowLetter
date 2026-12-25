import { readdirSync, writeFileSync, readFileSync } from 'node:fs'
const manifest = JSON.parse(readFileSync('dist/.vite/manifest.json', 'utf8'))
const files = [
  '/',
  ...Object.values(manifest)
    .flatMap((m) => [m.file, ...(m.css || [])])
    .map((f) => '/' + f),
  ...readdirSync('public').map((n) => '/' + n),
]
writeFileSync(
  'dist/sw.js',
  `const name='snow-${Date.now()}',files=${JSON.stringify(files)}
self.addEventListener('install',e=>e.waitUntil(caches.open(name).then(c=>c.addAll(files))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const n of await caches.keys())if(n.startsWith('snow-')&&n!==name)await caches.delete(n);await clients.claim()})()))
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url)
 if(r.method!=='GET'||u.origin!==location.origin||!files.includes(u.pathname))return
 e.respondWith(caches.open(name).then(c=>c.match(u.pathname)).then(a=>a||fetch(r)))
})`,
)
