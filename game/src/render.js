// Sunny Patch v6 — render: the garden canvas and the side panels.
// Canvas draws the beds, plants, pests, rain and the watering can in
// hand; the DOM sidebar holds the calendar, seeds, basket, market,
// shop, quests and log. Nothing here changes game state.

import {
  ALL_CROPS, CROPS, CAN_TIERS, STAGE_NAMES, LEVEL_XP, inFavSeason, seasonOf,
} from './config.js';
import { stageOf, isRipe, basketCount } from './state.js';
import { WEATHER, weatherForDay } from './weather.js';
import { forecastHint } from './forecast.js';
import { marketRows, honeyPrice } from './market.js';
import { isFestivalDay } from './festival.js';

// Garden layout (canvas is 836 x 600).
export const BED_X0 = 14;
export const BED_Y0 = 72;
export const BED_CELL_W = 203;
export const BED_CELL_H = 170;
export const BED_W = 188;
export const BED_H = 130;

/** Bed index at canvas point (x, y), or -1. */
export function bedAt(x, y) {
  const col = Math.floor((x - BED_X0) / BED_CELL_W);
  const row = Math.floor((y - BED_Y0) / BED_CELL_H);
  if (col < 0 || col > 3 || row < 0 || row > 2) return -1;
  const bx = BED_X0 + col * BED_CELL_W;
  const by = BED_Y0 + row * BED_CELL_H;
  if (x < bx || x > bx + BED_W || y < by || y > by + BED_H + 26) return -1;
  return row * 4 + col;
}

/** Centre of a bed on the canvas (for particles / the can). */
export function bedCenter(index) {
  const col = index % 4;
  const row = Math.floor(index / 4);
  return { x: BED_X0 + col * BED_CELL_W + BED_W / 2, y: BED_Y0 + row * BED_CELL_H + BED_H / 2 };
}

// ------------------------------------------------------------- particles

const particles = [];

/** Spawn falling water drops over a bed. */
export function spawnDrops(x, y) {
  for (let i = 0; i < 8; i++) {
    particles.push({ kind: 'drop', x: x - 20 + i * 6, y, vy: 90 + i * 8, born: performance.now(), life: 500 });
  }
}

/** Spawn a sparkle over a bed. */
export function spawnSparkle(x, y) {
  for (let i = 0; i < 6; i++) {
    particles.push({ kind: 'star', x: x - 15 + i * 6, y: y - 10 + (i % 2) * 12, born: performance.now(), life: 700 });
  }
}

function drawParticles(ctx, now) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    const age = now - p.born;
    if (age > p.life) {
      particles.splice(i, 1);
      continue;
    }
    const alpha = 1 - age / p.life;
    if (p.kind === 'drop') {
      ctx.fillStyle = `rgba(80,160,255,${alpha})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + (age / p.life) * 46, 3, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = `rgba(255,215,0,${alpha})`;
      ctx.font = '14px system-ui';
      ctx.fillText('✦', p.x, p.y);
    }
  }
}

// ------------------------------------------------------------- canvas

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Draw one plant at (cx, baseY) with a size scale, by crop shape + stage. */
function drawPlant(ctx, cx, baseY, s, crop, stage) {
  ctx.save();
  ctx.strokeStyle = crop.color;
  ctx.fillStyle = crop.color;
  ctx.lineWidth = 2.5 * s;
  ctx.lineCap = 'round';
  if (stage === 0) {
    // Seeds: three pale dots in the soil.
    ctx.fillStyle = '#ffe9a8';
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(cx + dx * s, baseY - 4 * s, 4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  if (stage === 1) {
    // Sprout: a short stem and two leaves.
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - 16 * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx - 7 * s, baseY - 14 * s, 7 * s, 4 * s, -0.5, 0, Math.PI * 2);
    ctx.ellipse(cx + 7 * s, baseY - 14 * s, 7 * s, 4 * s, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  const h = stage === 2 ? 30 : stage === 3 ? 42 : 52;
  if (crop.shape === 'tall') {
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.lineTo(cx, baseY - h * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx - 10 * s, baseY - 20 * s, 11 * s, 5 * s, -0.6, 0, Math.PI * 2);
    ctx.ellipse(cx + 10 * s, baseY - 30 * s, 11 * s, 5 * s, 0.6, 0, Math.PI * 2);
    ctx.fill();
    if (stage >= 3) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.arc(cx, baseY - h * s, (stage === 4 ? 13 : 9) * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#7a4a00';
      ctx.beginPath();
      ctx.arc(cx, baseY - h * s, 4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.shape === 'vine') {
    ctx.beginPath();
    ctx.moveTo(cx, baseY);
    ctx.quadraticCurveTo(cx - 12 * s, baseY - h * 0.6 * s, cx, baseY - h * s);
    ctx.stroke();
    for (const [dx, dy] of [[-12, -18], [10, -28], [-8, -38]]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, baseY + dy * s, 9 * s, 5 * s, dx > 0 ? 0.5 : -0.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage >= 3) {
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy, r] of [[-10, -22, 6], [12, -34, 7], [0, -44, 6]]) {
        ctx.beginPath();
        ctx.arc(cx + dx * s, baseY + dy * s, r * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (crop.shape === 'tops') {
    // Leafy tops with the root peeking at the soil line.
    for (const dx of [-12, 0, 12]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * s, baseY);
      ctx.lineTo(cx + dx * s - 4 * s, baseY - h * 0.7 * s);
      ctx.moveTo(cx + dx * s, baseY);
      ctx.lineTo(cx + dx * s + 4 * s, baseY - h * 0.7 * s);
      ctx.stroke();
    }
    if (stage >= 3) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath();
      ctx.moveTo(cx - 7 * s, baseY - 2 * s);
      ctx.lineTo(cx + 7 * s, baseY - 2 * s);
      ctx.lineTo(cx, baseY + 12 * s);
      ctx.closePath();
      ctx.fill();
    }
  } else if (crop.shape === 'round') {
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.ellipse(cx + dx * s, baseY - 8 * s, 12 * s, 9 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage >= 3) {
      ctx.fillStyle = crop.fruit;
      for (const [dx, r] of [[-16, 13], [0, 16], [16, 13]]) {
        ctx.beginPath();
        ctx.arc(cx + dx * s, baseY - 10 * s, r * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (crop.shape === 'leafy') {
    for (const r of [16, 12, 8]) {
      ctx.fillStyle = r === 16 ? crop.color : crop.fruit;
      ctx.beginPath();
      ctx.arc(cx, baseY - 10 * s, r * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Bush: a mound of leaves with fruit dots.
    ctx.beginPath();
    ctx.ellipse(cx, baseY - 12 * s, 26 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    if (stage >= 3) {
      ctx.fillStyle = crop.fruit;
      for (const [dx, dy] of [[-14, -14], [2, -22], [14, -12], [-4, -8]]) {
        ctx.beginPath();
        ctx.arc(cx + dx * s, baseY + dy * s, (stage === 4 ? 5 : 3.5) * s, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

/** Draw the watering can in hand over a bed. */
function drawCan(ctx, x, y, tier) {
  const c = CAN_TIERS[tier];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.15);
  // Spout with drops.
  ctx.strokeStyle = c.color;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-18, -6);
  ctx.lineTo(-44, 8);
  ctx.stroke();
  ctx.fillStyle = '#5aa9e6';
  for (const [dx, dy] of [[-48, 16], [-42, 24], [-52, 28]]) {
    ctx.beginPath();
    ctx.ellipse(dx, dy, 2.5, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Body + handle.
  ctx.fillStyle = c.color;
  roundRect(ctx, -20, -22, 42, 34, 8);
  ctx.fill();
  ctx.strokeStyle = '#8a6d1f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(26, -5, 12, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  roundRect(ctx, -16, -18, 34, 8, 4);
  ctx.fill();
  ctx.restore();
}

/** Draw one bed: soil, plant, badges, moisture, label. */
function drawBed(ctx, state, index) {
  const bed = state.beds[index];
  const col = index % 4;
  const row = Math.floor(index / 4);
  const x = BED_X0 + col * BED_CELL_W;
  const y = BED_Y0 + row * BED_CELL_H;
  // Soil colour follows moisture.
  const soil = bed.moisture >= 70 ? '#5d3f24' : bed.moisture >= 40 ? '#7a5230' : '#a97c50';
  ctx.fillStyle = soil;
  roundRect(ctx, x, y, BED_W, BED_H, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  ctx.lineWidth = 2;
  for (let f = 1; f <= 2; f++) {
    ctx.beginPath();
    ctx.moveTo(x + 10, y + (BED_H / 3) * f);
    ctx.lineTo(x + BED_W - 10, y + (BED_H / 3) * f);
    ctx.stroke();
  }
  if (state.selectedBed === index) {
    ctx.strokeStyle = '#ffd54f';
    ctx.lineWidth = 3;
    roundRect(ctx, x - 3, y - 3, BED_W + 6, BED_H + 6, 14);
    ctx.stroke();
  }
  // Fertility stars, top-left.
  ctx.font = '11px system-ui';
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fillText('★'.repeat(bed.stars) + '☆'.repeat(4 - bed.stars), x + 8, y + 16);
  if (bed.crop) {
    const crop = ALL_CROPS[bed.crop];
    const stage = stageOf(bed);
    const cx = x + BED_W / 2;
    const baseY = y + BED_H - 26;
    if (isRipe(bed)) {
      ctx.save();
      ctx.shadowColor = '#ffd54f';
      ctx.shadowBlur = 18;
      drawPlant(ctx, cx, baseY, 1, crop, stage);
      ctx.restore();
    } else {
      drawPlant(ctx, cx, baseY, 1, crop, stage);
    }
    if (inFavSeason(bed.crop, state.day)) {
      ctx.fillStyle = '#2e7d32';
      roundRect(ctx, x + 8, y + 22, 74, 16, 8);
      ctx.fill();
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 10px system-ui';
      ctx.fillText('in season!', x + 13, y + 34);
    }
    if (bed.pollinated) {
      ctx.fillStyle = '#ffeb3b';
      ctx.font = '14px system-ui';
      ctx.fillText('✿', x + BED_W - 24, y + 20);
    }
    if (bed.bred) {
      ctx.fillStyle = '#f48fb1';
      ctx.font = '14px system-ui';
      ctx.fillText('✿', x + BED_W - 42, y + 20);
    }
  }
  // Pest bug + badge.
  if (bed.pest) {
    const px = x + BED_W - 30;
    const py = y + BED_H - 34;
    ctx.fillStyle = '#263238';
    ctx.beginPath();
    ctx.ellipse(px, py, 11, 8, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#263238';
    ctx.lineWidth = 2;
    for (const d of [-1, 0, 1]) {
      ctx.beginPath();
      ctx.moveTo(px - 6, py + d * 4);
      ctx.lineTo(px - 14, py + d * 7);
      ctx.moveTo(px + 6, py + d * 4);
      ctx.lineTo(px + 14, py + d * 7);
      ctx.stroke();
    }
    ctx.fillStyle = '#d32f2f';
    roundRect(ctx, x + BED_W - 62, y + 4, 54, 17, 8);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px system-ui';
    ctx.fillText('PEST!', x + BED_W - 55, y + 16);
  }
  // Moisture drops, bottom-right.
  const drops = Math.floor(bed.moisture / 25);
  ctx.font = '12px system-ui';
  ctx.fillStyle = bed.moisture < 25 ? '#ff8a65' : '#64b5f6';
  ctx.fillText('💧'.repeat(Math.max(0, drops)) || '🏜️', x + BED_W - 62, y + BED_H - 8);
  // Label under the bed.
  ctx.fillStyle = '#334155';
  ctx.font = '12px system-ui';
  const label = bed.crop
    ? `${index + 1} · ${ALL_CROPS[bed.crop].name} · ${STAGE_NAMES[stageOf(bed)]} · ${Math.round(bed.moisture)}%`
    : `${index + 1} · empty bed · ${Math.round(bed.moisture)}%`;
  ctx.fillText(label, x + 4, y + BED_H + 18);
}

/** Rain streaks / snow dots for wet or snowy weather. */
function drawWeatherFx(ctx, state, now) {
  if (state.weather === 'rain' || state.weather === 'storm') {
    ctx.strokeStyle = 'rgba(90,140,200,0.55)';
    ctx.lineWidth = 2;
    const off = (now / 40) % 26;
    for (let i = 0; i < 40; i++) {
      const x = (i * 67) % 836;
      const y = ((i * 53 + off * 8) % 600);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - 6, y + 16);
      ctx.stroke();
    }
  } else if (state.weather === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 40; i++) {
      const x = (i * 97 + (now / 90)) % 836;
      const y = (i * 61 + (now / 140)) % 600;
      ctx.beginPath();
      ctx.arc(x, y, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Draw the whole garden canvas. */
export function drawGarden(canvas, state) {
  const ctx = canvas.getContext('2d');
  const now = performance.now();
  const season = seasonOf(state.day);
  // Sky.
  const sky = ctx.createLinearGradient(0, 0, 0, 600);
  sky.addColorStop(0, season.name === 'Winter' ? '#cfe8f5' : '#bfe3a8');
  sky.addColorStop(1, '#8fce6e');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 836, 600);
  // Sun.
  ctx.fillStyle = '#ffd54f';
  ctx.beginPath();
  ctx.arc(52, 40, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,213,79,0.35)';
  ctx.beginPath();
  ctx.arc(52, 40, 34, 0, Math.PI * 2);
  ctx.fill();
  // Festival bunting.
  if (isFestivalDay(state.day)) {
    ctx.strokeStyle = '#7a4a00';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(90, 8);
    ctx.quadraticCurveTo(418, 44, 746, 8);
    ctx.stroke();
    const colors = ['#e63946', '#f2b705', '#2a9d8f', '#4361ee'];
    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const x = 90 + t * 656;
      const y = 8 + Math.sin(t * Math.PI) * 30;
      ctx.fillStyle = colors[i % 4];
      ctx.beginPath();
      ctx.moveTo(x - 9, y);
      ctx.lineTo(x + 9, y);
      ctx.lineTo(x, y + 16);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a00';
    ctx.font = 'bold 13px system-ui';
    ctx.fillText('🎉 HARVEST FESTIVAL — harvest 6 crops!', 300, 62);
  }
  // Beehive, top-right, when owned.
  if (state.beehive) {
    ctx.fillStyle = '#c9962e';
    ctx.beginPath();
    ctx.ellipse(800, 42, 22, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7a4a00';
    ctx.lineWidth = 2;
    for (const yy of [30, 40, 50]) {
      ctx.beginPath();
      ctx.moveTo(782, yy);
      ctx.lineTo(818, yy);
      ctx.stroke();
    }
    ctx.fillStyle = '#263238';
    ctx.font = '11px system-ui';
    ctx.fillText('🐝 hive', 726, 46);
  }
  // Sprinkler posts, left edge of each row.
  if (state.sprinkler) {
    ctx.fillStyle = '#78909c';
    for (let r = 0; r < 3; r++) {
      const y = BED_Y0 + r * BED_CELL_H + 20;
      ctx.fillRect(4, y, 5, 26);
      ctx.beginPath();
      ctx.arc(6, y - 2, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  for (let i = 0; i < 12; i++) drawBed(ctx, state, i);
  // The can in hand, over the selected bed (or the middle bed).
  const anchor = state.selectedBed >= 0 ? state.selectedBed : 5;
  const c = bedCenter(anchor);
  if (state.hand.kind === 'can') {
    drawCan(ctx, c.x + 52, c.y - 52, state.canTier);
  } else if (state.hand.kind === 'seed') {
    ctx.save();
    ctx.translate(c.x + 52, c.y - 52);
    ctx.rotate(0.12);
    ctx.fillStyle = '#fff8e1';
    roundRect(ctx, -16, -20, 32, 40, 4);
    ctx.fill();
    ctx.strokeStyle = '#c9962e';
    ctx.lineWidth = 2;
    roundRect(ctx, -16, -20, 32, 40, 4);
    ctx.stroke();
    ctx.font = '20px system-ui';
    ctx.fillText(ALL_CROPS[state.hand.crop].emoji, -11, 8);
    ctx.restore();
  } else if (state.hand.kind === 'fert') {
    ctx.font = '26px system-ui';
    ctx.fillText('🌿', c.x + 40, c.y - 40);
  }
  drawWeatherFx(ctx, state, now);
  drawParticles(ctx, now);
  if (state.over) {
    ctx.fillStyle = 'rgba(20,40,20,0.55)';
    ctx.fillRect(0, 220, 836, 90);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 26px system-ui';
    ctx.fillText('🏁 Season complete — thanks for playing Sunny Patch!', 90, 262);
    ctx.font = '16px system-ui';
    ctx.fillText(`${state.stats.harvested} crops harvested · ${state.stats.earned} coins earned · ${state.stats.bred} hybrids bred`, 210, 292);
  }
}

// ------------------------------------------------------------- DOM panels

const $ = (id) => document.getElementById(id);

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

/** Header: day, season, weather, coins, XP, streak, hand, next-day. */
export function updateHud(state) {
  const season = seasonOf(state.day);
  $('hud-day').textContent = `Day ${state.day} / 28`;
  $('hud-season').textContent = season.name;
  $('hud-season').style.background = season.color;
  const w = WEATHER[state.weather];
  $('hud-weather').textContent = `${w.emoji} ${w.label}`;
  $('hud-coins').textContent = `🪙 ${state.coins}`;
  $('hud-level').textContent = `Lv ${state.level}`;
  const xpInto = state.xp - LEVEL_XP[state.level];
  const xpNeed = (LEVEL_XP[state.level + 1] ?? state.xp + 1) - LEVEL_XP[state.level];
  $('hud-xp').style.width = `${Math.min(100, Math.max(0, (xpInto / Math.max(1, xpNeed)) * 100))}%`;
  $('hud-xp-text').textContent = `${state.xp} XP`;
  $('hud-streak').textContent = `🔥 ${state.streak}d streak`;
  const hand = state.hand.kind === 'can'
    ? `🪣 ${CAN_TIERS[state.canTier].name}`
    : state.hand.kind === 'seed'
      ? `${ALL_CROPS[state.hand.crop].emoji} ${ALL_CROPS[state.hand.crop].name} seed`
      : '🌿 Fertiliser';
  $('hud-hand').textContent = `In hand: ${hand}`;
  $('next-day').disabled = state.over;
  $('next-day').textContent = state.over ? 'Season over' : state.day >= 28 ? 'Finish season ⏭' : 'Next day ⏭';
}

/** Calendar strip + 3-day forecast. */
export function updateCalendar(state) {
  let html = '';
  for (let d = 1; d <= 28; d++) {
    const kind = weatherForDay(d);
    const mark = d === 14 ? '🎉' : WEATHER[kind].emoji;
    const cls = d === state.day ? 'today' : d < state.day ? 'past' : '';
    html += `<div class="cal-day ${cls}" title="Day ${d}: ${WEATHER[kind].label}">${d}<span>${mark}</span></div>`;
  }
  $('calendar').innerHTML = html;
  const f = state.forecast.map((x) => `D${x.day} ${WEATHER[x.kind].emoji}`).join(' · ') || '—';
  $('forecast').innerHTML = `<b>Forecast:</b> ${esc(f)} — <span class="hint">${esc(forecastHint(state.forecast))}</span>`;
}

/** Seed packets: buy + select. */
export function updateSeeds(state) {
  const ids = [...Object.keys(CROPS), ...Object.keys(ALL_CROPS).filter((id) => !(id in CROPS) && (state.seeds[id] ?? 0) > 0)];
  $('seeds').innerHTML = ids.map((id) => {
    const crop = ALL_CROPS[id];
    const count = state.seeds[id] ?? 0;
    const locked = state.level < crop.unlockLevel;
    const sel = state.hand.kind === 'seed' && state.hand.crop === id;
    const buy = crop.seedCost > 0 ? `<button data-buy-seed="${id}" ${locked ? 'disabled' : ''}>${crop.seedCost}🪙</button>` : '';
    return `<div class="packet ${sel ? 'selected' : ''} ${locked ? 'locked' : ''}" data-seed="${id}">
      <div class="pkt-emoji">${crop.emoji}</div>
      <div class="pkt-name">${esc(crop.name)}</div>
      <div class="pkt-count">x${count}${locked ? ` · Lv${crop.unlockLevel}` : ''}${crop.seedCost === 0 ? ' · bred ✿' : ''} ${buy}</div></div>`;
  }).join('');
}

/** Harvest basket + honey + sell. */
export function updateBasket(state) {
  const rows = [];
  for (const [id, entry] of Object.entries(state.basket)) {
    const total = entry.normal + entry.gold + entry.perfect;
    if (total === 0) continue;
    const parts = [];
    if (entry.normal) parts.push(`${entry.normal}`);
    if (entry.gold) parts.push(`★${entry.gold}`);
    if (entry.perfect) parts.push(`★★${entry.perfect}`);
    rows.push(`<div class="row"><span>${ALL_CROPS[id].emoji} ${esc(ALL_CROPS[id].name)}</span><span>${parts.join(' · ')}</span></div>`);
  }
  if (state.honey > 0) rows.push(`<div class="row"><span>🍯 Honey</span><span>x${state.honey} · ${Math.max(1, Math.round(honeyPrice(state.day)))}🪙 each</span></div>`);
  $('basket').innerHTML = rows.length > 0
    ? '<div class="bgrid">' + rows.join('') + '</div>' + `<button id="sell-all" class="wide">Sell all (${basketCount(state)} crops${state.honey ? ` + ${state.honey} honey` : ''})</button>`
    : '<div class="empty">Basket is empty — harvest something!</div>';
}

/** Market stall: today's prices, favourite at 2x. */
export function updateMarket(state) {
  const rows = marketRows(state.day);
  const fav = rows.find((r) => r.favourite);
  $('market').innerHTML = `<div class="fav">⭐ Favourite today: <b>${esc(fav.name)} ×2</b></div><div class="mgrid">` + rows.map((r) => (
    `<div class="row"><span>${ALL_CROPS[r.id].emoji} ${esc(r.name)}${r.favourite ? ' ⭐' : ''}</span><span>${r.price}🪙</span></div>`
  )).join('') + '</div>';
}

/** Shop: can upgrade, sprinkler, scarecrow, beehive, compost brewing. */
export function updateShop(state) {
  const tier = CAN_TIERS[state.canTier];
  const next = CAN_TIERS[state.canTier + 1];
  const canBtn = next
    ? `<button data-shop="can">→ ${next.name.split(' ')[0]} ${next.cost}🪙</button>`
    : '<button disabled>Can MAXED ✨</button>';
  $('shop').innerHTML = `
    <div class="sgrid">
    <div class="row"><span>🪣 ${tier.name} ×${tier.reach}</span>${canBtn}</div>
    <div class="row"><span>💦 Sprinkler</span>${state.sprinkler ? '<span class="owned">Owned ✓</span>' : '<button data-shop="sprinkler">150🪙</button>'}</div>
    <div class="row"><span>🧑‍🌾 Scarecrow</span>${state.scarecrow ? '<span class="owned">Owned ✓</span>' : '<button data-shop="scarecrow">40🪙</button>'}</div>
    <div class="row"><span>🐝 Beehive</span>${state.beehive ? '<span class="owned">Owned ✓</span>' : '<button data-shop="beehive">80🪙</button>'}</div>
    </div>
    <div class="row"><span>🌿 Compost ${state.compost} · fertiliser ${state.fertiliser}</span><span><button data-shop="brew">Brew (3)</button> <button data-hand="fert" ${state.fertiliser < 1 ? 'disabled' : ''}>Hold to feed</button></span></div>`;
}

/** Quests, daily goal and the festival goal. */
export function updateQuests(state) {
  const q = state.quest;
  const g = state.goal;
  let html = '';
  if (q) html += `<div class="row"><span>🤝 ${esc(q.text)}</span><span>${q.progress}/${q.n} ${q.done ? '✓' : ''} · +${q.reward}🪙</span></div>`;
  if (g) html += `<div class="row"><span>🎯 Harvest ${g.n} ${esc(ALL_CROPS[g.crop].name)}</span><span>${g.progress}/${g.n} ${g.done ? '✓' : ''} · +${g.reward}🪙</span></div>`;
  if (state.festival) {
    const f = state.festival;
    html += `<div class="row fest"><span>🎉 Festival: harvest ${f.n} crops</span><span>${f.progress}/${f.n} ${f.done ? '✓' : ''} · +${f.reward}🪙 +30 XP</span></div>`;
  }
  $('quests').innerHTML = html;
}

/** Log strip under the garden. */
export function updateLog(state) {
  $('log').innerHTML = state.log.slice(0, 4).map((l) => `<div>${esc(l)}</div>`).join('');
}

/** Refresh every DOM panel (call after any state change). */
export function updatePanels(state) {
  updateHud(state);
  updateCalendar(state);
  updateSeeds(state);
  updateBasket(state);
  updateMarket(state);
  updateShop(state);
  updateQuests(state);
  updateLog(state);
}
