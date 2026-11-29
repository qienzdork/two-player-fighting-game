// Keyboard input for Ember Clash: two players share one keyboard, mouse for menus.
export const P1_KEYS = {
  left: 'KeyA', right: 'KeyD', jump: 'KeyW', block: 'KeyS',
  jab: 'KeyF', heavy: 'KeyG', special: 'KeyH',
};
export const P2_KEYS = {
  left: 'ArrowLeft', right: 'ArrowRight', jump: 'ArrowUp', block: 'ArrowDown',
  jab: 'Comma', heavy: 'Period', special: 'Slash',
};

export function createInputState() {
  return {
    held: new Set(),
    pressed: new Set(), // edge-triggered, consumed each frame
    onKeyDown: null,
    onKeyUp: null,
  };
}

export function attachKeyboard(input) {
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Slash', 'Comma', 'Period'].includes(e.code)) {
      e.preventDefault();
    }
    if (!e.repeat) {
      input.held.add(e.code);
      input.pressed.add(e.code);
    }
    if (input.onKeyDown) input.onKeyDown(e.code);
  });
  window.addEventListener('keyup', (e) => {
    input.held.delete(e.code);
    if (input.onKeyUp) input.onKeyUp(e.code);
  });
}

export function heldMove(input, keys) {
  let dir = 0;
  if (input.held.has(keys.left)) dir -= 1;
  if (input.held.has(keys.right)) dir += 1;
  return {
    dir,
    jump: input.held.has(keys.jump),
    block: input.held.has(keys.block),
  };
}

export function consumeAttack(input, keys) {
  for (const [key, code] of [['jab', keys.jab], ['heavy', keys.heavy], ['special', keys.special]]) {
    if (input.pressed.has(code)) {
      input.pressed.delete(code);
      return key;
    }
  }
  return null;
}

export function clearPressed(input) {
  input.pressed.clear();
}
