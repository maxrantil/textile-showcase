// ABOUTME: Next's optimizeCss inlines critical CSS with critters, whose css-select runs on an overridden css-what
// ABOUTME: Checks critters still keeps exactly the rules that match the page, so the override cannot silently drop CSS

/* eslint-disable @typescript-eslint/no-require-imports */
const Critters = require('critters')

const STYLES = `
.used{color:red} .unused{color:blue} div > p.x{margin:0} a[href^="https"]{color:green} a[data-x="y"]{color:pink}
ul li:first-child{padding:1px} ul li:nth-child(2n+1){padding:2px} input:not([type=checkbox]){border:0}
section ~ footer{top:0} h1 + h2{left:0} .a.b{z-index:1} #id1{top:1px} :is(nav, aside) span{color:navy}
.gone:hover{color:red} @media (max-width:600px){.used{color:black}.nope{color:white}}
`

const BODY = `<div class="used"><p class="x">t</p></div><a href="https://example.com">l</a>
<ul><li>1</li><li>2</li></ul><input type="text"><section></section><footer></footer>
<h1></h1><h2></h2><span class="a b"></span><div id="id1"></div><nav><span></span></nav>`

async function inlinedCss(): Promise<string> {
  const critters = new Critters({
    reduceInlineStyles: true,
    logLevel: 'silent',
  })
  const html: string = await critters.process(
    `<html><head><style>${STYLES}</style></head><body>${BODY}</body></html>`
  )
  return /<style>([\s\S]*?)<\/style>/.exec(html)?.[1] ?? ''
}

describe('critters CSS pruning', () => {
  it('keeps every rule whose selector matches the page', async () => {
    const css = await inlinedCss()
    for (const kept of [
      '.used{color:red}',
      'div > p.x{margin:0}',
      'a[href^="https"]{color:green}',
      'ul li:first-child{padding:1px}',
      'ul li:nth-child(2n+1){padding:2px}',
      'input:not([type=checkbox]){border:0}',
      'section ~ footer{top:0}',
      'h1 + h2{left:0}',
      '.a.b{z-index:1}',
      '#id1{top:1px}',
      ':is(nav, aside) span{color:navy}',
      '@media (max-width:600px){.used{color:black}}',
    ]) {
      expect(css).toContain(kept)
    }
  })

  it('drops rules that match nothing on the page', async () => {
    const css = await inlinedCss()
    for (const dropped of [
      '.unused',
      'a[data-x="y"]',
      '.gone:hover',
      '.nope',
    ]) {
      expect(css).not.toContain(dropped)
    }
  })
})
