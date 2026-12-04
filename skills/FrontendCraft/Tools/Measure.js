// FrontendCraft page measurements. Evaluate this whole file in the page as an
// expression, then call it with document (or no arguments). When run on a
// FrontendCraft preview frame, it automatically unwraps #frontendcraft-preview.
//   (<file contents>)(document)
// Returns a JSON string. Numbers are evidence for Checklist.md, not a verdict:
// look at the flagged elements in the screenshots before marking an item failed.
((inputDoc) => {
  const rootDoc = inputDoc ?? document;
  const previewFrame = rootDoc.getElementById?.("frontendcraft-preview");
  let framed = false;
  let doc = rootDoc;
  if (previewFrame && previewFrame.tagName === "IFRAME") {
    try {
      if (previewFrame.contentDocument?.documentElement) {
        doc = previewFrame.contentDocument;
        framed = true;
      }
    } catch {}
  }
  const win = doc.defaultView;
  const vh = win.innerHeight;
  const css = (el, p) => win.getComputedStyle(el, p);

  // Settle running CSS transitions before any measurement. Leave keyframes running.
  let transitionsFinished = 0;
  for (const animation of doc.getAnimations?.() ?? []) {
    if (animation.playState === "running" && win.CSSTransition && animation instanceof win.CSSTransition) {
      try { animation.finish(); transitionsFinished++; } catch {}
    }
  }

  const all = [...doc.querySelectorAll("*")];
  const visibilityOptions = { opacityProperty: true, visibilityProperty: true, checkOpacity: true, checkVisibilityCSS: true };
  const deferredOptions = { ...visibilityOptions, contentVisibilityAuto: true };
  const canCheckVisibility = typeof doc.documentElement.checkVisibility === "function";
  const fallbackVisible = (el) => {
    const style = css(el);
    if (style.visibility !== "visible" || style.display === "contents") return false;
    for (let ancestor = el; ancestor; ancestor = ancestor.parentElement) {
      const style = css(ancestor);
      if (style.display === "none" || +style.opacity === 0) return false;
      if (ancestor !== el && style.contentVisibility === "hidden") return false;
      if (ancestor !== el && ancestor.matches("details:not([open])") &&
          !ancestor.querySelector(":scope > summary")?.contains(el)) return false;
    }
    return true;
  };
  // Classify the whole document before rectangle reads can lay out deferred descendants.
  const eligible = new Set();
  let deferredElements = 0;
  for (const el of all) {
    if (canCheckVisibility) {
      if (el.checkVisibility(deferredOptions)) eligible.add(el);
      else if (el.checkVisibility(visibilityOptions)) deferredElements++;
    } else if (fallbackVisible(el)) {
      eligible.add(el);
    }
  }
  const rectangles = new Map();
  const rect = (el) => {
    if (!rectangles.has(el)) rectangles.set(el, el.getBoundingClientRect());
    return rectangles.get(el);
  };
  const visible = (el) => {
    if (!eligible.has(el)) return false;
    const bounds = rect(el);
    return bounds.width > 1 && bounds.height > 1;
  };
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
  const bodyElements = doc.body ? all.filter((el) => el !== doc.body && doc.body.contains(el)) : [];
  const textEls = bodyElements.filter((el) => ownText(el) && visible(el));
  const parseFontFamilies = (value) =>
    (value.match(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^,'"]+/g) ?? []).map((f) => f.trim()).filter(Boolean);
  const unwrapFamily = (family) => family.replace(/^(["'])(.*)\1$/, "$2");
  const tally = (arr) => arr.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {});
  const label = (el) => `"${el.textContent.trim().replace(/\s+/g, " ").slice(0, 36)}"`;

  // Resolve CSS colors to premultiplied sRGB so opacity can scale an entire group.
  const cx = doc.createElement("canvas").getContext("2d", { willReadFrequently: true });
  const cache = new Map();
  const rgba = (c) => {
    if (cache.has(c)) return cache.get(c);
    cx.clearRect(0, 0, 1, 1);
    cx.fillStyle = "#000";
    cx.fillStyle = c;
    cx.fillRect(0, 0, 1, 1);
    const d = cx.getImageData(0, 0, 1, 1).data;
    const alpha = d[3] / 255;
    const v = [d[0] * alpha, d[1] * alpha, d[2] * alpha, alpha];
    cache.set(c, v);
    return v;
  };
  const over = (top, under) => top.map((value, i) => value + under[i] * (1 - top[3]));
  const lum = ([r, g, b]) => {
    const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => {
    const x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  const rootStyle = css(doc.documentElement);
  const bodyStyle = css(doc.body);
  const preference = (query) => win.matchMedia?.(query).matches ?? null;
  const schemes = rootStyle.colorScheme?.split(/\s+/).filter((scheme) => scheme !== "only") ?? [];
  const darkCanvas = schemes.includes("dark") &&
    (!schemes.includes("light") || preference("(prefers-color-scheme: dark)"));
  const forcedColors = preference("(forced-colors: active)");
  // A transparent HTML root can paint the body's background on the canvas,
  // outside the body's opacity group.
  const translucentCanvasGroup = rootStyle.backgroundImage === "none" &&
    rgba(rootStyle.backgroundColor)[3] === 0 && rgba(bodyStyle.backgroundColor)[3] > 0 &&
    (Number(rootStyle.opacity) < 1 || Number(bodyStyle.opacity) < 1);
  const paintEffects = [
    ["filter", "none"], ["backdrop-filter", "none"], ["mix-blend-mode", "normal"],
    ["mask-image", "none"], ["text-shadow", "none"],
  ];
  const lightCanvas = [255, 255, 255, 1];
  const contrastAt = (el, textStyle) => {
    if (forcedColors) return { reason: "forced colors" };
    if (translucentCanvasGroup) return { reason: "document canvas background" };
    let foreground = rgba(textStyle.getPropertyValue("-webkit-text-fill-color") || textStyle.color);
    let background = [0, 0, 0, 0];
    for (let layer = el; layer; layer = layer.parentElement) {
      const style = layer === el ? textStyle : css(layer);
      if (style.display === "contents") continue;
      for (const [property, inactive] of paintEffects) {
        const value = style.getPropertyValue(property);
        if (value && value !== inactive) return { reason: property };
      }
      // Color behind the text must be computed both with and without the glyph.
      // Apply each element's opacity after compositing its foreground and background.
      if (background[3] < 1) {
        if (style.backgroundClip?.split(",").some((value) => value.trim() === "text")) {
          return { reason: "background clipped to text" };
        }
        if (style.backgroundImage !== "none") return { reason: "image or gradient" };
        const layerColor = rgba(style.backgroundColor);
        foreground = over(foreground, layerColor);
        background = over(background, layerColor);
      }
      const opacity = Number(style.opacity);
      if (opacity < 1) {
        foreground = foreground.map((value) => value * opacity);
        background = background.map((value) => value * opacity);
      }
    }
    if (background[3] < 1 && darkCanvas) return { reason: "browser canvas color" };
    return { score: ratio(over(foreground, lightCanvas), over(background, lightCanvas)) };
  };

  const animating = (el) => {
    for (let e = el; e; e = e.parentElement) {
      if (e.getAnimations && e.getAnimations().some((a) => a.playState === "running")) return true;
    }
    return false;
  };

  const contrastFails = [];
  const manualContrast = { count: 0, reasons: {}, sample: [] };
  let contrastAnimating = 0;
  for (const el of textEls) {
    const s = css(el);
    if (animating(el)) { contrastAnimating++; continue; }
    const { score, reason } = contrastAt(el, s);
    if (reason) {
      manualContrast.count++;
      manualContrast.reasons[reason] = (manualContrast.reasons[reason] || 0) + 1;
      if (manualContrast.sample.length < 6) manualContrast.sample.push(`${reason} ${label(el)}`);
      continue;
    }
    const px = parseFloat(s.fontSize);
    const large = px >= 24 || (px >= 18.66 && +s.fontWeight >= 700);
    if (score < (large ? 3 : 4.5)) contrastFails.push(`${score.toFixed(2)} ${px}px ${label(el)}`);
  }

  // Check whether the first family resolves independently of the canvas fallback.
  // Widths offer evidence for this sample. Glyph fallback can still vary within it.
  const renderedFont = (el) => {
    if (!el) return null;
    const s = css(el);
    const text = el.textContent.trim().replace(/\s+/g, " ").slice(0, 60);
    if (!text) return null;
    const families = parseFontFamilies(s.fontFamily);
    const firstFamily = families[0];
    if (!firstFamily) return null;
    const font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize}`;
    const probe = doc.createElement("span");
    probe.textContent = text;
    probe.style.cssText = "all:initial;position:absolute;display:inline-block;visibility:hidden;white-space:pre;max-width:none";
    probe.style.font = `${font} ${s.fontFamily}`;
    let real;
    try {
      el.appendChild(probe);
      real = probe.offsetWidth;
    } finally {
      probe.remove();
    }
    const width = (family) => {
      cx.font = `${font} ${family}`;
      return cx.measureText(text).width;
    };
    const declared = width(firstFamily);
    const fallbackStack = families.slice(1).join(", ");
    const fallback = width(fallbackStack || "serif");
    const withSerif = width(`${firstFamily}, serif`);
    const withMono = width(`${firstFamily}, monospace`);
    const equalWidths = (a, b) => Math.abs(a - b) < 0.1;
    const followsFallback = !equalWidths(withSerif, withMono) &&
      equalWidths(withSerif, width("serif")) && equalWidths(withMono, width("monospace"));
    const independentlyResolved = equalWidths(withSerif, withMono) && equalWidths(declared, withSerif);
    const near = (a, b) => Math.abs(a - b) <= Math.max(2, b * 0.015);
    let rendering = "unclear";
    let reason = "The sample widths do not distinguish the rendered font.";
    if (followsFallback || (near(real, fallback) && !near(real, declared))) {
      rendering = "FALLBACK";
      reason = "The first family did not account for the measured text width.";
    } else if (independentlyResolved && near(real, declared) && !near(real, fallback)) {
      rendering = "declared font";
      reason = "The width matches the first family and differs from the fallback.";
    }
    return {
      declared: unwrapFamily(firstFamily),
      rendering,
      reason,
      widths: [Math.round(real), Math.round(declared), Math.round(fallback)].join(" / ") + " (rendered / declared / fallback)",
    };
  };

  const h1 = [...doc.querySelectorAll("h1")].find(visible);
  const bodySample = [...doc.querySelectorAll("main p")].find(visible) || [...doc.querySelectorAll("p")].find(visible);
  const foldEnd = Math.max(vh, h1 ? rect(h1).bottom + win.scrollY : 0);
  const belowHero = textEls.filter((el) => rect(el).top + win.scrollY > foldEnd && !el.closest("h1"));
  const smallAboveFold = textEls.filter((el) => rect(el).top + win.scrollY < vh && parseFloat(css(el).fontSize) < 13);

  // Full-width decoration cut to the content box: a ::before or ::after wider than its
  // element, on an element whose content-visibility, contain or overflow clips paint.
  const clipsPaint = (s) => s.contentVisibility === "auto" || s.contentVisibility === "hidden" ||
    /paint|strict|content/.test(s.contain) || /clip|hidden/.test(s.overflowX);
  const clippedDecoration = all.filter((el) => {
    const s = css(el);
    if (!eligible.has(el) || !clipsPaint(s)) return false;
    const w = rect(el).width;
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
    const index = s.transitionProperty.split(",").map((property) => property.trim()).lastIndexOf("all");
    const durations = s.transitionDuration.split(",").map(parseFloat);
    return index >= 0 && durations[index % durations.length] > 0;
  }).length;
  const hasReducedMotion = (source) => /\(\s*prefers-reduced-motion(?=\s*[:)])/i.test(source.media?.mediaText ?? "");
  const seenSheets = new Set();
  const hasReducedMotionRule = (rules) => Array.from(rules).some((rule) =>
    hasReducedMotion(rule) || (rule.cssRules && hasReducedMotionRule(rule.cssRules)) ||
    (rule.styleSheet && hasReducedMotionSheet(rule.styleSheet)));
  const hasReducedMotionSheet = (sheet) => {
    if (sheet.disabled || seenSheets.has(sheet)) return false;
    seenSheets.add(sheet);
    if (hasReducedMotion(sheet)) return true;
    try { return hasReducedMotionRule(sheet.cssRules); } catch { return false; }
  };
  const reducedMotionRule = [...doc.styleSheets, ...(doc.adoptedStyleSheets ?? [])].some(hasReducedMotionSheet);

  const levels = [...doc.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(visible).map((h) => +h.tagName[1]);
  const fields = [...doc.querySelectorAll("input:not([type=hidden]):not([type=submit]):not([type=button]),select,textarea")].filter(visible);
  // Touch targets: inline links inside running text are exempt (WCAG 2.5.8), as are 1px skip links.
  const inlineInText = (t) => css(t).display === "inline" && t.parentElement && [...t.parentElement.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim());
  const targets = [...doc.querySelectorAll("a[href],button,input:not([type=hidden]),select,summary,[role=button],[role=tab]")].filter(visible).filter((t) => !inlineInText(t));
  const small = targets.filter((t) => { const r = rect(t); return r.height < 44 || r.width < 44; });

  // Card reading order. A card is one of 3+ same-tag, same-class siblings that each hold a
  // heading and an action. In visual order a card should read: what it is, a description,
  // then the actions together at the bottom. Flags an action placed above the description
  // paragraph, and footers (the last action) that sit at different heights across a row of equal cards.
  const words = (el) => el.textContent.trim().split(/\s+/).filter(Boolean).length;
  const isAction = (a) => !a.closest("h1,h2,h3,h4,h5,h6") && visible(a) && !inlineInText(a) &&
    !/^(absolute|fixed)$/.test(css(a, "::after").position) && !/^(absolute|fixed)$/.test(css(a, "::before").position);
  const signature = (el) => `${el.tagName}.${[...el.classList].sort().join(".")}`;
  const headingIn = (el) => [...el.querySelectorAll("h2,h3,h4,h5,h6")].find(visible);
  const cardSet = new Set();
  for (const parent of bodyElements) {
    const kids = [...parent.children].filter(visible);
    const groups = tally(kids.map(signature));
    for (const kid of kids) {
      if (groups[signature(kid)] >= 3 && headingIn(kid) && [...kid.querySelectorAll("a[href],button")].some(isAction)) cardSet.add(kid);
    }
  }
  const cards = [...cardSet].filter((c) => ![...cardSet].some((o) => o !== c && o.contains(c)));
  const top = (el) => rect(el).top;
  const strandedAction = [];
  const footerGap = new Map();
  for (const card of cards) {
    const actions = [...card.querySelectorAll("a[href],button")].filter(isAction);
    const descriptions = [...card.querySelectorAll("p")].filter((p) => visible(p) && words(p) >= 4 && !p.querySelector("a[href],button"));
    const firstAction = actions.sort((a, b) => top(a) - top(b))[0];
    const lastDescription = descriptions.sort((a, b) => top(b) - top(a))[0];
    const name = label(headingIn(card));
    if (firstAction && lastDescription && top(firstAction) < top(lastDescription)) strandedAction.push(`${name}: ${label(firstAction)} above the description`);
    const lastAction = actions[actions.length - 1];
    if (lastAction) footerGap.set(card, rect(card).bottom - top(lastAction));
  }
  // Rows: cards sharing a parent, a top edge and a height (a stretched grid row).
  const rowsByParent = new Map();
  for (const card of footerGap.keys()) {
    const parent = card.parentElement;
    if (!rowsByParent.has(parent)) rowsByParent.set(parent, new Map());
    const rows = rowsByParent.get(parent);
    const r = rect(card);
    const key = `${Math.round(r.top / 4)}|${Math.round(r.height / 4)}`;
    if (!rows.has(key)) rows.set(key, []);
    rows.get(key).push(card);
  }
  const rows = [...rowsByParent.values()].flatMap((group) => [...group.values()]);
  const footerMisaligned = rows.filter((row) => row.length >= 2).flatMap((row) => {
    const gaps = row.map((c) => footerGap.get(c));
    return Math.max(...gaps) - Math.min(...gaps) > 3
      ? [`${row.map((c) => label(headingIn(c))).join(", ")}: last action ${gaps.map(Math.round).join("/")}px from card bottom`]
      : [];
  });
  const box = (t) => { const r = rect(t); return `${Math.round(r.width)}x${Math.round(r.height)} ${label(t)}`; };

  // Rendered-browser Search, GEO, and AEO evidence (strictly rendered DOM scope, not indexed state).
  const measureSearch = () => {
    const metaContent = (selector) =>
      [...doc.querySelectorAll(selector)].map((el) => el.getAttribute("content")?.trim() ?? "").filter(Boolean);
    const metaDescriptions = metaContent('meta[name="description" i]');
    const robotsMeta = metaContent('meta[name="robots" i], meta[name="googlebot" i]');
    const canonicals = [...doc.querySelectorAll('link[rel~="canonical" i]')]
      .map((el) => el.getAttribute("href")?.trim() ?? "")
      .filter(Boolean);
    const retiredRichResultTypes = new Set([
      "FAQPage", "HowTo", "Quiz", "ClaimReview", "SpecialAnnouncement", "Occupation",
    ]);
    const jsonLdScripts = [...doc.querySelectorAll('script[type="application/ld+json" i]')];
    const jsonLdTypes = [];
    const jsonLdInvalid = [];
    const collectJsonLdTypes = (node) => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) { node.forEach(collectJsonLdTypes); return; }
      if (node["@type"]) {
        const types = Array.isArray(node["@type"]) ? node["@type"] : [node["@type"]];
        for (const t of types) if (typeof t === "string" && t.trim()) jsonLdTypes.push(t.trim());
      }
      if (Array.isArray(node["@graph"])) node["@graph"].forEach(collectJsonLdTypes);
      for (const [k, v] of Object.entries(node)) {
        if (k !== "@graph" && k !== "@type" && v && typeof v === "object") collectJsonLdTypes(v);
      }
    };
    jsonLdScripts.forEach((script, idx) => {
      try {
        collectJsonLdTypes(JSON.parse(script.textContent || ""));
      } catch (err) {
        jsonLdInvalid.push(`script[${idx}]: ${err.message}`);
      }
    });
    const uniqueJsonLdTypes = [...new Set(jsonLdTypes)];
    const visibleAnchors = [...doc.querySelectorAll("a")].filter(visible);
    const nonCrawlableAnchors = visibleAnchors.filter((a) => {
      const raw = a.getAttribute("href")?.trim() ?? "";
      return !raw || raw === "#" || /^javascript:/i.test(raw);
    });
    const jsNavButtons = [...doc.querySelectorAll("button[onclick], [role=button][onclick]")]
      .filter(visible)
      .filter((el) => /(?:location|href|navigate|router|page|window\.open)/i.test(el.getAttribute("onclick") ?? ""));
    const aboveFoldImages = [...doc.images].filter((img) => visible(img) && rect(img).top + win.scrollY < vh);
    const lazyAboveFold = aboveFoldImages.filter((img) => (img.getAttribute("loading") ?? "").toLowerCase() === "lazy");
    const highPriorityImages = aboveFoldImages.filter((img) => (img.getAttribute("fetchpriority") ?? "").toLowerCase() === "high");
    const visibleCanvases = [...doc.querySelectorAll("canvas")].filter(visible).length;

    return {
      title: doc.title?.trim() ?? "",
      metaDescriptionCount: metaDescriptions.length,
      metaDescription: metaDescriptions[0] ?? null,
      canonicals,
      robotsMeta,
      jsonLd: {
        count: jsonLdScripts.length,
        types: uniqueJsonLdTypes,
        invalid: jsonLdInvalid,
        retiredRichResultTypes: uniqueJsonLdTypes.filter((t) => retiredRichResultTypes.has(t)),
      },
      links: {
        crawlable: visibleAnchors.length - nonCrawlableAnchors.length,
        nonCrawlable: nonCrawlableAnchors.length,
        nonCrawlableSample: nonCrawlableAnchors.slice(0, 6).map(label),
        jsNavButtons: jsNavButtons.length,
        jsNavSample: jsNavButtons.slice(0, 6).map(label),
      },
      lcpImages: {
        aboveFold: aboveFoldImages.length,
        lazyAboveFold: lazyAboveFold.length,
        lazySample: lazyAboveFold.slice(0, 6).map((img) => img.getAttribute("src") || label(img)),
        highPriority: highPriorityImages.length,
      },
      visibleCanvases,
    };
  };

  const report = {
    viewport: `${win.innerWidth}x${vh}`,
    coverage: {
      scrollY: win.scrollY,
      deferredElements: canCheckVisibility ? deferredElements : null,
      reducedMotion: preference("(prefers-reduced-motion: reduce)"),
      framed,
    },
    fontFamilies: tally(
      textEls.map((el) => unwrapFamily(parseFontFamilies(css(el).fontFamily)[0] ?? "")).filter(Boolean),
    ),
    renderedFont: null,
    sizesBelowHero: tally(belowHero.map((el) => css(el).fontSize)),
    smallAboveFold: { count: smallAboveFold.length, sample: smallAboveFold.slice(0, 6).map((el) => `${css(el).fontSize} ${label(el)}`) },
    contrast: {
      fails: contrastFails.length,
      unknownOverImages: manualContrast.reasons["image or gradient"] ?? 0,
      skippedMidAnimation: contrastAnimating,
      sample: contrastFails.slice(0, 6),
      manualReview: manualContrast,
    },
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
    search: measureSearch(),
  };
  const text = doc.body.innerText;
  report.emDashes = (text.match(/—/g) || []).length;
  report.arrowSuffixes = (text.match(/ →/g) || []).length;
  // Appending a font probe can affect CSS selectors. Measure it after the report.
  report.renderedFont = { headline: renderedFont(h1), body: renderedFont(bodySample) };
  return JSON.stringify(report);
})
