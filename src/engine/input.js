import { CONFIG } from './config.js';

/**
 * InputManager
 * Handles keyboard polling, multi-key press buffering, and standard fighting game layout.
 */
export class InputManager {
  constructor() {
    this.keys = new Map();
    this.prevKeys = new Map();

    window.addEventListener('keydown', (e) => {
      this.keys.set(e.code, true);
    });

    window.addEventListener('keyup', (e) => {
      this.keys.set(e.code, false);
    });
  }

  update() {
    this.prevKeys = new Map(this.keys);
  }

  isDown(code) {
    return !!this.keys.get(code);
  }

  isJustPressed(code) {
    return !!this.keys.get(code) && !this.prevKeys.get(code);
  }

  // Player 1 Mapping: WASD + U(LP) I(HP) J(LK) K(HK)
  getP1Inputs() {
    return {
      left: this.isDown('KeyA') || this.isDown('ArrowLeft'),
      right: this.isDown('KeyD') || this.isDown('ArrowRight'),
      up: this.isDown('KeyW') || this.isDown('ArrowUp'),
      down: this.isDown('KeyS') || this.isDown('ArrowDown'),
      lightPunch: this.isJustPressed('KeyU') || this.isJustPressed('KeyZ'),
      heavyPunch: this.isJustPressed('KeyI') || this.isJustPressed('KeyX'),
      lightKick: this.isJustPressed('KeyJ') || this.isJustPressed('KeyC'),
      heavyKick: this.isJustPressed('KeyK') || this.isJustPressed('KeyV')
    };
  }
}
