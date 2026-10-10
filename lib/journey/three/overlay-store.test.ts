import assert from "node:assert/strict";
import { test } from "node:test";
import { createOverlayStore } from "./overlay-store";

test("overlay cleanup is idempotent and cannot remove a replayed mount", () => {
  const store = createOverlayStore<object>();
  const oldEntry = {};
  const newEntry = {};
  const cleanup = store.mount("marker", oldEntry);
  const cleanupReplay = store.mount("marker", newEntry);
  cleanup();
  assert.equal(store.getSnapshot().get("marker"), newEntry);
  cleanupReplay();
  cleanupReplay();
  assert.equal(store.getSnapshot().size, 0);
});

test("loading overlay removal preserves marker portals and stable snapshots", () => {
  const store = createOverlayStore<object>();
  let notifications = 0;
  const unsubscribe = store.subscribe(() => { notifications++; });
  const marker = {};
  const closeMarker = store.mount("marker", marker);
  const closeLoading = store.mount("loading", {});
  const previous = store.getSnapshot();
  assert.equal(previous, store.getSnapshot());
  closeLoading();
  assert.equal(previous.size, 2);
  assert.equal(store.getSnapshot().size, 1);
  assert.equal(store.getSnapshot().get("marker"), marker);
  closeMarker();
  assert.equal(store.getSnapshot().size, 0);
  assert.equal(notifications, 4);
  unsubscribe();
  store.mount("reopen", {});
  assert.equal(notifications, 4);
});
