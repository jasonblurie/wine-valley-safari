const test = require("node:test");
const assert = require("node:assert");
const fs = require("node:fs");
const path = require("node:path");
const model = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "model.json"), "utf8"));
const engine = require("../engine-v2.js");

// A full set of answers: the first option of every opener and branch, adjusted to an adult celebration group.
const answers = Object.fromEntries(model.openers.map((q) => [q.id, q.options[0]]));
Object.assign(answers, { stay: "Help me find a guesthouse", party: "Celebration or work group", wine: "Wine enthusiasts (18+)" });
for (const q of model.branches) answers[q.id] = q.options[0];

test("branches appear for adult wine-lovers who need a place to stay", () => {
  const ids = engine.activeQuestions(model, answers).map((q) => q.id);
  assert.ok(ids.includes("group"));
  assert.ok(ids.includes("taste"));
});

test("changing earlier answers removes branch answers that no longer apply", () => {
  const changed = { ...answers, stay: "Already arranged", party: "Family with under-18s", wine: "I am under 18" };
  const clean = engine.cleanAnswers(model, changed);
  for (const k of ["room", "taste", "group"]) assert.ok(!(k in clean), k);
});

test("under-18 or alcohol-free answers never get a wine tasting recommended", () => {
  const clean = engine.cleanAnswers(model, { ...answers, stay: "Already arranged", party: "Family with under-18s", wine: "I am under 18" });
  const r = engine.recommend(clean);
  assert.ok(r.alcoholFree);
  assert.ok(!r.primary.includes("Deluxe"));
  assert.ok(engine.recommend({ ...answers, wine: "We prefer alcohol-free" }).alcoholFree);
});

test("itineraries cover 1 to 7 days and reject anything else", () => {
  for (let d = 1; d <= 7; d++) assert.equal(engine.itinerary(answers, d).days.length, d);
  for (const d of [0, 8, 1.5, NaN]) assert.throws(() => engine.itinerary(answers, d));
});

test("tour selection follows interest, budget and pace", () => {
  const friends = { ...answers, party: "Friends (all 18+)", pace: "Balanced — one main experience daily" };
  assert.ok(engine.recommend({ ...friends, interest: "Food and pairings", budget: "Comfortable" }).primary.includes("Deluxe"));
  assert.ok(engine.recommend({ ...friends, interest: "Discovering wine", budget: "Value-conscious" }).primary.includes("Classic"));
  assert.ok(engine.recommend({ ...answers, pace: "Make it special — private or tailored" }).primary.includes("VIP Voyage"));
});
