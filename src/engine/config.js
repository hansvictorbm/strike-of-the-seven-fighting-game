/**
 * Strike Of The Seven (SOTS)
 * Global Engine Constants & 32-bit Display Configuration
 */

export const CONFIG = {
  // Native Internal Pixel Resolution (Arcade Standard 16:9 ratio)
  INTERNAL_WIDTH: 480,
  INTERNAL_HEIGHT: 270,
  
  // Target refresh rate
  FPS: 60,
  FRAME_TIME: 1000 / 60,

  // Physics World Units (Pixels per second / frame)
  GRAVITY: 0.85,
  GROUND_Y: 220,

  // Render Specs
  COLOR_DEPTH: '32-bit (ARGB8888)',
  IMAGE_SMOOTHING: false // Ensures crisp Nearest-Neighbor pixel rendering
};
