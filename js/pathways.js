(function (root) {
  "use strict";
  // Pure helpers for "Where should I start?" and the next steps on a result. No storage, network or randomness.

  // starter: S.starter. nutrients: S.nutrients. answers: { questionId: 0 | 0.5 | 1 }.
  // Returns up to starter.show suggestions, highest total first, each with the topics that put it there.
  // Ties keep the order of the nutrients list, so results are stable.
  function suggest(starter, nutrients, answers) {
    var totals = {};
    var reasons = {};
    (starter.questions || []).forEach(function (q) {
      var value = Number(answers && answers[q.id]);
      if (!(value > 0)) return;
      var map = q.nutrients || {};
      if (q.age) {
        map = {};
        (nutrients || []).forEach(function (n) { if (n.ageWeight) map[n.id] = n.ageWeight; });
      }
      Object.keys(map).forEach(function (id) {
        totals[id] = (totals[id] || 0) + map[id] * value;
        (reasons[id] = reasons[id] || []).push({ topic: q.topic, points: map[id] * value });
      });
    });
    return (nutrients || []).filter(function (n) { return totals[n.id] > 0; }).map(function (n, index) {
      var why = reasons[n.id].slice().sort(function (a, b) { return b.points - a.points; }).map(function (r) { return r.topic; });
      return { nutrientId: n.id, total: totals[n.id], reasons: why, order: index };
    }).sort(function (a, b) { return b.total - a.total || a.order - b.order; }).slice(0, starter.show || 3)
      .map(function (s) { return { nutrientId: s.nutrientId, total: s.total, reasons: s.reasons }; });
  }

  // Which routing class a nutrient belongs to.
  function nutrientClass(nutrient, testFirst) {
    if ((testFirst || []).indexOf(nutrient.id) !== -1) return "test-first";
    if (nutrient.testContext) return "no-test";
    return nutrient.cautionLevel === "high" ? "high" : "standard";
  }

  // routing: S.services.routing. Returns the step ids for this result: the first matching rule's steps,
  // then the senior steps when the person is 60 or over. No duplicates; unknown step ids are dropped.
  function route(routing, nutrient, band, testFirst, senior) {
    var kind = nutrientClass(nutrient, testFirst);
    var rule = (routing.rules || []).find(function (r) { return r.bands.indexOf(band) !== -1 && r.classes.indexOf(kind) !== -1; });
    var steps = [].concat(rule ? rule.steps : [], senior ? routing.seniorSteps || [] : []);
    return steps.filter(function (id, i) { return routing.steps[id] && steps.indexOf(id) === i; });
  }

  var api = { suggest: suggest, nutrientClass: nutrientClass, route: route };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else { root.SUPL = root.SUPL || {}; root.SUPL.pathways = api; }
}(typeof window !== "undefined" ? window : globalThis));
