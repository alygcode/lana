import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getHandTarget, shouldStartDrag, getDragScroll } from '../interaction.js';

test('hand stays within reachable bounds even when pointer leaves the stage', () => {
  const first = getHandTarget(-200, -100, 1000, 800, 500);
  const last = getHandTarget(1200, 1100, 1000, 800, 500);
  assert.equal(first.x, 60 - 255);
  assert.equal(last.x, 940 - 255);
  assert.ok(first.y < last.y);
  assert.equal(last.y, 736 - (500 * 880 / 560) * 0.53);
});

test('desktop drag scrolls with the hand without going above the document', () => {
  assert.equal(getDragScroll(100, 400, 250), 250);
  assert.equal(getDragScroll(100, 400, 700), 0);
});

test('only primary presses on non-interactive content start a drag', () => {
  const content = { closest: () => null };
  const link = { closest: () => ({ tagName: 'A' }) };
  assert.equal(shouldStartDrag({ button: 0, isPrimary: true, target: content }), true);
  assert.equal(shouldStartDrag({ button: 0, isPrimary: true, target: link }), false);
  assert.equal(shouldStartDrag({ button: 2, isPrimary: true, target: content }), false);
  assert.equal(shouldStartDrag({ button: 0, isPrimary: false, target: content }), false);
});
