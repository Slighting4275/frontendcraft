// FrontendCraft page measurements. Evaluate this whole file in the page as an
// expression, then call it with the document to measure:
//   (<file contents>)(document)
//   (<file contents>)(document.querySelector('iframe').contentDocument)   // Serve.ts frame
// Returns a JSON string. Numbers are evidence for Checklist.md, not a verdict:
// look at the flagged elements in the screenshots before marking an item failed.
((doc) => {
  const win = doc.defaultView;
  const vh = win.innerHeight;
  const css = (el, p) => win.getComputedStyle(el, p);
  const visible = (el) => {
    const r = el.getBoundingClientRect();
    const s = css(el);
    const insideClosedDetails = !!el.closest("details:not([open])") && !el.closest("summary");
    return !insideClosedDetails && r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none" && +s.opacity > 0;
  };
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
  const textEls = [...doc.body.querySelectorAll("*")].filter((el) => ownText(el) && visible(el));
  const tally = (arr) => arr.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {});
  const label = (el) => `"${el.textContent.trim().replace(/\s+/g, " ").slice(0, 36)}"`;

  // Any CSS color (oklch, lab, color(), hex) to [r, g, b, a] through a 1px canvas.
  const cx = doc.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const cache = new Map();
  const rgba = (c) => {
    if (cache.has(c)) return cache.get(c);
    cx.clearRect(0, 0, 1, 1);
    cx.fillStyle = "#000";
    cx.fillStyle = c;
    cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data;
    const v = [d[0], d[1], d[2], d[3] / 255];
    cache.set(c, v);
    return v;
  };
  const over = (top, under) => top.slice(0, 3).map((v, i) => v * top[3] + under[i] * (1 - top[3]));
  const lum = ([r, g, b]) => {
    const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => {
    const x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  // Background behind an element: composite translucent layers down to the first opaque one.
  // Reaching a gradient or image first makes the result unknown: judge that text in the screenshot.
  const background = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      const s = css(e);
      if (s.backgroundImage !== "none") return null;
      const c = rgba(s.backgroundColor);
      if (c[3] > 0) layers.push(c);
      if (layers.length && layers[layers.length - 1][3] >= 0.99) break;
    }
    let base = [255, 255, 255];
    for (let i = layers.length - 1; i >= 0; i--) base = over(layers[i], base);
    return base;
  };

  // An element or ancestor mid-transition (a theme switch, a hover fade) reports an
  // in-between color. Finish CSS transitions first: their end state is the settled color,
  // and a background tab pauses animation clocks, so waiting would never get there.
  // Anything still running after that (looping keyframes) is counted apart, not failed.
  let transitionsFinished = 0;
  for (const a of doc.getAnimations ? doc.getAnimations() : []) {
    if (a.playState === "running" && win.CSSTransition && a instanceof win.CSSTransition) {
      try { a.finish(); transitionsFinished++; } catch {}
    }
  }
  const animating = (el) => {
    for (let e = el; e && e !== doc.documentElement; e = e.parentElement) {
      if (e.getAnimations && e.getAnimations().some((a) => a.playState === "running")) return true;
    }
    return false;
  };

  const contrastFails = [];
  let contrastUnknown = 0;
  let contrastAnimating = 0;
  for (const el of textEls) {
    const s = css(el);
    if (animating(el)) { contrastAnimating++; continue; }
    const bg = background(el);
    if (!bg) { contrastUnknown++; continue; }
    const fg = over(rgba(s.color), bg);
    const px = parseFloat(s.fontSize);
    const large = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700);
    const r = ratio(fg, bg);
    if (r < (large ? 3 : 4.5)) contrastFails.push(`${r.toFixed(2)} ${px}px ${label(el)}`);
  }

  // Rendered font: compare the real width of a text sample with canvas widths in the
  // declared family and in the fallback. Computed style names the declared font even
  // when font-display: optional or swap left the fallback on screen.
  const renderedFont = (el) => {
    if (!el) return null;
    const s = css(el);
    const text = el.textContent.trim().replace(/\s+/g, " ").slice(0, 60);
    const probe = doc.createElement("span");
    probe.textContent = text;
    probe.style.cssText = "position:absolute;white-space:nowrap;visibility:hidden;letter-spacing:normal";
    el.appendChild(probe);
    const real = probe.getBoundingClientRect().width;
    probe.remove();
    const families = s.fontFamily.split(",").map((f) => f.trim());
    const width = (fam) => { cx.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${fam}`; return cx.measureText(text).width; };
    const declared = width(families[0]);
    const fallback = width(families.slice(1).join(",") || "sans-serif");
    const near = (a, b) => Math.abs(a - b) <= Math.max(2, b * 0.015);
    return {
      declared: families[0].replace(/["']/g, ""),
      rendering: near(real, declared) ? "declared font" : near(real, fallback) ? "FALLBACK" : "unclear",
      widths: [Math.round(real), Math.round(declared), Math.round(fallback)].join(" / ") + " (rendered / declared / fallback)",
    };
  };

  const h1 = doc.querySelector("h1");
  const foldEnd = Math.max(vh, h1 ? h1.getBoundingClientRect().bottom + win.scrollY : 0);
  const belowHero = textEls.filter((el) => el.getBoundingClientRect().top + win.scrollY > foldEnd && !el.closest("h1"));
  const smallAboveFold = textEls.filter((el) => el.getBoundingClientRect().top + win.scrollY < vh && parseFloat(css(el).fontSize) < 13);

  const all = [...doc.querySelectorAll("*")];

  // Full-width decoration cut to the content box: a ::before or ::after wider than its
  // element, on an element whose content-visibility, contain or overflow clips paint.
  const clipsPaint = (s) => s.contentVisibility === "auto" || s.contentVisibility === "hidden" ||
    /paint|strict|content/.test(s.contain) || /clip|hidden/.test(s.overflowX);
  const clippedDecoration = all.filter((el) => {
    const s = css(el);
    if (!clipsPaint(s)) return false;
    const w = el.getBoundingClientRect().width;
    return ["::before", "::after"].some((p) => {
      const ps = css(el, p);
      return ps.content !== "none" && ps.position === "absolute" && parseFloat(ps.width) > w + 1;
    });
  }).map((el) => {
    const s = css(el);
    const by = s.contentVisibility !== "visible" ? `content-visibility: ${s.contentVisibility}` : /clip|hidden/.test(s.overflowX) ? `overflow: ${s.overflowX}` : `contain: ${s.contain}`;
    return `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}.${String(el.className).split(" ")[0]} (${by})`;
  });
  const transitionAll = all.filter((el) => {
    const s = css(el);
    return s.transitionProperty.split(",").some((p) => p.trim() === "all") && s.transitionDuration.split(",").some((d) => parseFloat(d) > 0);
  }).length;
  let reducedMotionRule = false;
  for (const sheet of doc.styleSheets) {
    try { for (const r of sheet.cssRules) if (r.media && /prefers-reduced-motion/.test(r.media.mediaText)) reducedMotionRule = true; } catch {}
  }

  const levels = [...doc.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(visible).map((h) => +h.tagName[1]);
  const fields = [...doc.querySelectorAll("input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea")].filter(visible);
  // Touch targets: inline links inside running text are exempt (WCAG 2.5.8), as are 1px skip links.
  const inlineInText = (t) => css(t).display === "inline" && t.parentElement && [...t.parentElement.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const targets = [...doc.querySelectorAll("a[href],button,input:not([type=hidden]),select,summary,[role=button],[role=tab]")].filter(visible).filter((t) => !inlineInText(t));
  const small = targets.filter((t) => { const r = t.getBoundingClientRect(); return r.height < 44 || r.width < 44; });

  // Card reading order. A card is one of 3+ same-tag, same-class siblings that each hold a
  // heading and an action. In visual order a card should read: what it is, a description,
  // then the actions together at the bottom. Flags an action placed above the description
  // paragraph, and footers (the last action) that sit at different heights across a row of equal cards.
  const words = (el) => el.textContent.trim().split(/\s+/).filter(Boolean).length;
  const isAction = (a) => !a.closest("h1,h2,h3,h4,h5,h6") && visible(a) && !inlineInText(a) &&
    !/^(absolute|fixed)$/.test(css(a, "::after").position) && !/^(absolute|fixed)$/.test(css(a, "::before").position);
  const signature = (el) => `${el.tagName}.${[...el.classList].sort().join(".")}`;
  const cardSet = new Set();
  for (const parent of doc.querySelectorAll("body *")) {
    const kids = [...parent.children].filter(visible);
    const groups = tally(kids.map(signature));
    for (const kid of kids) {
      if (groups[signature(kid)] >= 3 && kid.querySelector("h2,h3,h4,h5,h6") && [...kid.querySelectorAll("a[href],button")].some(isAction)) cardSet.add(kid);
    }
  }
  const cards = [...cardSet].filter((c) => ![...cardSet].some((o) => o !== c && o.contains(c)));
  const top = (el) => el.getBoundingClientRect().top;
  const strandedAction = [];
  const footerGap = new Map();
  for (const card of cards) {
    const actions = [...card.querySelectorAll("a[href],button")].filter(isAction);
    const descriptions = [...card.querySelectorAll("p")].filter((p) => visible(p) && words(p) >= 4 && !p.querySelector("a[href],button"));
    const firstAction = actions.sort((a, b) => top(a) - top(b))[0];
    const lastDescription = descriptions.sort((a, b) => top(b) - top(a))[0];
    const name = label(card.querySelector("h2,h3,h4,h5,h6"));
    if (firstAction && lastDescription && top(firstAction) < top(lastDescription)) strandedAction.push(`${name}: ${label(firstAction)} above the description`);
    const lastAction = actions[actions.length - 1];
    if (lastAction) footerGap.set(card, card.getBoundingClientRect().bottom - top(lastAction));
  }
  // Rows: cards sharing a parent, a top edge and a height (a stretched grid row).
  const rows = new Map();
  for (const card of footerGap.keys()) {
    const r = card.getBoundingClientRect();
    const key = `${signature(card.parentElement)}|${Math.round(r.top / 4)}|${Math.round(r.height / 4)}`;
    rows.set(key, [...(rows.get(key) || []), card]);
  }
  const footerMisaligned = [...rows.values()].filter((row) => row.length >= 2).flatMap((row) => {
    const gaps = row.map((c) => footerGap.get(c));
    return Math.max(...gaps) - Math.min(...gaps) > 3
      ? [`${row.map((c) => label(c.querySelector("h2,h3,h4,h5,h6"))).join(", ")}: last action ${gaps.map(Math.round).join("/")}px from card bottom`]
      : [];
  });
  const box = (t) => { const r = t.getBoundingClientRect(); return `${Math.round(r.width)}x${Math.round(r.height)} ${label(t)}`; };
  const text = doc.body.innerText;

  return JSON.stringify({
    viewport: `${win.innerWidth}x${vh}`,
    fontFamilies: tally(textEls.map((el) => css(el).fontFamily.split(",")[0].replace(/["']/g, "").trim())),
    renderedFont: { headline: renderedFont(h1), body: renderedFont(doc.querySelector("main p") || doc.querySelector("p")) },
    sizesBelowHero: tally(belowHero.map((el) => css(el).fontSize)),
    smallAboveFold: { count: smallAboveFold.length, sample: smallAboveFold.slice(0, 6).map((el) => `${css(el).fontSize} ${label(el)}`) },
    contrast: { fails: contrastFails.length, unknownOverImages: contrastUnknown, skippedMidAnimation: contrastAnimating, sample: contrastFails.slice(0, 6) },
    transitionsFinished,
    runningAnimations: doc.getAnimations ? doc.getAnimations().filter((a) => a.playState === "running").length : 0,
    clippedDecoration,
    horizontalOverflowPx: doc.documentElement.scrollWidth - doc.documentElement.clientWidth,
    transitionAll,
    transitionDurations: tally(all.map((el) => css(el).transitionDuration).filter((d) => d !== "0s")),
    reducedMotionRule,
    headings: { h1: doc.querySelectorAll("h1").length, skippedLevels: levels.filter((l, i) => i > 0 && l > levels[i - 1] + 1).length },
    landmarks: ["header", "nav", "main", "footer"].filter((t) => doc.querySelector(t)),
    fields: { total: fields.length, unlabeled: fields.filter((i) => !(i.labels && i.labels.length) && !i.getAttribute("aria-label") && !i.getAttribute("aria-labelledby")).length },
    images: { total: doc.images.length, noAlt: [...doc.images].filter((i) => !i.hasAttribute("alt")).length, noSize: [...doc.images].filter((i) => i.getAttribute("src") && !i.getAttribute("width") && css(i).aspectRatio === "auto").length },
    touchTargets: { checked: targets.length, under44: small.length, sample: small.slice(0, 6).map(box) },
    cards: { checked: cards.length, strandedAction: strandedAction.slice(0, 6), strandedCount: strandedAction.length, footerMisaligned: footerMisaligned.slice(0, 4) },
    emDashes: (text.match(/—/g) || []).length,
    arrowSuffixes: (text.match(/ →/g) || []).length,
  });
})
