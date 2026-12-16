import { getHandTarget, shouldStartDrag, getDragScroll } from './interaction.js';

const hero = document.querySelector('.hero');
const stage = document.querySelector('#glass-stage');
const hand = document.querySelector('#hand-position');
const ring = document.querySelector('#touch-ring');
const motionButton = document.querySelector('#motion-toggle');
const motionLabel = motionButton.querySelector('.motion-label');
const motionIcon = motionButton.querySelector('.motion-icon');
const hint = document.querySelector('#interaction-hint');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const coarsePointer = window.matchMedia('(pointer: coarse)');

document.querySelector('#year').textContent = String(new Date().getFullYear());

let paused = reducedMotion.matches;
let visible = true;
let frame = 0;
let lastTime = 0;
let contact = 0;
let pressed = false;
let pointerId = null;
let startY = 0;
let startScroll = 0;
let pointerX = 0;
let pointerY = 0;
let moved = false;
let stageWidth = 0;
let stageHeight = 0;
let handWidth = 0;
let current = { x: 0, y: 0 };
let target = { x: 0, y: 0 };

function updateMotionButton() {
  motionButton.setAttribute('aria-pressed', String(paused));
  motionButton.setAttribute('aria-label', paused ? 'Resume hand animation' : 'Pause hand animation');
  motionLabel.textContent = paused ? 'RESUME MOTION' : 'PAUSE MOTION';
  motionIcon.textContent = paused ? '▷' : 'Ⅱ';
}

function updateHint() {
  hint.replaceChildren();
  hint.append(document.createTextNode('There’s something on the other side.'), document.createElement('br'));
  const strong = document.createElement('strong');
  strong.textContent = coarsePointer.matches ? 'Touch and hold to get closer.' : 'Move to explore. Hold to get closer.';
  hint.append(strong);
}

function paint(time = 0) {
  const idle = !moved && !paused;
  const offsetX = idle ? Math.sin(time / 3000) * 11 : 0;
  const offsetY = idle ? Math.cos(time / 3500) * 9 : 0;
  const tilt = moved ? ((pointerX / stageWidth) - 0.5) * 9 : -2;
  hand.style.transform = `translate3d(${current.x + offsetX}px, ${current.y + offsetY}px, 0) rotate(${tilt}deg)`;
  hand.style.setProperty('--contact', contact.toFixed(3));
  ring.style.transform = `translate(${pointerX}px, ${pointerY}px) translate(-50%, -50%)`;
}

function animate(time) {
  frame = 0;
  if (paused || !visible || document.hidden) return;
  const elapsed = lastTime ? Math.min(time - lastTime, 50) : 16;
  lastTime = time;
  const follow = 1 - Math.exp(-elapsed / (pressed ? 65 : 145));
  current.x += (target.x - current.x) * follow;
  current.y += (target.y - current.y) * follow;
  contact += ((pressed ? 1 : 0) - contact) * (1 - Math.exp(-elapsed / 125));
  paint(time);
  frame = requestAnimationFrame(animate);
}

function startAnimation() {
  if (!frame && !paused && visible && !document.hidden) {
    lastTime = 0;
    frame = requestAnimationFrame(animate);
  }
}

function endPress(event) {
  if (event?.pointerId !== undefined && event.pointerId !== pointerId) return;
  pressed = false;
  hero.classList.remove('is-pressing');
  if (pointerId !== null && hero.hasPointerCapture(pointerId)) hero.releasePointerCapture(pointerId);
  pointerId = null;
}

function measure() {
  stageWidth = stage.clientWidth;
  stageHeight = stage.clientHeight;
  handWidth = hand.clientWidth;
  pointerX = stageWidth * (coarsePointer.matches ? 0.72 : 0.74);
  pointerY = stageHeight * (coarsePointer.matches ? 0.49 : 0.55);
  target = getHandTarget(pointerX, pointerY, stageWidth, stageHeight, handWidth);
  current = { ...target };
  moved = false;
  paint();
}

function moveHand(event) {
  const bounds = stage.getBoundingClientRect();
  pointerX = event.clientX - bounds.left;
  pointerY = event.clientY - bounds.top;
  if (paused) return;
  moved = true;
  target = getHandTarget(pointerX, pointerY, stageWidth, stageHeight, handWidth);
  hero.classList.add('is-hovering');
}

hero.addEventListener('pointermove', (event) => {
  if (event.isPrimary === false) return;
  if (event.pointerType === 'touch' && !pressed) return;
  moveHand(event);
  if (pressed && pointerId === event.pointerId && event.pointerType !== 'touch') {
    window.scrollTo({ top: getDragScroll(startScroll, startY, event.clientY), behavior: 'instant' });
  }
});

hero.addEventListener('pointerdown', (event) => {
  if (paused || !shouldStartDrag(event)) return;
  pressed = true;
  pointerId = event.pointerId;
  startY = event.clientY;
  startScroll = window.scrollY;
  moveHand(event);
  hero.classList.add('is-pressing');
  if (event.pointerType !== 'touch') {
    event.preventDefault();
    hero.setPointerCapture(event.pointerId);
  }
});

hero.addEventListener('pointerleave', () => {
  hero.classList.remove('is-hovering');
  if (!pressed) {
    moved = false;
    target = getHandTarget(stageWidth * 0.74, stageHeight * 0.55, stageWidth, stageHeight, handWidth);
  }
});

for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
  hero.addEventListener(event, endPress);
}
window.addEventListener('blur', endPress);

function setPaused(value) {
  paused = value;
  endPress();
  if (paused) {
    cancelAnimationFrame(frame);
    frame = 0;
    contact = 0;
    hero.classList.remove('is-hovering');
    paint();
  } else {
    startAnimation();
  }
  updateMotionButton();
}

motionButton.addEventListener('click', () => setPaused(!paused));
reducedMotion.addEventListener('change', (event) => setPaused(event.matches));
coarsePointer.addEventListener('change', updateHint);
window.addEventListener('resize', measure);
document.addEventListener('visibilitychange', () => {
  endPress();
  if (document.hidden) {
    cancelAnimationFrame(frame);
    frame = 0;
  } else {
    startAnimation();
  }
});

new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  if (visible) startAnimation();
  else {
    endPress();
    cancelAnimationFrame(frame);
    frame = 0;
  }
}).observe(hero);

measure();
updateMotionButton();
updateHint();
startAnimation();
