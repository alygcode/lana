export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function getHandTarget(x, y, width, height, handWidth) {
  return {
    x: clamp(x, width * 0.06, width * 0.94) - handWidth * 0.51,
    y: clamp(y, height * 0.18, height * 0.92) - (handWidth * 880 / 560) * 0.53,
  };
}

export function shouldStartDrag({ button, isPrimary, target }) {
  return button === 0 && isPrimary && !target.closest('a, button, input, textarea, select, [contenteditable]');
}

export function getDragScroll(startScroll, startY, currentY) {
  return Math.max(0, startScroll + startY - currentY);
}
