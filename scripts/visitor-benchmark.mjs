#!/usr/bin/env node
// ABOUTME: Times what visitors wait for (first image, opening a project, browsing its images) in Chromium
// Usage: node scripts/visitor-benchmark.mjs [--runs=5] name=http://localhost:3111[,<.next folder>] ...
// With a .next folder, its image cache is emptied before every "cold" visit. Several builds are visited in turn.

import { rm } from 'node:fs/promises'
import path from 'node:path'
import { chromium, devices } from '@playwright/test'

const args = process.argv.slice(2)
const runs = Number(
  args.find((arg) => arg.startsWith('--runs='))?.split('=')[1] ?? 5
)
const targets = args
  .filter((arg) => !arg.startsWith('--'))
  .map((arg) => {
    const [name, rest] = arg.split(/=(.*)/s)
    const [url, nextDir] = rest.split(',')
    return { name, url, nextDir }
  })

const { defaultBrowserType: _browser, ...phone } = devices['iPhone 13']
const VISITORS = {
  phone: { context: phone, mbps: 9, latency: 60, cpu: 4 },
  desktop: {
    context: { viewport: { width: 1440, height: 900 } },
    mbps: 30,
    latency: 25,
    cpu: 1,
  },
}
const PROJECT = '/project/composing-tones'
// Time a visitor looks at something before the next click
const DWELL_MS = 700
const HOVER_MS = 200

// Hostname rules, not request interception: interception turns the HTTP cache off
const browser = await chromium.launch({
  args: ['--host-resolver-rules=MAP analytics.idaromme.dk ~NOTFOUND'],
})

async function openPage(visitor) {
  const context = await browser.newContext(visitor.context)
  await context.addInitScript(() => {
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) window.lcp = entry.startTime
    }).observe({ type: 'largest-contentful-paint', buffered: true })
  })
  const page = await context.newPage()
  const cdp = await context.newCDPSession(page)
  await cdp.send('Network.enable')
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: visitor.latency,
    downloadThroughput: (visitor.mbps * 1e6) / 8,
    uploadThroughput: (visitor.mbps * 1e6) / 16,
  })
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: visitor.cpu })
  let bytes = 0
  cdp.on('Network.loadingFinished', (event) => {
    bytes += event.encodedDataLength
  })
  return { context, page, bytes: () => bytes }
}

const landOn = async (page, url) => {
  await page.goto(url, { waitUntil: 'load' })
  await page.waitForTimeout(DWELL_MS)
  return page.evaluate(() => window.lcp)
}

// Milliseconds from a click until the image matching the selector is another one and is complete
const clickUntilImage = (page, click, image) =>
  page.evaluate(
    ([click, image]) =>
      new Promise((resolve, reject) => {
        const visible = (selector) =>
          [...document.querySelectorAll(selector)].find(
            (element) => element.getClientRects().length > 0
          )
        const before = visible(image)?.currentSrc
        const start = performance.now()
        visible(click).click()
        const check = () => {
          const shown = visible(image)
          if (
            shown?.complete &&
            shown.naturalWidth &&
            shown.currentSrc !== before
          )
            return resolve(performance.now() - start)
          if (performance.now() - start > 20000)
            return reject(new Error(`No new image after clicking ${click}`))
          requestAnimationFrame(check)
        }
        requestAnimationFrame(check)
      }),
    [click, image]
  )

const mean = (values) => values.reduce((a, b) => a + b, 0) / values.length

async function visit(kind, url) {
  const visitor = VISITORS[kind]
  const leadImage =
    kind === 'phone' ? '.mobile-image-container img' : 'img.desktop-project-img'
  const result = {}

  const home = await openPage(visitor)
  result['home LCP'] = await landOn(home.page, url)
  if (kind === 'desktop') {
    // A mouse is over a link for a moment before it clicks
    await home.page.hover(`.desktop-gallery-item[href="${PROJECT}"]`)
    await home.page.waitForTimeout(HOVER_MS)
  }
  result['open project'] = await clickUntilImage(
    home.page,
    `a[href="${PROJECT}"]`,
    leadImage
  )
  await home.context.close()

  const project = await openPage(visitor)
  result['project LCP'] = await landOn(project.page, url + PROJECT)
  const waits = []
  if (kind === 'desktop') {
    const next = project.page.locator('.paginate.right')
    while (await next.isEnabled()) {
      waits.push(
        await clickUntilImage(project.page, '.paginate.right', leadImage)
      )
      await project.page.waitForTimeout(DWELL_MS)
    }
  } else {
    const count = await project.page.locator(leadImage).count()
    for (let index = 1; index < count; index++) {
      waits.push(
        await project.page.evaluate(
          ([selector, index]) =>
            new Promise((resolve) => {
              const image = document.querySelectorAll(selector)[index]
              const start = performance.now()
              image.scrollIntoView({ behavior: 'instant', block: 'center' })
              const check = () =>
                image.complete && image.naturalWidth
                  ? resolve(performance.now() - start)
                  : requestAnimationFrame(check)
              check()
            }),
          [leadImage, index]
        )
      )
      await project.page.waitForTimeout(DWELL_MS)
    }
  }
  result['next image, mean'] = mean(waits)
  result['next image, worst'] = Math.max(...waits)
  result['project KB'] = project.bytes() / 1024
  await project.context.close()
  return result
}

const samples = new Map()
for (let run = 0; run < runs; run++) {
  for (const cache of ['cold', 'warm']) {
    for (const { name, url, nextDir } of targets) {
      if (cache === 'cold') {
        if (!nextDir) continue
        await rm(path.join(nextDir, 'cache/images'), {
          recursive: true,
          force: true,
        })
      }
      // Phone and desktop ask for different image sizes, so they do not warm each other
      const results = await Promise.all(
        Object.keys(VISITORS).map(async (kind) => [
          kind,
          await visit(kind, url),
        ])
      )
      for (const [kind, result] of results) {
        for (const [metric, value] of Object.entries(result)) {
          const key = `${cache} | ${kind} | ${metric}`
          if (!samples.has(key)) samples.set(key, {})
          ;(samples.get(key)[name] ??= []).push(value)
        }
      }
    }
  }
}
await browser.close()

console.log(`Median (min-max) of ${runs} runs, milliseconds unless noted`)
for (const [key, byTarget] of samples) {
  const cells = Object.entries(byTarget).map(([name, values]) => {
    const sorted = values.toSorted((a, b) => a - b).map(Math.round)
    const median = sorted[Math.floor(sorted.length / 2)]
    return `${name} ${median} (${sorted[0]}-${sorted.at(-1)})`
  })
  console.log(`${key.padEnd(38)} ${cells.map((c) => c.padEnd(26)).join(' ')}`)
}
