<div align="center">

<img src="docs/images/cover.jpg" width="100%" alt="SnowLetter. A fox waits outside a warm cottage on a snow-covered planet." />

[简体中文](README.md) · **English**　 | 　[Run locally](#run-locally) · [Your first evening](#your-first-evening) · [Keep your world](#keep-your-world) · [Development](#development)

</div>

> Before you opened this gift, there was nothing here.<br>
> Now that you're here, a world is born.

**SnowLetter** is a tiny 3D planet inside a snow globe. Give it a name, plant a tree by the sea, and bury a letter to your future self just as the lights come on in the cottage.

For a Christmas party, my friends and I agreed to hide gifts around the house. Each gift had to cost ten yuan or less, or be handmade. Whoever found it could keep it. I wanted to hide a little card that would let someone watch a world come into being.

There’s a whole planet inside that card. Somewhere on the planet, a second gift is waiting.

## Run locally

Use **Node.js 24** and npm. Run these commands in the project directory. In Windows PowerShell, use `npm.cmd` if script execution is restricted.

```sh
npm ci
npm run build
npm start
```

Once the server starts, choose a world. Each link has its own save slot. Press `Ctrl+C` to stop the server. The game interface is in Simplified Chinese.

| Start here | Local link |
| --- | --- |
| Touch the first spark and name a new planet | [Open the gift](http://127.0.0.1:4173/) |
| Step into the snowy world of 晚灯 and follow the fox | [Visit Evening Light](http://127.0.0.1:4173/?look=1) |

**On a phone** · Connect both devices to the same trusted Wi-Fi. After building, double-click [the Windows LAN launcher](同一WiFi手机扫码试玩.cmd) and scan the temporary QR code. Keep the computer running. On other systems, run `node server.mjs --lan` and append `/scan` to the address printed in the terminal.

This version runs locally. There is no hosted game. LAN mode disables gift claims and sync. Offline startup is unavailable on ordinary LAN HTTP connections. [Local play and backups in Chinese](打开与存档说明.md).

## Your first evening

<table>
<tr><td width="50%"><img src="docs/preview/arrival.gif" alt="Gameplay from the first spark to planting a pine and building a cottage" width="100%"></td><td width="50%"><img src="docs/preview/orbit.gif" alt="Turning the globe as snow falls around the cottage" width="100%"></td></tr>
<tr><td align="center">From the first spark to your first house</td><td align="center">Turn the globe</td></tr>
</table>

1. **Touch the light.** Name your world. Drag to turn it, pinch or scroll to zoom, and tap the compass to return home.
2. **Settle in.** Pick a pine in 种植 (Plant) and a cottage in 建造 (Build). Tap the ground or use 找空地 (Find space), then 放这里 (Place here).
3. **Bring on the snow.** Choose 大雪 (Snow) in the weather menu. Light a memory star in 星空 (Stars). Look for a white fox and a red ribbon.
4. **Write a letter.** Open 写信 (Letters), choose a future date and bury your letter. Come back later to see how much your tree has grown.

<table>
<tr><td width="33%"><img src="docs/images/first-light.jpg" alt="The first light" width="100%"></td><td width="33%"><img src="docs/images/cottage.jpg" alt="Previewing a cottage in the snow" width="100%"></td><td width="33%"><img src="docs/images/letter.jpg" alt="A sample letter to open in one year" width="100%"></td></tr>
<tr><td align="center">The first light</td><td align="center">A home</td><td align="center">One year from now</td></tr>
</table>

### A day on Evening Light

| Dawn in the woods | A midday rainbow |
| --- | --- |
| ![Trees at dawn](docs/images/dawn.jpg) | ![Rainbow over the bay](docs/images/day.jpg) |
| **Clouds at dusk** | **A snowy night** |
| ![Clouds over the island](docs/images/dusk.jpg) | ![Lights in the snow](docs/images/snow-night.jpg) |

There are 12 plants, 10 buildings, 30 decorations, 8 animal neighbors who arrive over time, 20 treasures and 12 memory stars. You can set the weather and light. On your next visit, trees catch up on the time that passed while you were away. [Game design in Chinese](docs/游戏设计方案.md).

## Keep your world

- Saves live in IndexedDB for this browser and site. Back up before changing devices, switching browsers, leaving WeChat, changing the site address or clearing site data.
- Under 更多 → 备份与迁移 (More → Backup), export an encrypted `.snow` file or copy the full backup text. Keep the password separately. On a new device, select 我有星球备份 (Restore a backup). A photo or planet number cannot restore your save.
- Local saves include the text of your letters. The time capsule uses the device clock and can open early if the clock changes. Avoid entering private information over LAN HTTP.

[Save compatibility in Chinese](docs/存档与版本兼容.md) · [Security](SECURITY.md)

## Development

TypeScript and Three.js generate and render the planet. Vite builds the frontend. Node.js and SQLite power the local service. Rebuild after changes. Install desktop Chrome and run `npm test` for the automated checks, which use separate ports and in-memory databases.

| Start reading | What to look for |
| --- | --- |
| [World](src/world.ts) · [Models](src/models.ts) · [View](src/view.ts) | How a seed shapes the coastline and how objects sit on a sphere |
| [Input](src/main.ts) · [Saves](src/save.ts) | How the game tells dragging, pinching and placing apart, and how saves reopen |
| [Local service](server.mjs) · [Offline cache](service-worker.mjs) | What each mode stores and which files can be cached |

[Architecture](docs/技术架构.md) · [Test report](docs/测试报告.md) · [Hosting notes](docs/部署说明.md) · [Changelog](CHANGELOG.md) (in Chinese) · [Full-size screenshot](docs/snowletter.png)

## Copyright

© 2026 DENGYaqi. All rights reserved. No open source license has been granted for SnowLetter. See [NOTICE.md](NOTICE.md) for scope, sound credits and third-party licenses.
