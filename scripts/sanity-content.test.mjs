import { test } from "node:test";
import assert from "node:assert/strict";
import { documentsToEditorial, editorialToDocuments, editableDocuments } from "./sanity-content.mjs";
import { validateImage } from "./validate-content.mjs";

const seed = Object.entries(editableDocuments).map(([type, cfg]) => ({
  _id: type, _type: type,
  ...Object.fromEntries(cfg.keys.map((key) => [key, []])),
}));

test("only Announcements and Schedule are required in Sanity", () => {
  assert.equal(seed.length, 2);
  assert.throws(() => documentsToEditorial(seed.slice(1)), /Missing required published Sanity document/);
  assert.throws(() => documentsToEditorial([...seed, seed[0]]), /duplicate Sanity document/);
});

test("an empty published announcements list does not block a build", () => {
  const docs = structuredClone(seed);
  delete docs.find((d) => d._id === "announcementsPage").announcements;
  const result = documentsToEditorial(docs);
  assert.deepEqual(result["announcements.json"].announcements, []);
});

test("closed Step Study entry cannot reappear on the schedule", () => {
  const docs = structuredClone(seed);
  const gatherings = docs.find((doc) => doc._id === "gatheringsPage");
  gatherings.gatherings.push({ id: "step-study", title: "Retired closed meeting" });
  gatherings.gatherings.push({ id: "new-public-event", title: "Approved public event" });
  assert.deepEqual(documentsToEditorial(docs)["gatherings.json"].gatherings.map((event) => event.id), ["new-public-event"]);
});

test("stable keys and round-trip IDs persist for published events", () => {
  const docs = structuredClone(seed);
  docs[0].announcements.push({ id: "Welcome_X.y", title: "Welcome", body: "See you Sunday" });
  const result = documentsToEditorial(docs)["announcements.json"].announcements[0];
  assert.match(result.id, /^entry-[a-f0-9]{16}$/);
  const files = { "announcements.json": { announcements: [] }, "gatherings.json": { gatherings: [
    { id: "sunday", title: "Sunday Service", day: "Every Sunday", time: "10:00 AM", category: "Service", recurrence: "weekly", description: "Sunday worship" }
  ] }};
  const back = editorialToDocuments(files);
  assert.equal(back.find((d) => d._id === "gatheringsPage").gatherings[0]._key, "sunday");
});

test("Sanity image metadata remains validated", () => {
  const image = { src: "https://cdn.sanity.io/images/abc123/production/photo-123.jpg", alt: "Community garden", width: 800, height: 600, bytes: 320000 };
  assert.doesNotThrow(() => validateImage(image, "image"));
  assert.throws(() => validateImage({ ...image, bytes: 4000000 }, "image"), /3 MB/);
});
