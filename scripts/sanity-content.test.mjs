import { test } from "node:test";
import assert from "node:assert/strict";
import { documentsToEditorial, editorialToDocuments, editableDocuments } from "./sanity-content.mjs";
import { validateImage } from "./validate-content.mjs";

const seed = Object.entries(editableDocuments).map(([type, cfg]) => ({
  _id: type, _type: type,
  ...Object.fromEntries(cfg.keys.map((key) => [key, []])),
}));

test("all four published Sanity singleton documents must exist", () => {
  assert.equal(seed.length, 4);
  assert.throws(() => documentsToEditorial(seed.slice(1)), /Missing required published Sanity document/);
  assert.throws(() => documentsToEditorial([...seed, seed[0]]), /duplicate Sanity document/);
});

test("retired Step Study entry never reappears in public schedule", () => {
  const docs = structuredClone(seed);
  const gatherings = docs.find((doc) => doc._id === "gatheringsPage");
  gatherings.gatherings.push({ id: "step-study", title: "Retired closed meeting" });
  gatherings.gatherings.push({ id: "new-public-event", title: "Approved public event" });
  assert.deepEqual(documentsToEditorial(docs)["gatherings.json"].gatherings.map((v) => v.id), ["new-public-event"]);
});

test("editor keys remain stable with Sanity-generated non-slug keys", () => {
  const docs = structuredClone(seed);
  docs[0].announcements.push({ id: "Welcome_X.y", title: "Welcome", body: "See you Sunday" });
  const first = documentsToEditorial(docs)["announcements.json"].announcements[0];
  const second = documentsToEditorial(docs)["announcements.json"].announcements[0];
  assert.match(first.id, /^entry-[a-f0-9]{16}$/);
  assert.equal(first.id, second.id);
  assert.equal(first.title, "Welcome");
});

test("existing approved website entries round-trip into Sanity keys", () => {
  const files = Object.fromEntries(Object.values(editableDocuments).map((cfg) => [
    cfg.file, Object.fromEntries(cfg.keys.map((key) => [key, []])),
  ]));
  files["ministries.json"].ministries.push({ id: "sprouts", name: "Sprouts", category: "Children", description: "Children's ministry", symbol: "01" });
  const docs = editorialToDocuments(files);
  assert.equal(docs.find((doc) => doc._id === "ministriesPage").ministries[0]._key, "sprouts");
});

test("Sanity images require accessible descriptions and capped sizes", () => {
  const image = { src: "https://cdn.sanity.io/images/abc123/production/photo-123.jpg", alt: "Community garden", width: 800, height: 600, bytes: 320_000 };
  assert.doesNotThrow(() => validateImage(image, "image"));
  assert.throws(() => validateImage({ ...image, bytes: 4_000_000 }, "image"), /3 MB/);
  assert.throws(() => validateImage({ ...image, alt: "" }, "image"), /alt/);
});

test("untouched published list fields are empty instead of blocking a deploy", () => {
  const docs = structuredClone(seed);
  const announcements = docs.find((doc) => doc._id === "announcementsPage");
  delete announcements.announcements;
  const part = docs.find((doc) => doc._id === "participationPage");
  part.bibleStudies = null;
  const result = documentsToEditorial(docs);
  assert.deepEqual(result["announcements.json"].announcements, []);
  assert.deepEqual(result["participation.json"].bibleStudies, []);
  announcements.announcements = "not an array";
  assert.throws(() => documentsToEditorial(docs), /must be an array/);
});
