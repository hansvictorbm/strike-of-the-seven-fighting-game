import { CONFIG } from './config.js';
import { ScreenRenderer } from './renderer.js';
import { InputManager } from './input.js';
import { AkiraPrototype } from '../entities/akira.js';

export class GameEngine {
  constructor(canvas) {
    this.renderer = new ScreenRenderer(canvas);
    this.input = new InputManager();
    this.player = new AkiraPrototype(120, CONFIG.GROUND_Y);

    this.lastTime = 0;
    this.accumulator = 0;

    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  loop(currentTime) {
    if (!this.lastTime) this.lastTime = currentTime;
    const deltaTime = currentTime - this.lastTime;
    this.lastTime = currentTime;

    this.accumulator += Math.min(deltaTime, 100);

    while (this.accumulator >= CONFIG.FRAME_TIME) {
      this.update();
      this.accumulator -= CONFIG.FRAME_TIME;
    }

    this.render();
    requestAnimationFrame(this.loop);
  }

  update() {
    const p1Input = this.input.getP1Inputs();
    this.player.update(p1Input);
    this.input.update();
  }

  render() {
    const ctx = this.renderer.getBufferContext();
    this.renderer.clear();

    // 1. Draw 32-bit Stage Background (Kyoto Courtyard Theme)
    // Sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 180);
    sky.addColorStop(0, '#1E2542');
    sky.addColorStop(0.6, '#4E3A5A');
    sky.addColorStop(1, '#8C4D58');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, CONFIG.INTERNAL_WIDTH, 180);

    // Distant mountain silhouette
    ctx.fillStyle = '#16192A';
    ctx.beginPath();
    ctx.moveTo(0, 180);
    ctx.lineTo(80, 130);
    ctx.lineTo(170, 180);
    ctx.lineTo(310, 115);
    ctx.lineTo(430, 180);
    ctx.lineTo(CONFIG.INTERNAL_WIDTH, 160);
    ctx.lineTo(CONFIG.INTERNAL_WIDTH, 180);
    ctx.closePath();
    ctx.fill();

    // Traditional Torii gate silhouette in background
    ctx.fillStyle = '#6E1D24';
    ctx.fillRect(360, 110, 8, 70);
    ctx.fillRect(410, 110, 8, 70);
    ctx.fillRect(350, 118, 78, 6);
    ctx.fillRect(354, 126, 70, 4);

    // Stone Ground & Mats
    ctx.fillStyle = '#262933';
    ctx.fillRect(0, 180, CONFIG.INTERNAL_WIDTH, CONFIG.INTERNAL_HEIGHT - 180);
    // Ground highlight lines
    ctx.fillStyle = '#3E4252';
    ctx.fillRect(0, 180, CONFIG.INTERNAL_WIDTH, 3);
    ctx.fillStyle = '#1A1B22';
    ctx.fillRect(0, CONFIG.GROUND_Y + 2, CONFIG.INTERNAL_WIDTH, 3);

    // 2. Render Player Entity
    this.player.render(ctx);

    // 3. Render Minimal 32-bit HUD & Diagnostics
    ctx.fillStyle = 'rgba(10, 10, 15, 0.75)';
    ctx.fillRect(10, 10, 210, 48);
    ctx.strokeStyle = '#D62828';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, 210, 48);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '8px monospace';
    ctx.fillText('STRIKE OF THE SEVEN — PHASE 1', 16, 22);
    ctx.fillStyle = '#F6C89F';
    ctx.fillText(`FIGHTER: AKIRA RYUZAKI (ASIA)`, 16, 32);
    ctx.fillStyle = '#8E9AA8';
    ctx.fillText(`STATE: ${this.player.state.toUpperCase()} | POS: ${Math.floor(this.player.x)},${Math.floor(this.player.y)}`, 16, 42);
    ctx.fillText(`CONTROLS: A/D (Move) | W (Jump) | U/I (Punches) | J/K (Kicks)`, 16, 52);

    // Present buffer to real display
    this.renderer.present();
  }
}
