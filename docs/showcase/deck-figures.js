// All data and scenario inputs come from the corresponding public slides.
// The original table or note stays in the document, including without JS.
(() => {
  "use strict"
  const project = location.pathname.split("/").filter(Boolean).filter(part => part !== "index.html").pop()
  const slides = document.querySelectorAll(".showcase-deck .deck > .slide")
  const number = (x, digits = 0) => x.toLocaleString("en-CA", {
    minimumFractionDigits: digits, maximumFractionDigits: digits
  })
  const dollars = (x, digits = 0) => "C$" + number(x, digits)
  const signed = x => x < 0 ? "−" : x > 0 ? "+" : ""
  const percent = x => x + "%"
  const volume = x => number(x) + " m³"

  function install(n, title, render, explanation, controls = []) {
    const source = slides[n - 1]?.querySelector(".showcase-columns > .showcase-aside")
    if (!source) return
    const block = document.createElement("div")
    block.className = "df"
    const interactive = controls.length > 0
    const id = "df-" + n
    block.innerHTML = `
      <figure aria-labelledby="${id}">
        <div class="df-heading">
          <h3 id="${id}">${title}</h3>
          ${interactive ? '<button type="button" class="df-reset">Reset</button>' : ""}
        </div>
        <div class="df-result" ${interactive ? 'aria-live="polite" aria-atomic="true"' : ""}></div>
        ${controls.map(([name, min, max, value, step], i) => `
          <div class="df-control">
            <label for="${id}-input-${i}">${name}</label>
            <input type="range" id="${id}-input-${i}" min="${min}" max="${max}" step="${step}" value="${value}">
            <span aria-hidden="true"></span>
          </div>`).join("")}
        <figcaption>${explanation}</figcaption>
      </figure>
      <details><summary>${source.querySelector("table") ? "Original table and notes" : "Original notes"}</summary></details>`
    const inputs = [...block.querySelectorAll("input")]
    function update() {
      const values = inputs.map((input, i) => {
        const value = input.valueAsNumber
        const text = controls[i][5](value)
        input.setAttribute("aria-valuetext", text)
        input.nextElementSibling.textContent = text
        return value
      })
      block.querySelector(".df-result").innerHTML = render(...values)
    }
    if (interactive) {
      block.querySelector(".df-reset").addEventListener("click", () => {
        inputs.forEach(input => { input.value = input.defaultValue })
        update()
      })
      block.addEventListener("input", update)
    }
    update()
    source.replaceWith(block)
    block.querySelector("details").append(source)
  }

  // Lengths share a zero and a fixed upper limit across all slider positions.
  function row(name, value, segments, max, target = null) {
    return `<div class="df-row">
      <div class="df-line"><span>${name}</span><b>${value}</b></div>
      <div class="df-track" aria-hidden="true">
        ${segments.map(([x, tone]) => `<span class="df-${tone}" style="width:${100*x/max}%"></span>`).join("")}
        ${target === null ? "" : `<i style="left:${100*target/max}%"></i>`}
      </div>
    </div>`
  }
  function diverging(name, value, x, limit) {
    return `<div class="df-row">
      <div class="df-line"><span>${name}</span><b>${value}</b></div>
      <div class="df-track" aria-hidden="true">
        <span style="width:${50 + 50*Math.min(0, x)/limit}%"></span>
        <span class="${x < 0 ? "df-red" : "df-teal"}" style="width:${50*Math.abs(x)/limit}%"></span>
        <i style="left:50%"></i>
      </div>
    </div>`
  }
  const key = (tone, name) => `<span class="df-key"><i class="df-${tone}"></i>${name}</span>`
  const legend = (...items) => `<div class="df-legend">${items.join("")}</div>`
  const headline = (answer, description) =>
    `<div class="df-headline"><strong>${answer}</strong><span>${description}</span></div>`

  // Draw the actual reciprocal function, not straight segments between examples.
  // Keep units and endpoint labels in HTML so they scale independently of the plot.
  function reciprocal(x, lo, hi, total, xLabel, yLabel) {
    const y = t => 108 - 96*lo/t
    const left = t => 8 + 384*(t-lo)/(hi-lo)
    const path = Array.from({ length: 121 }, (_, i) => {
      const t = lo + i*(hi-lo)/120
      return (i ? "L" : "M") + left(t) + " " + y(t)
    }).join(" ")
    return `<div class="df-curve" aria-hidden="true">
      <div class="df-axis"><span>${yLabel(total/lo)}</span><span>0</span></div>
      <svg viewBox="0 0 400 110" preserveAspectRatio="none">
        <path class="df-grid" d="M8 12H392 M8 60H392 M8 108H392"/>
        <path class="df-shade" d="${path}V108H8Z"/>
        <path class="df-series" d="${path}"/>
        <path class="df-guide" d="M${left(x)} 108V${y(x)}"/>
      </svg>
      <span class="df-dot" style="left:${left(x)/4}%;top:${100*y(x)/110}%"></span>
      <div class="df-ends"><span>${xLabel(lo)}</span><span>${xLabel(hi)}</span></div>
    </div>`
  }

  function lumberExports(n, years) {
    install(n, "B.C. lumber exports · million m³", () =>
      legend(key("teal", "United States"), key("gold", "Other destinations")) +
      years.map(([year, total, share, us = total*share/100]) =>
        row(year + " · " + share + "% to the U.S.", number(total, 2), [[us, "teal"], [total-us, "gold"]], 26.20)
      ).join(""),
    "The combined length of both colours shows total export volume. The U.S. share rose as other shipments fell faster.")
  }
  if (project === "overseas-markets") {
    const million = x => dollars(x, 1) + "m"
    install(3, "Growth in Canadian export revenue", i => {
      const [goods, wood] = [[37, -14], [57.4, -73.4], [76.5, 5.1]][i]
      const label = x => signed(x) + number(Math.abs(x), 1) + "%"
      return diverging("All merchandise", label(goods), goods, 80) +
             diverging("Softwood lumber", label(wood), wood, 80)
    }, "2017 to 2025, in current Canadian dollars. The centre line marks zero growth.",
    [["Destination", 0, 2, 1, 1, i => ["U.S.", "China", "EU27"][i]]])

    install(4, "Exports to China, 2017 to 2025", () =>
      legend(key("teal", "Mineral fuels"), key("gold", "Ores")) +
      row("Combined gain", "+C$14.53bn", [[9.05, "teal"], [5.48, "gold"]], 15) +
      row("Net gain across all goods", "+C$12.55bn", [[12.55, "ink"]], 15) +
      headline("−C$1.98bn", "net change in all other goods"),
    "The other industries together offset part of the gain in fuels and ores.")

    install(6, "Share of the U.S. shortfall covered", year => {
      const [goods, wood] = year === 2017 ? [58.1, 77.4] : [70.8, 30.5]
      return row("All merchandise", percent(goods), [[goods, "ink"]], 100) +
        row("Softwood lumber", percent(wood), [[wood, "teal"]], 100)
    }, "A full bar covers the entire loss. Switch years to change only the starting sales mix.",
    [["Export base", 2017, 2025, 2025, 8, String]])

    install(7, "How much of the order is redirected?", share => {
      const switched = 204.8 * share / 100
      const extra = 204.8 - switched
      const saved = switched * .1
      return headline(million(extra + saved), "extra revenue in a downturn") +
        row("New production", million(extra), [[extra, "teal"]], 204.8) +
        row("U.S. loss avoided", million(saved), [[saved, "gold"]], 204.8) +
        '<div class="df-line"><span>U.S. loss still faced</span><b>' + million(672.5 - saved) + '</b></div>'
    }, "At 0%, mills produce the whole order in an extra shift. At 100%, they switch buyers for the entire order. The new buyer keeps buying. Figures exclude costs.",
    [["Share redirected", 0, 100, 100, 5, percent]])

    install(8, "What accounts for the volume decline?", () =>
      row("China’s imports from Canada", "100% of decline", [[38, "gold"], [62, "teal"]], 100) +
      legend(key("gold", "38% · smaller market"), key("teal", "62% · lost share")) +
      row("Canada’s share in 2017", "20.0%", [[20, "ink"]], 25) +
      row("Canada’s share in 2025", "7.9%", [[7.9, "ink"]], 25),
    "The upper bar divides the decline into two parts. The lower bars show Canada’s share of China’s softwood imports on a 0–25% scale.")

    install(10, "When does the route pay for itself?", (cost, loss) => {
      const threshold = 100 * cost / loss
      return headline(number(threshold, 1) + "%", "break-even chance of a downturn each year") +
        row("Annual cost per dollar", cost + "¢", [[cost, "gold"]], 20) +
        row("Loss avoided in a downturn", loss + "¢", [[loss, "teal"]], 20)
    }, "Divide annual cost by the loss avoided. Below that probability, expected protection falls short of the cost.",
    [["Annual cost per dollar", 0.5, 5, 1, 0.5, x => x + "¢"],
     ["Fall in U.S. receipts", 5, 20, 10, 1, percent]])
  }

  if (project === "apparel-tariffs") {
    install(4, "Border price for one garment", () =>
      legend(key("teal", "Customs value"), key("gold", "Duty")) +
      [18, 9].map(rate => row(rate + "% tariff", dollars(100+rate),
        [[100, "teal"], [rate, "gold"]], 118)).join("") +
      headline("−" + number(9/118*100, 2) + "%", "C$9 off the original C$118 border price"),
    "The retail price also depends on distribution costs and markups.")
    install(5, "Annual household spending on clothing", () =>
      row("Lowest quintile", dollars(636), [[636, "teal"]], 2381) +
      row("Highest quintile", dollars(2381), [[2381, "ink"]], 2381) +
      headline(number(2381/636, 2) + "×", "as much spending in the highest quintile"),
    "The 2023 spending measure includes children’s clothing and diapers. Groups reflect income before taxes.")
    install(6, "Price change from 2019 to 2025", () =>
      diverging("Clothing", "−7.3%", -7.3, 25) +
      diverging("All items", "+20.7%", 20.7, 25),
    "The centre line marks no change from the 2019 annual average.")
    install(9, "Annual household saving", (a, c, p) => {
      const saving = 636 * (a/100) * (c/100) * .09 * (p/100)
      return headline(dollars(saving, 2), "on a C$636 basket") +
        row("Compared with C$20 a year", dollars(Math.abs(saving - 20), 2) + (saving < 20 ? " below" : " above"), [[saving, "teal"]], 30, 20)
    }, "The mark shows the C$20 example. Adjust the assumptions for a tariff cut from 18% to 9%.",
    [["Affected spending", 25, 75, 50, 5, percent],
     ["Customs value as a share of retail", 40, 60, 50, 5, percent],
     ["Retail pass-through", 50, 100, 75, 5, percent]])
  }

  if (project === "bc-lumber-japan-pilot") {
    lumberExports(2, [[2015, 26.20, 59.3, 15.53], [2025, 11.95, 74.9, 8.95]])
    install(4, "Mainland China relative to Japan", () =>
      row("Import volume", "4.52×", [[4.52, "ink"]], 4.52, 1) +
      row("After distance adjustment", "4.01×", [[4.01, "teal"]], 4.52, 1) +
      row("Actual B.C. shipments", "1.39×", [[1.39, "gold"]], 4.52, 1),
    "The vertical mark represents Japan at 1×. The gravity calculation uses the memo’s illustrative routes.")
    install(5, "Growth needed to replace lost sales", index => {
      const [japan, china] = [[58, 42], [116, 83], [231, 166]][index]
      return row("Japan", "+" + japan + "%", [[japan, "teal"]], 250, 100) +
        row("Mainland China", "+" + china + "%", [[china, "gold"]], 250, 100)
    }, "Each market replaces the entire loss on its own. The mark shows a doubling of 2024 shipments.",
    [["Decline in U.S. orders", 0, 2, 1, 1, i => ["5%", "10%", "20%"][i]]])
    install(7, "Change in gross export receipts", () =>
      diverging("Japan", "+C$116 million", 116, 130) +
      diverging("Mainland China", "−C$122 million", -122, 130),
    "The centre line marks 2024 receipts. Each scenario replaces a 10% U.S. decline in full, before switching costs.")
    install(8, "Mill break-even volume", margin =>
      headline(volume(Math.ceil(500000/margin)), "needed to recover C$500,000") +
      reciprocal(margin, 10, 20, 500000, dollars, number),
    "The curve shows required volume in m³ at each hypothetical margin. The result rounds up to a whole m³.",
    [["Extra margin per m³", 10, 20, 10, 1, dollars]])
  }

  if (project === "japan-hotel-framing") {
    const outreachCost = 50000
    const trialCost = 200000
    const woodPerComplex = 242
    install(2, "Proposed cost above current services", () =>
      legend(key("teal", "FII"), key("gold", "Industry")) +
      [["Current services", 0], ["Buyer outreach", outreachCost], ["Shared trial", trialCost]]
        .map(([label, cost]) => row(label, dollars(cost), [[cost/2, "teal"], [cost/2, "gold"]], trialCost)).join(""),
    "The proposed budgets assume equal contributions from FII and industry. Matching terms still need confirmation.")

    install(4, "Canada’s share of Japanese imports", () => {
      function share(label, canada, world) {
        const pct = 100*canada/world
        return `<div class="df-share">
          <svg viewBox="0 0 48 48" aria-hidden="true">
            <circle cx="24" cy="24" r="19"/>
            <circle cx="24" cy="24" r="19" pathLength="100" stroke-dasharray="${pct} 100"/>
          </svg>
          <div><b>${number(pct, 2)}%</b><span>${label}</span></div>
        </div>`
      }
      return `<div class="df-shares">${share("Mixed S-P-F", 357680, 357740)}
        ${share("Mixed hemlock/fir", 54769, 58561)}
        ${share("All five groups", 488989, 2308549)}</div>`
    }, "Each ring represents imports in that category from January to September 2026. The five groups include both products shown.")

    install(5, "Change in Canadian shipments to Japan", () =>
      diverging("Smaller import market", "−86,764 m³", -86764, 90000) +
      diverging("Higher Canadian shares overall", "+9,094 m³", 9094, 90000) +
      headline("−" + volume(86764 - 9094), "net change across five groups"),
    "The centre marks zero change. Compare January to September in 2025 and 2026, changing market size first.")

    install(8, "How many hotel complexes would cover the trial?", margin => {
      const outreach = outreachCost/margin
      const trial = trialCost/margin
      const count = Math.ceil(trial/woodPerComplex)
      const capacity = Math.ceil(trialCost/(20*woodPerComplex))
      const amount = x => Number.isInteger(x) ? volume(x) : "≈ " + number(x, 1) + " m³"
      const hotels = Array.from({length: capacity}, (_, i) =>
        `<svg viewBox="0 0 24 22" class="${i < count ? "df-needed" : ""}">
          <path d="M1 7 L6 1 H18 L23 7 Z M3 8 H21 V21 H3 Z"/>
          <path class="df-windows" d="M6 11 H8 M11 11 H13 M16 11 H18 M6 16 H8 M16 16 H18 M12 15 V21"/>
        </svg>`).join("")
      return headline(number(count), "whole complexes for the shared trial") +
        `<div class="df-hotels" aria-hidden="true">${hotels}</div>
        <div class="df-volumes">
          <div>Outreach <b>${amount(outreach)}</b></div>
          <div>Trial · 4× the volume <b>${amount(trial)}</b></div>
        </div>`
    }, "Assume all 242 m³ per complex qualify as additional sales. Divide the trial volume by 242 and round up.",
    [["Net gain per m³", 20, 80, 40, 1, dollars]])

    install(9, "How much of the gain remains after costs?", () => {
      const bid = (name, quantity, cost) => {
        const net = quantity*40 - cost
        return row(name + " · " + volume(quantity), dollars(net) + " net", [[net, "teal"], [cost, "gold"]], 5500*40)
      }
      return legend(key("teal", "Net return"), key("gold", "Project cost")) +
        bid("Outreach", 2000, outreachCost) + bid("Shared trial", 5500, trialCost) +
        headline(dollars(10000), "more for outreach")
    }, "Each full bar shows additional volume times C$40 per m³. Both bids are hypothetical.")
  }

  if (project === "lumber-market-diversification") {
    lumberExports(4, [[2015, 26.20, 59.3], [2020, 18.27, 71.6], [2025, 11.95, 74.9]])
    install(5, "Shipments to Japan and South Korea", decline => {
      const base = 827116 + 33595
      const loss = 8950000 * decline/100
      return headline(number(100*loss/base, 1) + "%", "extra volume required") +
        legend(key("teal", volume(base) + " in 2025"), key("gold", volume(loss) + " to replace")) +
        row("Combined volume needed", volume(base+loss), [[base, "teal"], [loss, "gold"]], base+895000)
    }, "Assume other shipments stay fixed and every extra sale replaces lost U.S. volume.",
    [["Decline in U.S. volume", 0, 10, 10, 1, percent]])
    install(7, "Fall in Canadian shipments to Japan", () =>
      headline("−" + volume(47177+47498), "from 2024 to 2025") +
      row("Market size and share combined", "100%", [[47177, "teal"], [47498, "gold"]], 94675) +
      legend(key("teal", "Market size · −47,177 m³"), key("gold", "Canadian share · −47,498 m³")),
    "The midpoint method allocates the decline between the two components. It cannot establish causation.")
    install(9, "Net social benefit by market", benefit => {
      function market(name, imports, gain, cost) {
        const gross = imports*gain*benefit
        const net = gross-cost
        return diverging(name + " · BCR " + number(gross/cost, 2),
          signed(net) + dollars(Math.abs(net)/1000000, 3) + "m", net, 2700000)
      }
      return market("Japan", 3632939, .01, 1000000) + market("South Korea", 1550297, .006, 200000)
    }, "The centre marks zero net benefit. Hold costs and share gains fixed. BCR divides benefits by public cost.",
    [["Benefit per extra m³", 25, 100, 50, 1, dollars]])
  }

  if (project === "quebec-ai-electricity") {
    install(2, "International power trade · TWh", () =>
      row("Exports in 2022", "22.608", [[22.608, "ink"]], 22.608) +
      row("Exports in 2025", "4.192", [[4.192, "teal"]], 22.608) +
      row("Imports in 2025", "7.434", [[7.434, "gold"]], 22.608),
    "Québec imported 3.242 TWh more than it exported in 2025. These figures exclude trade with other provinces.")
    install(5, "Cost per paid GPU-hour", use =>
      headline(dollars(121422/(70080*use/100), 2), "before electricity") +
      reciprocal(use, 25, 100, 121422*100/70080, percent, x => dollars(x, 2)),
    "One server has 70,080 GPU-hours of annual capacity and C$121,422 of annual costs before electricity.",
    [["Paid utilization", 25, 100, 50, 1, percent]])
    install(6, "Annual power bill per server", () =>
      row("A · lower price", dollars(3798), [[3798, "teal"]], 8891) +
      row("B · higher price", dollars(7239), [[7239, "ink"]], 8891) +
      row("Modeled Rate CD", dollars(8891), [[8891, "gold"]], 8891),
    "The comparison assumes 50% paid use. Rate CD includes both energy and peak demand charges.")
    install(9, "Where the discount goes", ownership => {
      const transfer = 27843.66 * 61.80
      const retained = transfer * ownership/100
      const loss = transfer - retained
      return headline(signed(-loss) + dollars(loss), "annual change in Québec welfare") +
        row("Operator gain", dollars(transfer), [[retained, "teal"], [loss, "gold"]], transfer) +
        legend(key("teal", "Québec owners · " + dollars(retained)), key("gold", "Other owners · " + dollars(loss)))
    }, "Assume the same 500 servers run at 50% paid use under either price. The utility gives up the entire discount.",
    [["Québec ownership", 0, 100, 50, 5, percent]])
  }
})()
