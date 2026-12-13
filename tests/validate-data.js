"use strict";
const loadData = require("./load-data.js");
const { validateBands, maxScore } = require("../js/scoring.js");

function contrast(a, b) {
  function luminance(hex) {
    const rgb = hex.slice(1).match(/../g).map(v => parseInt(v, 16) / 255).map(v => v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4);
    return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
  }
  const values = [luminance(a), luminance(b)].sort((a, b) => b - a);
  return (values[0] + .05) / (values[1] + .05);
}

function validate(S) {
  const errors = [], warnings = [], ratios = [];
  const ids = new Set();
  const text = value => typeof value === "string" && value.trim().length > 0;
  function requireValue(condition, message) { if (!condition) errors.push(message); }
  function unique(id, label) {
    requireValue(typeof id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id), label + ": invalid id");
    requireValue(!ids.has(id), label + ": duplicate id " + id);
    ids.add(id);
  }
  try { validateBands(S.config.bands); } catch (e) { errors.push(e.message); }
  requireValue(Number.isInteger(S.config.affiliateMinScore) && S.config.affiliateMinScore >= 1 && S.config.affiliateMinScore <= maxScore, "Invalid affiliate threshold");
  requireValue(Number.isFinite(S.config.advanceDelayMs) && S.config.advanceDelayMs >= 0, "Invalid advance delay");
  const scales = S.config.scales || {};
  requireValue(Object.keys(scales).length > 0, "Answer scales are required");
  for (const [id, labels] of Object.entries(scales)) {
    requireValue(Array.isArray(labels) && labels.length === 5 && labels.every(text) && new Set(labels).size === 5, "Scale " + id + ": needs 5 distinct labels (1 = least concern, 5 = most)");
  }
  const interp = (S.config.copy && S.config.copy.interpretations) || {};
  for (let score = 1; score <= maxScore; score++) requireValue(text(interp[score]), "Missing interpretation for score " + score);
  for (const key of ["driversIntro", "driversNone"]) requireValue(S.config.copy && text(S.config.copy[key]), "Missing copy." + key);
  const allCopy = Object.values(interp).join(" ");
  requireValue(!/\bdeficien|\byou lack/i.test(allCopy), "Interpretations must not say someone is deficient or lacks a nutrient");
  requireValue(Array.isArray(S.categories) && S.categories.length > 0, "Categories are required");
  requireValue(Array.isArray(S.nutrients) && S.nutrients.length > 0, "Nutrients are required");
  const categories = new Set();
  for (const c of S.categories || []) {
    unique(c.id, "Category"); categories.add(c.id);
    for (const field of ["name", "blurb"]) requireValue(text(c[field]), c.id + ": missing " + field);
    requireValue(text(c.blurb) && c.blurb.trim().split(/\s+/).length <= 6, c.id + ": blurb exceeds six words");
    requireValue(Number.isFinite(c.order), c.id + ": order required");
    for (const key of ["accent", "tint", "onAccent"]) requireValue(/^#[0-9a-f]{6}$/i.test(c[key]), c.id + ": invalid " + key);
    if ([c.accent, c.tint, c.onAccent].every(v => /^#[0-9a-f]{6}$/i.test(v))) {
      const ratio = contrast(c.accent, c.onAccent);
      requireValue(ratio >= 4.5, c.id + ": accent text contrast below 4.5:1");
      requireValue(contrast(c.tint, "#505050") >= 4.5, c.id + ": muted body contrast below 4.5:1");
      ratios.push(c.id + " " + ratio.toFixed(2) + ":1");
    }
  }
  for (const n of S.nutrients || []) {
    unique(n.id, "Nutrient");
    requireValue(categories.has(n.category), n.id + ": unknown category " + n.category);
    for (const field of ["name", "summary", "typicalIntake"]) requireValue(text(n[field]), n.id + ": missing " + field);
    requireValue(["standard", "high"].includes(n.cautionLevel), n.id + ": invalid cautionLevel");
    requireValue(n.upperLimitNote === null || text(n.upperLimitNote), n.id + ": upperLimitNote must be text or null");
    requireValue(n.cautionLevel !== "high" || text(n.upperLimitNote), n.id + ": high caution needs a caution note");
    requireValue(Array.isArray(n.foodSources) && n.foodSources.length >= 3 && n.foodSources.length <= 5 && n.foodSources.every(text), n.id + ": expected 3–5 food sources");
    requireValue(S.config.questionsPerCheck === 10, "config.questionsPerCheck must be 10");
    requireValue(Array.isArray(n.questions), n.id + ": questions required");
    // Whatever the About-you answers, every check-in shows exactly ten questions.
    for (const key of ["female", "other"]) {
      requireValue((n.questions || []).filter(q => !q.audience || q.audience === key).length === 10, n.id + ": expected exactly 10 questions for the " + key + " profile");
    }
    // Optional wording for nutrients without a routine blood test (e.g. fibre).
    for (const field of ["moderateCallout", "highCallout", "testContext"]) requireValue(n[field] === undefined || text(n[field]), n.id + ": " + field + " must be text");
    for (const field of ["ageWeight", "menopauseWeight"]) {
      requireValue(n[field] === undefined || (Number.isInteger(n[field]) && n[field] >= 1 && n[field] <= 3), n.id + ": " + field + " must be an integer 1–3");
    }
    for (const q of n.questions || []) {
      unique(q.id, n.id + " question");
      for (const key of ["text", "topic"]) requireValue(text(q[key]), q.id + ": missing " + key);
      requireValue(text(q.topic) && q.topic.length <= 36, q.id + ": topic must be at most 36 characters");
      requireValue(Object.prototype.hasOwnProperty.call(scales, q.scale), q.id + ": unknown scale " + q.scale);
      requireValue(Number.isInteger(q.weight) && q.weight >= 1 && q.weight <= 3, q.id + ": weight must be 1–3");
      // Every question runs the same way (5 = most concern), so answers can't cancel out.
      requireValue(q.reverse === false, q.id + ": reverse must be false; phrase the question so 5 means most concern");
      requireValue(["symptom", "diet", "lifestyle", "medical", "background"].includes(q.kind), q.id + ": invalid kind");
      requireValue(q.audience === undefined || ["female", "other"].includes(q.audience), q.id + ": audience must be female or other");
    }
    const links = S.affiliate && S.affiliate.links[n.id];
    const anyLinks = S.affiliate && Object.keys(S.affiliate.links || {}).length > 0;
    if (anyLinks && (!links || !links.length)) warnings.push(n.id + ": no affiliate entry (allowed)");
  }
  if (S.affiliate && !Object.keys(S.affiliate.links || {}).length) warnings.push("no partner links yet: results show no shopping section (allowed)");
  requireValue(S.affiliate && text(S.affiliate.disclosure), "Affiliate disclosure required");
  for (const [id, links] of Object.entries(S.affiliate ? S.affiliate.links : {})) {
    requireValue(S.nutrients.some(n => n.id === id), "Affiliate references unknown nutrient " + id);
    requireValue(!((S.summaryRules && S.summaryRules.testFirst) || []).includes(id), id + ": test-first nutrients must not have shopping links");
    requireValue(Array.isArray(links) && links.length >= 1 && links.length <= 3, id + ": expected 1–3 affiliate links");
    for (const link of Array.isArray(links) ? links : []) {
      requireValue(text(link.label), id + ": affiliate label required");
      try {
        const url = new URL(link.url);
        requireValue(url.protocol === "https:", id + ": partner links must use https");
      } catch (_) { errors.push(id + ": malformed affiliate URL"); }
    }
  }
  // Icons are optional, but a named icon must exist in js/icons.js.
  const icons = S.icons || {};
  const items = [...(S.categories || []), ...(S.nutrients || []), ...((S.shop && S.shop.categories) || []), ...(Array.isArray(S.products) ? S.products : [])];
  for (const item of items) requireValue(item.icon === undefined || Object.prototype.hasOwnProperty.call(icons, item.icon), (item.id || "item") + ": unknown icon " + item.icon);
  validateShop(S, { errors, warnings, ratios, requireValue, text });
  validateAccounts(S, { warnings, requireValue, text });
  validateProfileAndLearn(S, { requireValue, text });
  validateWellness(S, { warnings, requireValue, text });
  return { errors, warnings, ratios };
}

// About-you age groups and the Learn library (data/learn.js).
function validateProfileAndLearn(S, { requireValue, text }) {
  const groups = S.config.ageGroups;
  requireValue(Array.isArray(groups) && groups.length === 5, "config.ageGroups must list exactly 5 age groups (they map to answers 1–5)");
  let next = 18;
  for (const g of Array.isArray(groups) ? groups : []) {
    requireValue(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(g.id) && text(g.label) && g.min === next && g.max >= g.min, "Age group " + g.id + ": must start at 18 and be contiguous");
    next = g.max + 1;
  }
  const best = (S.products || []).filter(p => p.bestSeller !== undefined && typeof p.bestSeller !== "boolean");
  requireValue(best.length === 0, "Products: bestSeller must be true or false");

  const numbers = value => (String(value).match(/\d[\d,.]*\d|\d/g) || []).map(x => x.replace(/,/g, ""));
  const noClaims = /\byou (are|'re|’re) deficient|\byou lack/i;
  requireValue(S.learn && typeof S.learn === "object", "Learn library (data/learn.js) is required");
  for (const n of S.nutrients || []) {
    const L = S.learn && S.learn[n.id];
    if (!L) { requireValue(false, n.id + ": missing Learn entry"); continue; }
    const id = n.id + " learn";
    for (const key of ["tagline", "whatItIs", "tooMuch", "testing", "foodTip", "lowSignsNote"]) requireValue(text(L[key]), id + ": missing " + key);
    requireValue(Array.isArray(L.keyFacts) && L.keyFacts.length === 4 && L.keyFacts.every(f => text(f.label) && text(f.value)), id + ": keyFacts needs exactly 4 {label, value}");
    requireValue(Array.isArray(L.does) && L.does.length >= 3 && L.does.every(d => text(d.title) && text(d.text)), id + ": does needs at least 3 {title, text}");
    requireValue(Array.isArray(L.atRisk) && L.atRisk.length >= 3 && L.atRisk.every(text), id + ": atRisk needs at least 3 items");
    requireValue(Array.isArray(L.lowSigns) && L.lowSigns.length >= 3 && L.lowSigns.every(text), id + ": lowSigns needs at least 3 items");
    requireValue(Array.isArray(L.interactions) && L.interactions.length >= 1 && L.interactions.every(m => text(m.name) && text(m.text)), id + ": interactions needs {name, text} items");
    requireValue(Array.isArray(L.indianFoods) && L.indianFoods.every(text), id + ": indianFoods must be a list of text");
    const foods = L.foods || [];
    requireValue(foods.length > 0 || (Array.isArray(L.limitFoods) && L.limitFoods.length >= 3), id + ": needs foods or limitFoods");
    requireValue(foods.every(f => text(f.food) && text(f.serving) && text(f.amount) && typeof f.veg === "boolean"), id + ": every food needs food, serving, amount and veg true/false");
    requireValue((n.sources || []).length > 0, n.id + ": Learn pages need at least one source link");
    // Plain-language summaries must not diagnose the reader.
    requireValue(!noClaims.test(JSON.stringify(L)), id + ": must not say the reader is deficient or lacks a nutrient");

    const rows = L.needs && L.needs.rows;
    requireValue(text(L.needs && L.needs.note) && Array.isArray(rows) && rows.length >= 1, id + ": needs.note and needs.rows are required");
    for (const r of Array.isArray(rows) ? rows : []) {
      requireValue(["all", "female", "male"].includes(r.sex) && text(r.ages) && text(r.amount) && Number.isInteger(r.from) && (r.to === null || (Number.isInteger(r.to) && r.to >= r.from)), id + ": invalid needs row " + r.ages);
      // Every figure in the table must also be in the reference text used by the quiz result page.
      for (const num of numbers(r.amount)) requireValue(numbers(n.typicalIntake).includes(num), id + ": needs figure " + num + " is not in typicalIntake");
    }
    // Rows must cover every adult age group for every sex, so the "You" row always exists.
    for (const sex of ["female", "male"]) for (const g of Array.isArray(groups) ? groups : []) {
      const hit = (Array.isArray(rows) ? rows : []).some(r => (r.sex === "all" || r.sex === sex) && r.from <= g.max && (r.to === null || r.to >= g.min));
      requireValue(hit, id + ": no needs row for " + sex + " aged " + g.label);
    }
    // The upper limit shown on Learn must agree with the one on the result page.
    if (n.upperLimitNote) {
      for (const num of numbers(L.tooMuch)) requireValue(numbers(n.upperLimitNote).includes(num), id + ": tooMuch figure " + num + " is not in upperLimitNote");
    }
  }
}

// Site details, data/services.js (Wellness), data/starter.js and data/i18n-hi.js.
function validateWellness(S, { warnings, requireValue, text }) {
  const https = url => { try { return new URL(url).protocol === "https:"; } catch (_) { return false; } };
  const icons = S.icons || {};
  const hasIcon = name => Object.prototype.hasOwnProperty.call(icons, name);
  const list = value => Array.isArray(value) && value.length > 0 && value.every(text);

  requireValue(/^https:\/\/.+\/$/.test(S.config.siteUrl || ""), "config.siteUrl must be an https address ending in /");
  const o = S.config.owner;
  requireValue(o && text(o.name) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(o.email || "") && text(o.city) && text(o.story), "config.owner needs name, email, city and story");
  for (const [key, url] of Object.entries(S.config.social || {})) requireValue(url === "" || https(url), "config.social." + key + " must be empty or an https address");

  const sv = S.services;
  if (sv) {
    const sectionIds = new Set();
    for (const s of sv.sections || []) {
      requireValue(/^[a-z0-9-]+$/.test(s.id || "") && !sectionIds.has(s.id), "Wellness section: invalid or duplicate id " + s.id);
      sectionIds.add(s.id);
      requireValue(text(s.name) && text(s.blurb) && /^#\/[a-z-]+$/.test(s.route || "") && hasIcon(s.icon), "Wellness section " + s.id + ": needs name, blurb, route and a known icon");
      const hex = ["accent", "tint", "onAccent"].every(key => /^#[0-9a-f]{6}$/i.test(s[key]));
      requireValue(hex && contrast(s.accent, "#111111") >= 4.5 && contrast(s.tint, "#505050") >= 4.5, "Wellness section " + s.id + ": colours missing or text contrast below 4.5:1");
    }
    const lines = new Set((sv.helplines || []).map(h => h.name));
    requireValue((sv.helplines || []).every(h => text(h.name) && /^\d{3,5}$/.test(h.number) && text(h.note)) && lines.has("Emergency"), "Wellness: helplines need name, number and note, including Emergency");
    const knownLines = names => (names || []).every(n => lines.has(n));
    requireValue(text(sv.soon), "Wellness: soon text is required");

    const careIds = new Set();
    for (const c of sv.care || []) {
      requireValue(/^[a-z0-9-]+$/.test(c.id || "") && !careIds.has(c.id), "Care: invalid or duplicate id " + c.id);
      careIds.add(c.id);
      requireValue(text(c.name) && text(c.tagline) && text(c.about) && text(c.verify) && text(c.note) && list(c.expect) && hasIcon(c.icon) && knownLines(c.helplines), "Care " + c.id + ": missing text, icon or unknown helpline");
      for (const p of c.providers || []) requireValue(text(p.name) && text(p.registration) && text(p.council) && https(p.bookUrl), "Care " + c.id + ": every professional needs a name, registration number, council and https booking link");
    }
    const mind = (sv.care || []).find(c => c.id === "mind");
    requireValue(!mind || (mind.helplines || []).includes("Tele-MANAS"), "Care: the counselling page must show the Tele-MANAS helpline");
    requireValue(sv.lab && (sv.lab.bookUrl === "" || (https(sv.lab.bookUrl) && text(sv.lab.partner))), "Wellness: lab.bookUrl must be empty, or https with a partner name");

    const y = sv.yoga;
    requireValue(y && text(y.intro) && text(y.verify) && text(y.safety) && text(y.mode), "Yoga: intro, verify, safety and mode are required");
    for (const c of (y && y.classes) || []) requireValue(text(c.day) && text(c.slot) && text(c.name) && text(c.level) && Number.isInteger(c.minutes) && (c.joinUrl === "" || https(c.joinUrl)), "Yoga class " + c.name + ": needs day, slot, level, minutes and an empty or https joinUrl");
    for (const w of (y && y.workshops) || []) requireValue(text(w.name) && text(w.about), "Yoga workshop needs a name and description");
    for (const t of (y && y.teachers) || []) requireValue(text(t.name) && text(t.certificate), "Yoga: every teacher needs a name and certificate number");

    const d = sv.sathi;
    requireValue(d && text(d.intro) && text(d.promise) && text(d.safety) && list(d.belonging) && list(d.easy) && knownLines(d.helplines) && (d.helplines || []).includes("Elderline"), "Sathi: missing text, or the Elderline helpline is not shown");
    for (const w of (d && d.week) || []) requireValue(text(w.name) && text(w.when) && text(w.about) && hasIcon(w.icon), "Sathi week item " + w.name + ": needs name, when, about and a known icon");

    const t = sv.trainers;
    requireValue(t && text(t.intro) && text(t.verify) && text(t.safety) && list(t.specialities), "Trainers: intro, verify, safety and specialities are required");
    for (const p of (t && t.trainers) || []) requireValue(text(p.name) && text(p.certificate) && https(p.bookUrl), "Trainers: every trainer needs a name, certificate number and https booking link");

    const m = sv.membership;
    requireValue(m && text(m.intro) && text(m.note) && text(m.physical) && Array.isArray(m.plans) && m.plans.length >= 2, "Membership: intro, note, physical and at least two plans are required");
    for (const p of (m && m.plans) || []) requireValue(/^[a-z0-9-]+$/.test(p.id || "") && text(p.name) && text(p.forWhom) && list(p.features) && (p.price === null || (Number.isFinite(p.price) && p.price >= 0)), "Membership plan " + p.id + ": needs name, forWhom, features and a price (number or null)");

    const r = sv.routing;
    requireValue(r && r.steps && Array.isArray(r.rules), "Wellness routing: rules and steps are required");
    const bands = new Set(S.config.bands.map(b => b.id));
    const kinds = new Set(["test-first", "no-test", "high", "standard"]);
    for (const rule of (r && r.rules) || []) requireValue(list(rule.bands) && rule.bands.every(b => bands.has(b)) && list(rule.classes) && rule.classes.every(k => kinds.has(k)) && list(rule.steps) && rule.steps.every(id => r.steps[id]), "Wellness routing: a rule names an unknown band, class or step");
    requireValue(((r && r.seniorSteps) || []).every(id => r.steps[id]), "Wellness routing: seniorSteps names an unknown step");
    for (const [id, step] of Object.entries((r && r.steps) || {})) requireValue(text(step.title) && text(step.text) && hasIcon(step.icon) && (step.route === "" || /^#\/[a-z/-]+$/.test(step.route)), "Wellness routing step " + id + ": needs title, text, known icon and an empty or #/ route");
    // A Low result must never be pushed towards a consultation or test.
    requireValue(((r && r.rules) || []).every(rule => !rule.bands.includes("low")), "Wellness routing: Low results must not be routed to services");
    // Services may never be described as curing or guaranteeing anything.
    requireValue(!/\bcures?\b|\bguarantee[sd]?\b|\bmiracle\b/i.test(JSON.stringify(sv)), "Wellness: remove cure, guarantee or miracle wording");
  }

  const st = S.starter;
  if (st) {
    const nutrientIds = new Set((S.nutrients || []).map(n => n.id));
    const seen = new Set();
    requireValue(text(st.intro) && text(st.resultNote) && text(st.nothing) && Number.isInteger(st.show) && st.show >= 1 && st.show <= 5, "Starter: intro, resultNote, nothing and show (1–5) are required");
    requireValue(Array.isArray(st.questions) && st.questions.length >= 8 && st.questions.length <= 16, "Starter: expected 8–16 questions");
    for (const q of st.questions || []) {
      requireValue(/^[a-z0-9-]+$/.test(q.id || "") && !seen.has(q.id), "Starter: invalid or duplicate question id " + q.id);
      seen.add(q.id);
      requireValue(text(q.text) && text(q.topic) && q.topic.length <= 40 && ["ysn", "yn"].includes(q.answers), "Starter " + q.id + ": needs text, a topic of at most 40 characters and answers ysn or yn");
      if (q.age) { requireValue((S.nutrients || []).some(n => n.ageWeight), "Starter " + q.id + ": no nutrient has an ageWeight"); continue; }
      const entries = Object.entries(q.nutrients || {});
      requireValue(entries.length > 0 && entries.every(([id, w]) => nutrientIds.has(id) && Number.isInteger(w) && w >= 1 && w <= 3), "Starter " + q.id + ": every nutrient must exist and have a weight of 1–3");
    }
    requireValue(!/\byou (are|'re|’re) deficient|\byou lack/i.test(JSON.stringify(st)), "Starter: must not say the reader is deficient or lacks a nutrient");
  }

  const hi = S.i18n && S.i18n.hi;
  if (hi) {
    requireValue(text(hi.note) && hi.text && Object.entries(hi.text).every(([k, v]) => text(k) && text(v)), "Hindi: note and text pairs are required");
    // Hindi content (data/i18n-hi-*.js) must point at things that exist, and every number in a Hindi text must
    // match the English text it replaces, so a dose, limit or age can never be mistranslated.
    const numbersOf = value => (String(value).match(/\d[\d,.]*\d|\d/g) || []).map(x => x.replace(/,/g, "")).sort().join(" ");
    const isObj = v => v !== null && typeof v === "object" && !Array.isArray(v);
    const compare = (en, tr, path) => {
      if (tr === undefined) return;
      if (typeof tr === "string") {
        requireValue(typeof en === "string", "Hindi " + path + ": no English text at this place");
        if (typeof en === "string") requireValue(numbersOf(en) === numbersOf(tr), "Hindi " + path + ": numbers differ from English (" + numbersOf(en) + " vs " + numbersOf(tr) + ")");
        requireValue(!/\byou (are|'re|’re) deficient|\byou lack/i.test(tr), "Hindi " + path + ": diagnostic wording");
        return;
      }
      if (Array.isArray(en) && isObj(tr) && en.length && isObj(en[0]) && "id" in en[0]) {
        for (const id of Object.keys(tr)) {
          const item = en.find(x => x.id === id);
          requireValue(!!item, "Hindi " + path + ": unknown id " + id);
          if (item) compare(item, tr[id], path + "." + id);
        }
      } else if (Array.isArray(en) && Array.isArray(tr)) {
        if (en.every(x => typeof x === "string")) requireValue(tr.every(x => typeof x === "string" && x.trim()), "Hindi " + path + ": list must be text");
        else { requireValue(tr.length <= en.length, "Hindi " + path + ": longer than the English list"); tr.forEach((x, i) => compare(en[i], x, path + "[" + i + "]")); }
      } else if (isObj(en) && isObj(tr)) {
        for (const key of Object.keys(tr)) {
          if (key === "questions" && Array.isArray(en.questions)) {
            for (const qid of Object.keys(tr.questions)) {
              const q = en.questions.find(x => x.id === qid);
              requireValue(!!q, "Hindi " + path + ": unknown question " + qid);
              if (q) compare(q, tr.questions[qid], path + "." + qid);
            }
          } else compare(en[key], tr[key], path + "." + key);
        }
      } else requireValue(false, "Hindi " + path + ": shape does not match the English data");
    };
    compare(S, hi.data || {}, "data");
    const done = id => hi.data && hi.data.nutrients && hi.data.nutrients[id] && hi.data.learn && hi.data.learn[id];
    const missing = (S.nutrients || []).filter(n => !done(n.id)).map(n => n.id);
    if (missing.length) warnings.push("Hindi: no check-in or Learn translation yet for " + missing.join(", "));
    for (const n of S.nutrients || []) {
      const t = hi.data && hi.data.nutrients && hi.data.nutrients[n.id];
      const left = t ? n.questions.filter(q => !(t.questions || {})[q.id]).map(q => q.id) : [];
      if (left.length) warnings.push("Hindi " + n.id + ": questions not translated: " + left.join(", "));
    }
  }
}

// data/summary-rules.js and data/backend.js.
function validateAccounts(S, { warnings, requireValue, text }) {
  const r = S.summaryRules;
  requireValue(r && Number.isInteger(r.minScore) && r.minScore >= 1 && r.minScore <= maxScore, "Summary rules: minScore must be 1–10");
  requireValue(r && Number.isFinite(r.maxAgeDays) && r.maxAgeDays > 0, "Summary rules: maxAgeDays must be positive");
  requireValue(r && Array.isArray(r.testFirst) && r.testFirst.every(id => (S.nutrients || []).some(n => n.id === id)), "Summary rules: testFirst must list existing nutrient ids");
  requireValue(r && r.multivitamin && Number.isInteger(r.multivitamin.minAreas) && r.multivitamin.minAreas >= 2 &&
    ((S.shop && S.shop.categories) || []).some(c => c.id === r.multivitamin.shopCategory), "Summary rules: multivitamin needs minAreas ≥ 2 and an existing shop category");

  const b = S.backend;
  requireValue(b && typeof b.supabaseUrl === "string" && typeof b.supabaseAnonKey === "string", "Backend config: supabaseUrl and supabaseAnonKey must be strings (empty turns accounts off)");
  if (!b) return;
  requireValue(/^\d{4}-\d{2}-\d{2}$/.test(b.consentVersion || ""), "Backend config: consentVersion must be YYYY-MM-DD");
  const key = b.supabaseAnonKey || "";
  // A secret key in this public file would bypass row-level security for everyone.
  let role = "";
  try { role = JSON.parse(Buffer.from(key.split(".")[1] || "", "base64url").toString("utf8")).role || ""; } catch (_) { role = ""; }
  requireValue(role !== "service_role" && !/^sb_secret_/.test(key), "Backend config: that is a SECRET service key. Remove it now and use the anon/publishable key");
  if (!b.supabaseUrl && !key) { warnings.push("accounts are off: data/backend.js has no Supabase project yet"); return; }
  requireValue(b.supabaseUrl && key, "Backend config: fill in both supabaseUrl and supabaseAnonKey, or neither");
  try { requireValue(new URL(b.supabaseUrl).protocol === "https:", "Backend config: supabaseUrl must use https"); }
  catch (_) { requireValue(false, "Backend config: supabaseUrl is not a valid URL"); }
  if (!text(b.privacyOwner) || !text(b.privacyContact)) warnings.push("privacy page: fill in privacyOwner and privacyContact in data/backend.js before launch");
}

// Shop data lives in data/products.js. Shop category and product ids use their own namespaces.
function validateShop(S, { requireValue, text }) {
  if (!S.shop && !S.products) return;
  const categoryIds = new Set(), productIds = new Set();
  const slug = id => typeof id === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id);
  requireValue(S.shop && Array.isArray(S.shop.categories) && S.shop.categories.length > 0, "Shop categories are required");
  for (const c of (S.shop && S.shop.categories) || []) {
    requireValue(slug(c.id) && !categoryIds.has(c.id), "Shop category: invalid or duplicate id " + c.id);
    categoryIds.add(c.id);
    requireValue(text(c.name), "Shop category " + c.id + ": missing name");
    requireValue(Number.isFinite(c.order), "Shop category " + c.id + ": order required");
    const hex = ["accent", "tint", "onAccent"].every(key => /^#[0-9a-f]{6}$/i.test(c[key]));
    requireValue(hex, "Shop category " + c.id + ": invalid colours");
    if (hex) {
      requireValue(contrast(c.accent, c.onAccent) >= 4.5 && contrast(c.accent, "#111111") >= 4.5, "Shop category " + c.id + ": text contrast below 4.5:1");
      requireValue(contrast(c.tint, "#505050") >= 4.5, "Shop category " + c.id + ": muted body contrast below 4.5:1");
    }
  }
  requireValue(Array.isArray(S.products), "S.products must be a list");
  for (const p of Array.isArray(S.products) ? S.products : []) {
    const label = "Product " + (p && p.id);
    requireValue(slug(p.id) && !productIds.has(p.id), label + ": invalid or duplicate id");
    productIds.add(p.id);
    requireValue(text(p.name), label + ": missing name");
    requireValue(categoryIds.has(p.category), label + ": unknown shop category " + p.category);
    // Amazon-linked products never show a price (Amazon's Associates rules), so their price is optional.
    let amazon = false;
    try { amazon = /(^|\.)amazon\.in$|^amzn\.to$/.test(new URL(p.buyUrl).hostname); } catch (_) { amazon = false; }
    requireValue(amazon ? p.price === undefined || (Number.isFinite(p.price) && p.price > 0) : Number.isFinite(p.price) && p.price > 0, label + ": price must be a positive number");
    requireValue(p.mrp === undefined || (Number.isFinite(p.mrp) && p.mrp >= p.price), label + ": mrp must be a number at least the price");
    for (const key of ["size", "badge", "description", "buyLabel", "imageAlt"]) requireValue(p[key] === undefined || text(p[key]), label + ": " + key + " must be text");
    requireValue(p.highlights === undefined || (Array.isArray(p.highlights) && p.highlights.every(text)), label + ": highlights must be a list of text");
    requireValue(p.nutrients === undefined || (Array.isArray(p.nutrients) && p.nutrients.every(id => (S.nutrients || []).some(n => n.id === id))), label + ": nutrients must list existing nutrient ids");
    requireValue(p.added === undefined || /^\d{4}-\d{2}-\d{2}$/.test(p.added), label + ": added must be YYYY-MM-DD");
    requireValue(p.image === undefined || (typeof p.image === "string" && (/^https:\/\//.test(p.image) || (/^[\w\-./]+$/.test(p.image) && !p.image.includes("..") && !p.image.startsWith("/")))), label + ": image must be a relative path such as images/products/name.jpg or an https URL");
    if (typeof p.image === "string" && !/^https:\/\//.test(p.image) && !p.image.includes("..")) {
      requireValue(require("node:fs").existsSync(require("node:path").resolve(__dirname, "..", p.image)), label + ": image file not found: " + p.image);
    }
    try { requireValue(new URL(p.buyUrl).protocol === "https:", label + ": buyUrl must use https"); }
    catch (_) { requireValue(false, label + ": malformed buyUrl"); }
  }
}

if (require.main === module) {
  const { data, warnings: placeholders } = loadData();
  const result = validate(data);
  [...placeholders, ...result.warnings].forEach(w => console.warn("WARNING " + w));
  result.errors.forEach(error => console.error("ERROR " + error));
  if (result.errors.length) process.exitCode = 1;
  else {
    console.log(`PASS ${data.categories.length} categories, ${data.nutrients.length} nutrients, ${data.nutrients.length * data.config.questionsPerCheck} questions shown per check-in (${data.nutrients.reduce((sum,n) => sum + n.questions.length,0)} defined, including sex-specific variants).`);
    console.log("Accent/body text contrast: " + result.ratios.join(", "));
  }
}
module.exports = validate;
