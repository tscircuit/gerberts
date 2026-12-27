import { expect, test } from "bun:test"
import { GerberFile } from "../lib/GerberFile.ts"
import { renderGerberToSvg } from "../lib/render/GerberToSvg.ts"

function render(format: string, operations: string) {
  return renderGerberToSvg(
    GerberFile.parse(`${format}
%MOMM*%
%ADD10C,0.5*%
D10*
${operations}
M02*`),
  )
}

test("each axis uses its own decimal precision", () => {
  const svg = render("%FSLAX24Y23*%", "X10000Y2500D03*")
  expect(svg).toContain('<circle cx="1" cy="2.5"')
  expect(svg).toBe(render("%FSLAX24Y24*%", "X10000Y25000D03*"))
})

test("incremental draws and flashes keep omitted axes in place", () => {
  const svg = render(
    "%FSLIX24Y24*%",
    `X10000Y25000D02*
X5000Y-5000D01*
X-2500D01*
Y10000D03*`,
  )
  expect(svg.match(/<(?:line|circle) [^>]+>/g)).toMatchInlineSnapshot(`
    [
      "<line x1="1" y1="2.5" x2="1.5" y2="2" stroke="#000" stroke-width="0.5" stroke-linecap="round"/>",
      "<line x1="1.5" y1="2" x2="1.25" y2="2" stroke="#000" stroke-width="0.5" stroke-linecap="round"/>",
      "<circle cx="1.25" cy="3" r="0.25" fill="#000"/>",
    ]
  `)
  expect(svg).toBe(
    render(
      "%FSLAX24Y24*%",
      `X10000Y25000D02*
X15000Y20000D01*
X12500D01*
Y30000D03*`,
    ),
  )
})

test("without FS the renderer defaults to four decimal places", () => {
  expect(render("", "X10000Y25000D03*")).toContain('<circle cx="1" cy="2.5"')
})
