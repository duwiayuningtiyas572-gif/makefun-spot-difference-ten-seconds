// Mouse and keyboard, translated into game intents. The canvas is 1280x720
// internally whatever size it is shown at, so clicks are scaled back.
export function attachInput(canvas, handlers) {
  function toGame(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) / rect.width * 1280,
      y: (event.clientY - rect.top) / rect.height * 720,
    };
  }
  canvas.addEventListener('pointermove', (e) => handlers.move(toGame(e)));
  canvas.addEventListener('pointerdown', (e) => {
    canvas.focus?.();
    handlers.down(toGame(e), e.button);
    if (e.button === 2) e.preventDefault();
  });
  canvas.addEventListener('pointerup', (e) => handlers.up(toGame(e), e.button));
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(e.code)) {
      e.preventDefault();
    }
    handlers.key(e.code, e.key, true);
  });
  window.addEventListener('keyup', (e) => handlers.key(e.code, e.key, false));
}
export function inside(point, rect) {
  return point.x >= rect.x && point.x <= rect.x + rect.w &&
         point.y >= rect.y && point.y <= rect.y + rect.h;
}
