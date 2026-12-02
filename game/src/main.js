// Sunny Patch v6 — boot: build the state, wire input, keep the garden
// drawing. ?scene=cover|plant|harvest|autumn opens a fixed screenshot
// state; no query opens a fresh day-1 game.

import { newGame } from './state.js';
import { startDay } from './actions.js';
import { sceneFor } from './scenes.js';
import { drawGarden, updatePanels } from './render.js';
import { bindInput } from './input.js';

const params = new URLSearchParams(window.location.search);
const sceneName = params.get('scene');

const state = sceneName ? sceneFor(sceneName) : newGame();
if (!sceneName) startDay(state);

const canvas = document.getElementById('garden');
bindInput(canvas, state);

// Redraw the canvas every frame (rain, particles, hover); the DOM
// panels refresh on state changes inside bindInput.
function frame() {
  drawGarden(canvas, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Exposed for debugging and screenshot checks.
window.__sunnyPatch = { state };
