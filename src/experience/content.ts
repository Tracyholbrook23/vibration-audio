export const chapters = [
  { id: 'power', label: 'Power', short: 'POWER', number: '01' },
  { id: 'engineering', label: 'Internal engineering', short: 'ENGINEERING', number: '02' },
  { id: 'exploded', label: 'Exploded view', short: 'ANATOMY', number: '03' },
  { id: 'energy', label: 'Energy delivery', short: 'ENERGY', number: '04' },
  { id: 'product', label: 'Complete product', short: 'CMAX', number: '05' },
] as const

export const components = [
  { name: '01_Base', label: 'Foundation', detail: 'The base that brings the assembly together.' },
  {
    name: '02_Case',
    label: 'Mounting frame',
    detail: 'The open black frame supports the exposed cell bank.',
  },
  {
    name: '03_Cells',
    label: 'Cell bank',
    detail: 'Panasonic lithium cells are at the heart of CMAX.',
  },
  {
    name: '04_Plates',
    label: 'Cell separators',
    detail: 'Green separator plates locate the individual cell modules.',
  },
  {
    name: '05_Bus_Bars',
    label: 'Bus bars',
    detail: 'Conductive connections link the cell modules.',
  },
  {
    name: '06_Cover',
    label: 'Retention rails',
    detail: 'Upper rails organize the exposed module connections.',
  },
  {
    name: '07_Terminals',
    label: 'Power terminals',
    detail: 'The connection between stored energy and your system.',
  },
  {
    name: '08_Branding',
    label: 'Etched identity',
    detail: 'Vibration Audio identification is etched across the silver bus bars.',
  },
] as const
export type PartName = (typeof components)[number]['name']

export function pageMarkup() {
  const icon = (name: string) =>
    `<svg class="icon" aria-hidden="true"><use href="/icons.svg#${name}"></use></svg>`
  const arrow = `<span aria-hidden="true">${icon('arrow-up-right')}</span>`
  const sections = `
  <section class="chapter chapter--power" id="power" aria-labelledby="power-title">
    <div class="chapter-frame">
      <div class="hero-copy">
        <p class="eyebrow"><span class="live-dot"></span> HIGH-OUTPUT LITHIUM / CMAX SERIES</p>
        <h1 id="power-title">POWER.<br>WITHOUT<br><span>COMPROMISE.</span></h1>
        <p class="hero-description">Behind every extraordinary system,<br>there's an extraordinary source.</p>
        <div class="hero-actions"><button class="button-primary hero-primary" type="button" data-scroll-target="engineering">EXPLORE CMAX <span aria-hidden="true">${icon('arrow-down')}</span></button><a class="text-link" href="/cmax">Shop batteries <span aria-hidden="true">${icon('arrow-up-right')}</span></a></div>
      </div>
      <div class="model-note"><span class="cross">+</span><span>CMAX LITHIUM BANK<br><b>BUILT FOR THE DEMAND.</b></span></div>
      <div class="hero-specs">
        <div><span class="spec-kicker">01 / CELL TECHNOLOGY</span><strong>Panasonic</strong><small>Lithium at the core</small></div>
        <div><span class="spec-kicker">02 / CAPACITY OPTIONS</span><strong>45 <i>/</i> 90 <span>Ah</span></strong><small>Power to match your build</small></div>
        <div><span class="spec-kicker">03 / ASSEMBLED IN</span><strong>Austin, TX<span>${icon('arrow-up-right')}</span></strong><small>Built by Vibration Audio</small></div>
      </div>
    </div>
  </section>
  <section class="chapter chapter--engineering" id="engineering" aria-labelledby="engineering-title">
    <div class="chapter-frame">
      <div class="section-copy"><p class="eyebrow">02 / INTERNAL ENGINEERING</p>
        <h2 id="engineering-title">EVERY DETAIL.<br><span>MORE INTENT.</span></h2>
        <p>Performance begins long before the first note. Follow the structure, connections, and cells that bring a CMAX bank together.</p>
        <div class="engineering-list"><div><b>01</b><span>Panasonic lithium cells</span></div><div><b>02</b><span>Hand-assembled in Austin</span></div><div><b>03</b><span>SPL championship proven</span></div></div>
        <a href="#exploded" class="text-link">Go beneath the surface <span aria-hidden="true">${icon('arrow-down')}</span></a>
      </div>
      <div class="technical-caption"><span>FIG. 01 / EXTERIOR STUDY</span><span>FORM FOLLOWS OUTPUT.</span></div>
    </div>
  </section>
  <section class="chapter chapter--exploded" id="exploded" aria-labelledby="exploded-title">
    <div class="chapter-frame">
      <div class="diagram-heading"><p class="eyebrow">03 / ANATOMY OF POWER</p><h2 id="exploded-title">NOTHING <span>BY CHANCE.</span></h2><p>Eight components. One purpose.</p></div>
      <div class="component-detail"><span id="component-number">03 / CELL BANK</span><p id="component-description">Panasonic lithium cells are at the heart of CMAX.</p></div>
      <div class="diagram-disclaimer">ILLUSTRATIVE ASSEMBLY<span>Internal layout is a visual study, not a manufacturing schematic.</span></div>
      <div class="component-mobile">${components.map((p, i) => `<button type="button" data-component="${i}" aria-label="Inspect ${p.label}">${String(i + 1).padStart(2, '0')}</button>`).join('')}</div>
      <ul class="sr-only">${components.map((p) => `<li>${p.label}: ${p.detail}</li>`).join('')}</ul>
    </div>
  </section>
  <section class="chapter chapter--energy" id="energy" aria-labelledby="energy-title">
    <div class="chapter-frame">
      <div class="section-copy"><p class="eyebrow">04 / ENERGY DELIVERY</p><h2 id="energy-title">STORED ENERGY.<br><span>UNLEASHED.</span></h2>
        <p>From the cell bank to your amplifier. From an electrical impulse to a physical experience. This is where your system begins.</p>
        <div class="signal-chain"><span>CELL BANK</span><i>${icon('arrow-right')}</i><span>AMPLIFIER</span><i>${icon('arrow-right')}</i><span>SOUND</span></div>
        <button class="text-link pulse-button" type="button">Send a pulse ${arrow}</button>
      </div>
      <div class="wave-panel"><div class="wave-label"><span><i class="live-dot"></i> ENERGY TRANSFER</span><span>ILLUSTRATIVE TRACE / NOT MEASURED DATA</span></div><svg class="waveform" viewBox="0 0 1200 100" preserveAspectRatio="none" aria-hidden="true"><path class="wave-axis" d="M0 50H1200"/><path class="wave-path"/><circle class="wave-point" r="3"/></svg><div class="wave-scale"><span>STORAGE</span><span>DELIVERY</span><span>RESPONSE</span></div></div>
    </div>
  </section>
  <section class="chapter chapter--product" id="product" aria-labelledby="product-title">
    <div class="chapter-frame">
      <div class="section-copy"><p class="eyebrow">05 / THE COMPLETE PRODUCT</p><h2 id="product-title">THE FOUNDATION<br>OF <span>LOUD.</span></h2>
        <p>Meet CMAX. Panasonic lithium cells. Austin-built attitude. Power for the system you've been imagining.</p>
        <a class="button-primary" href="/cmax">SHOP CMAX ${arrow}</a>
        <div class="product-contact"><a class="text-link" href="tel:5123735949">Call the build team ${arrow}</a><a class="text-link" href="/blank-2">Start a build inquiry ${arrow}</a></div>
      </div>
      <div class="brand-proof" aria-label="Why choose Vibration Audio"><div><b>SPL</b><span>Championship proven</span></div><div><b>85K+</b><span>Community members</span></div><div><b>USA</b><span>Built in Austin, Texas</span></div></div>
    </div>
  </section>`
  return `
  <div id="experience"><div class="stage-sticky"><div class="stage-atmosphere" aria-hidden="true"><div class="stage-field"></div><div class="stage-grid"></div><svg class="stage-signal" viewBox="0 0 1440 900" preserveAspectRatio="none"><path d="M-80 646 C170 646 218 590 382 590 S638 704 806 704 S1060 514 1190 514 S1370 570 1520 570"/></svg><div class="stage-axis stage-axis--horizontal"></div><div class="stage-axis stage-axis--vertical"></div></div><div class="stage-vignette"></div><canvas id="stage" aria-hidden="true"></canvas><div class="fallback-battery" aria-hidden="true"><img src="/cmax-static.webp" alt="" loading="lazy"></div><svg id="callout-lines" aria-hidden="true"></svg><div id="callout-labels"></div><div class="loading-state" role="status"><span></span>CALIBRATING CMAX</div></div><div class="story">${sections}</div></div>
  <aside class="chapter-rail" aria-label="Story chapters">${chapters.map((c) => `<a href="#${c.id}" aria-label="${c.label}"><span>${c.number}</span><i></i></a>`).join('')}</aside>
  <div class="bottom-rail"><span class="bottom-title">SCROLL TO FEEL THE DIFFERENCE <b>${icon('arrow-down')}</b></span><span class="chapter-current">01 / POWER</span><span class="bottom-location">AUSTIN, TEXAS <span>30.2672° N / 97.7431° W</span></span><div class="progress-track"><i></i></div></div>
  <output class="dev-status" hidden></output>`
}
