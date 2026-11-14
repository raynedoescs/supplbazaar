"use strict";
const assert = require("node:assert/strict");
const { suggest, nutrientClass, route } = require("../js/pathways.js");
const { data } = require("./load-data.js")();
const starter = data.starter, routing = data.services.routing, testFirst = data.summaryRules.testFirst;
// Copy into this realm so results compare cleanly with plain arrays.
const nutrients = Array.from(data.nutrients);
const byId = id => nutrients.find(n => n.id === id);
const none = () => Object.fromEntries(starter.questions.map(q => [q.id, 0]));
let passed = 0;
function test(name, run) { run(); passed++; console.log("PASS " + name); }

test("no risk factors gives no suggestions", () => {
  assert.deepEqual(suggest(starter, nutrients, none()), []);
  assert.deepEqual(suggest(starter, nutrients, {}), []);
});
test("a plant-based diet suggests B12 and zinc first, then the next strongest", () => {
  const picks = suggest(starter, nutrients, { ...none(), plant: 1 });
  assert.equal(picks.length, starter.show);
  assert.deepEqual(picks.slice(0, 2).map(p => p.nutrientId), ["vitamin-b12", "zinc"]);
  assert.deepEqual(picks[0].reasons, ["Plant-based diet"]);
});
test("'Sometimes' counts half and totals add across questions", () => {
  const half = suggest(starter, nutrients, { ...none(), smoke: 0.5 });
  assert.deepEqual(half.map(p => [p.nutrientId, p.total]), [["vitamin-c", 1.5]]);
  const both = suggest(starter, nutrients, { ...none(), smoke: 1, produce: 1 });
  assert.equal(both[0].nutrientId, "vitamin-c");
  assert.equal(both[0].total, 6);
  assert.deepEqual(both[0].reasons, ["Few fruit and vegetables", "Smoking"]);
});
test("the age question uses each nutrient's own age weight", () => {
  const picks = suggest({ ...starter, show: 99 }, nutrients, { ...none(), age: 1 });
  assert.deepEqual(picks.map(p => p.nutrientId).sort(), nutrients.filter(n => n.ageWeight).map(n => n.id).sort());
  for (const p of picks) assert.equal(p.total, byId(p.nutrientId).ageWeight);
});
test("heavy periods alone suggests only iron", () => {
  assert.deepEqual(suggest(starter, nutrients, { ...none(), periods: 1 }).map(p => p.nutrientId), ["iron"]);
});
test("every starter weight matches a question of at least that weight in the nutrient's own check-in", () => {
  for (const q of starter.questions.filter(q => !q.age)) for (const [id, w] of Object.entries(q.nutrients)) {
    const strongest = Math.max(...byId(id).questions.map(x => x.weight));
    assert.ok(w <= strongest, q.id + " to " + id + ": weight " + w + " exceeds any question in that check-in");
  }
});
test("suggestions never mutate their inputs", () => {
  const answers = { ...none(), gut: 1 }, copy = JSON.stringify(answers), before = JSON.stringify(starter);
  suggest(starter, nutrients, answers);
  assert.equal(JSON.stringify(answers), copy);
  assert.equal(JSON.stringify(starter), before);
});

test("nutrient classes follow the data", () => {
  assert.equal(nutrientClass(byId("iron"), testFirst), "test-first");
  assert.equal(nutrientClass(byId("fibre"), testFirst), "no-test");
  assert.equal(nutrientClass(byId("vitamin-d"), testFirst), "high");
  assert.equal(nutrientClass(byId("vitamin-b12"), testFirst), "standard");
});
test("Low results are never routed to a test or consultation", () => {
  for (const n of data.nutrients) assert.deepEqual(route(routing, n, "low", testFirst, false), [], n.id);
});
test("test-first nutrients get a blood test, then a doctor, from Moderate", () => {
  for (const id of testFirst) for (const band of ["moderate", "high"]) assert.deepEqual(route(routing, byId(id), band, testFirst, false), ["lab", "doctor"], id);
});
test("other nutrients follow their caution level", () => {
  assert.deepEqual(route(routing, byId("vitamin-b12"), "moderate", testFirst, false), []);
  assert.deepEqual(route(routing, byId("vitamin-b12"), "high", testFirst, false), ["doctor"]);
  assert.deepEqual(route(routing, byId("vitamin-d"), "moderate", testFirst, false), ["doctor"]);
  assert.deepEqual(route(routing, byId("fibre"), "moderate", testFirst, false), ["doctor"]);
});
test("people aged 60 or over also see Sathi, without duplicates", () => {
  assert.deepEqual(route(routing, byId("vitamin-b12"), "low", testFirst, true), ["sathi"]);
  assert.deepEqual(route(routing, byId("iron"), "high", testFirst, true), ["lab", "doctor", "sathi"]);
});
test("every nutrient and band returns only known steps", () => {
  for (const n of data.nutrients) for (const b of data.config.bands) for (const senior of [false, true]) {
    for (const id of route(routing, n, b.id, testFirst, senior)) assert.ok(routing.steps[id], n.id + " " + b.id + ": " + id);
  }
});
console.log("\n" + passed + " pathway tests passed.");
