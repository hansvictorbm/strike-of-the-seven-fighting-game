import { CONFIG } from './config.js';

/**
 * ScreenRenderer
 * Manages the low-resolution 32-bit pixel backbuffer and scales it up to full window size with nearest-neighbor crispness.
 */
export class ScreenRenderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');

    // Create offscreen internal low-res pixel canvas
    this.buffer = document.createElement('canvas');
    this.buffer.width = CONFIG.INTERNAL_WIDTH;
    this.buffer.height = CONFIG.INTERNAL_HEIGHT;
    this.bCtx = this.buffer.getContext('2d');

    // Strict pixel perfection
    this.bCtx.imageSmoothingEnabled = false;
    this.ctx.imageSmoothingEnabled = false;

    this.resize();
    window.addEventListener('resize', () => this.resize());
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;

    // Recalculate integer/proportional scale
    const scaleX = this.canvas.width / CONFIG.INTERNAL_WIDTH;
    const scaleY = this.canvas.height / CONFIG.INTERNAL_HEIGHT;
    this.scale = Math.min(scaleX, scaleY);

    this.viewportWidth = CONFIG.INTERNAL_WIDTH * this.scale;
    this.viewportHeight = CONFIG.INTERNAL_HEIGHT * this.scale;

    this.offsetX = Math.floor((this.canvas.width - this.viewportWidth) / 2);
    this.offsetY = Math.floor((this.canvas.height - this.viewportHeight) / 2);

    this.ctx.imageSmoothingEnabled = false;
  }

  clear() {
    // Clear internal pixel buffer
    this.bCtx.fillStyle = '#101018';
    this.bCtx.fillRect(0, 0, CONFIG.INTERNAL_WIDTH, CONFIG.INTERNAL_HEIGHT);
  }

  getBufferContext() {
    return this.bCtx;
  }

  present() {
    // Fill screen borders with letterbox black
    this.ctx.fillStyle = '#050508';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Blit internal buffer with crisp pixel scale
    this.ctx.imageSmoothingEnabled = false;
    this.ctx.drawImage(
      this.buffer,
      0, 0, CONFIG.INTERNAL_WIDTH, CONFIG.INTERNAL_HEIGHT,
      this.offsetX, this.offsetY, this.viewportWidth, this.viewportHeight
    );
  }
}
