import { chromium } from 'playwright-core'
const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1.5,
    isMobile: true,
    hasTouch: true,
  })
  page.on('pageerror', console.error)
  page.on('console', (m) => {
    if (m.type() === 'error' || m.type() === 'warning') console.log(m.text().slice(0, 150))
  })
  const url = 'http://127.0.0.1:4173/'
  await page.goto(url + '?look=1')
  await page.waitForTimeout(1350)
  await page.screenshot({ path: 'checks/晚灯.png' })
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.waitForTimeout(1000)
  await page.screenshot({ path: 'checks/星球.png', scale: 'css' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(url)
  await page.waitForTimeout(1800)
  await page.screenshot({ path: 'checks/诞生.png' })
} finally {
  await browser.close()
}
