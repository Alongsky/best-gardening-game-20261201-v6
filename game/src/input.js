// Sunny Patch v6 — input: mouse on the garden, clicks on the panels,
// keyboard shortcuts. Every click runs one action, then refreshes the
// panels and redraws the garden.

import { ALL_CROPS, CROPS } from './config.js';
import {
  clickBed, buySeed, sellAll, nextDay, startDay,
  shopCanUpgrade, shopSprinkler, shopScarecrow, shopBeehive, shopBrewFertiliser,
} from './actions.js';
import { bedAt, bedCenter, drawGarden, updatePanels, spawnDrops, spawnSparkle } from './render.js';

/** Wire up the canvas, the sidebar and the keyboard for a game state. */
export function bindInput(canvas, state) {
  const redraw = () => {
    drawGarden(canvas, state);
    updatePanels(state);
  };

  canvas.addEventListener('mousemove', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const idx = bedAt(ev.clientX - rect.left, ev.clientY - rect.top);
    if (idx !== state.selectedBed) {
      state.selectedBed = idx;
      drawGarden(canvas, state);
    }
  });

  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const idx = bedAt(ev.clientX - rect.left, ev.clientY - rect.top);
    if (idx < 0) return;
    const before = state.beds[idx].moisture;
    const wasRipe = state.beds[idx].growth >= 100 && state.beds[idx].crop;
    const msg = clickBed(state, idx);
    if (msg) flashMessage(msg);
    const c = bedCenter(idx);
    if (state.beds[idx].moisture > before) spawnDrops(c.x, c.y - 40);
    if (wasRipe && !state.beds[idx].crop) spawnSparkle(c.x, c.y);
    redraw();
  });

  document.getElementById('next-day').addEventListener('click', () => {
    nextDay(state);
    redraw();
  });

  // Sidebar clicks: event delegation on the whole side panel.
  document.getElementById('side').addEventListener('click', (ev) => {
    const t = ev.target;
    const seedEl = t.closest('[data-seed]');
    if (seedEl) {
      const id = seedEl.getAttribute('data-seed');
      if (t.closest('[data-buy-seed]')) {
        const msg = buySeed(state, id);
        if (msg) flashMessage(msg);
      } else {
        state.hand = { kind: 'seed', crop: id };
      }
      redraw();
      return;
    }
    if (t.id === 'sell-all') {
      const total = sellAll(state);
      if (total > 0) flashMessage(`Sold everything for ${total} coins!`);
      redraw();
      return;
    }
    const shopBtn = t.closest('[data-shop]');
    if (shopBtn) {
      const which = shopBtn.getAttribute('data-shop');
      const fn = { can: shopCanUpgrade, sprinkler: shopSprinkler, scarecrow: shopScarecrow, beehive: shopBeehive, brew: shopBrewFertiliser }[which];
      const msg = fn(state);
      if (msg) flashMessage(msg);
      redraw();
      return;
    }
    const handBtn = t.closest('[data-hand]');
    if (handBtn) {
      state.hand = { kind: handBtn.getAttribute('data-hand') };
      redraw();
    }
  });

  // The can button in the header selects the can.
  document.getElementById('hud-hand').addEventListener('click', () => {
    state.hand = { kind: 'can' };
    redraw();
  });

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'n' || ev.key === 'N') {
      nextDay(state);
      redraw();
    } else if (ev.key === 'c' || ev.key === 'C') {
      state.hand = { kind: 'can' };
      redraw();
    } else if (ev.key >= '1' && ev.key <= '8') {
      const id = Object.keys(CROPS)[Number(ev.key) - 1];
      if (id) {
        state.hand = { kind: 'seed', crop: id };
        redraw();
      }
    }
  });

  redraw();
}

/** Show a short message in the log area (as a transient toast line). */
function flashMessage(msg) {
  const log = document.getElementById('log');
  if (!log) return;
  const div = document.createElement('div');
  div.className = 'flash';
  div.textContent = msg;
  log.prepend(div);
  setTimeout(() => div.remove(), 2600);
}
