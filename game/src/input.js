// Sunny Patch — mouse and keyboard input.
// The canvas reports clicks and hovers; this module turns them into
// game actions and hands them to main.js through callbacks. It never
// changes the state itself.

import { CROP_ORDER } from './config.js';
import { plotAt } from './render.js';

// Tool ids: 'hand' (harvest/select), 'water' (watering can),
// 'shovel' (clear), or a crop id (plant that seed).
export function attachInput(canvas, state, handlers) {
  const toLocal = (event) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  };

  canvas.addEventListener('mousemove', (event) => {
    const pos = toLocal(event);
    handlers.onMouseMove(pos);
    handlers.onHover(plotAt(state, pos.x, pos.y));
  });

  canvas.addEventListener('mouseleave', () => {
    handlers.onHover(-1);
  });

  canvas.addEventListener('click', (event) => {
    const pos = toLocal(event);
    const index = plotAt(state, pos.x, pos.y);
    if (index >= 0) handlers.onPlotClick(index, pos);
  });

  // The toolbar buttons live in the DOM; this wires them to the same
  // tool selection the keyboard uses.
  for (const button of document.querySelectorAll('[data-tool]')) {
    button.addEventListener('click', () => handlers.onTool(button.dataset.tool));
  }
  for (const button of document.querySelectorAll('[data-buy]')) {
    button.addEventListener('click', () => handlers.onBuy(button.dataset.buy));
  }
  const endDayButton = document.querySelector('[data-action="end-day"]');
  if (endDayButton) endDayButton.addEventListener('click', () => handlers.onEndDay());
  const sellButton = document.querySelector('[data-action="sell"]');
  if (sellButton) sellButton.addEventListener('click', () => handlers.onSell());
  const startButton = document.querySelector('[data-action="start"]');
  if (startButton) startButton.addEventListener('click', () => handlers.onStart());
  const againButton = document.querySelector('[data-action="again"]');
  if (againButton) againButton.addEventListener('click', () => handlers.onRestart());

  window.addEventListener('keydown', (event) => {
    if (event.target && (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA')) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '5') {
      const crop = CROP_ORDER[Number(key) - 1];
      if (crop) handlers.onTool(crop);
    } else if (key === 'w') handlers.onTool('water');
    else if (key === 'h') handlers.onTool('hand');
    else if (key === 'x') handlers.onTool('shovel');
    else if (key === 's') handlers.onSell();
    else if (key === 'enter' || key === ' ') {
      event.preventDefault();
      if (!state.started) handlers.onStart();
      else if (state.over) handlers.onRestart();
      else handlers.onEndDay();
    }
  });
}
