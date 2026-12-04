import { CONFIG } from '../engine/config.js';

/**
 * AkiraPrototype
 * Vertical-slice prototype entity demonstrating 32-bit pixel physics, movement, and martial arts state transitions.
 */
export class AkiraPrototype {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1; // 1 = right, -1 = left

    this.state = 'idle'; // idle, walk, jump, punch, kick
    this.stateTimer = 0;
    this.onGround = true;

    // Dimensions
    this.width = 36;
    this.height = 74;

    // Animation ticker
    this.animTick = 0;
  }

  update(input) {
    this.animTick++;
    this.stateTimer++;

    // Ground check
    if (this.y >= CONFIG.GROUND_Y) {
      this.y = CONFIG.GROUND_Y;
      this.vy = 0;
      this.onGround = true;
    } else {
      this.vy += CONFIG.GRAVITY;
      this.onGround = false;
    }

    // Attacks (lock movement during attack)
    if (this.state === 'punch' || this.state === 'kick') {
      if (this.stateTimer > 18) {
        this.state = 'idle';
      }
    } else {
      // Movement
      if (input.left) {
        this.vx = -2.2;
        this.facing = -1;
        if (this.onGround) this.state = 'walk';
      } else if (input.right) {
        this.vx = 2.2;
        this.facing = 1;
        if (this.onGround) this.state = 'walk';
      } else {
        this.vx = 0;
        if (this.onGround) this.state = 'idle';
      }

      // Jump
      if (input.up && this.onGround) {
        this.vy = -12;
        this.onGround = false;
        this.state = 'jump';
      }

      // Attacks
      if (input.lightPunch || input.heavyPunch) {
        this.state = 'punch';
        this.stateTimer = 0;
        this.vx = 0;
      } else if (input.lightKick || input.heavyKick) {
        this.state = 'kick';
        this.stateTimer = 0;
        this.vx = 0;
      }
    }

    this.x += this.vx;
    this.y += this.vy;

    // Stage Bounds Clamp
    if (this.x < 30) this.x = 30;
    if (this.x > CONFIG.INTERNAL_WIDTH - 30) this.x = CONFIG.INTERNAL_WIDTH - 30;
  }

  render(ctx) {
    ctx.save();
    ctx.translate(Math.floor(this.x), Math.floor(this.y));
    ctx.scale(this.facing, 1);

    // Dynamic procedural 32-bit pixel rendering with accurate anatomy and gi colors
    const breathe = this.state === 'idle' ? Math.sin(this.animTick * 0.1) * 1.5 : 0;
    const walkBob = this.state === 'walk' ? Math.sin(this.animTick * 0.25) * 2 : 0;
    const offsetY = -this.height + breathe + walkBob;

    // Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs / Gi Pants (White with shading)
    ctx.fillStyle = '#E8E8EE';
    ctx.fillRect(-14, offsetY + 42, 11, 28);
    ctx.fillRect(3, offsetY + 42, 11, 28);
    // Pants shadow folds
    ctx.fillStyle = '#C2C4D2';
    ctx.fillRect(-14, offsetY + 58, 11, 4);
    ctx.fillRect(3, offsetY + 58, 11, 4);

    // White Street Sneakers
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-15, offsetY + 68, 13, 6);
    ctx.fillRect(2, offsetY + 68, 13, 6);
    ctx.fillStyle = '#D62828'; // Red sneaker trim
    ctx.fillRect(-15, offsetY + 70, 13, 2);
    ctx.fillRect(2, offsetY + 70, 13, 2);

    // Torso / Gi Top (White with red racing stripe)
    ctx.fillStyle = '#F2F2F6';
    ctx.fillRect(-15, offsetY + 18, 30, 26);
    // Red Gi Stripe
    ctx.fillStyle = '#D62828';
    ctx.fillRect(8, offsetY + 18, 3, 26);
    ctx.fillRect(-11, offsetY + 18, 3, 26);

    // Black Obi (Black Belt)
    ctx.fillStyle = '#18181A';
    ctx.fillRect(-16, offsetY + 39, 32, 5);
    // Belt knot drop
    ctx.fillRect(2, offsetY + 43, 4, 10);

    // Head / Face (Japanese martial artist skin tone)
    ctx.fillStyle = '#F6C89F';
    ctx.fillRect(-9, offsetY + 2, 18, 17);

    // Jet Black Hair (Textured spiky with undercut)
    ctx.fillStyle = '#111114';
    ctx.fillRect(-11, offsetY - 3, 22, 7);
    ctx.fillRect(-13, offsetY - 7, 6, 6);
    ctx.fillRect(-4, offsetY - 9, 8, 7);
    ctx.fillRect(5, offsetY - 6, 7, 5);

    // Eyes & Bandana/Focus
    ctx.fillStyle = '#18181C';
    ctx.fillRect(2, offsetY + 7, 5, 2);

    // Arms & Attacks
    ctx.fillStyle = '#F6C89F';
    if (this.state === 'punch') {
      // Extended Karate Straight Punch (Tsuki)
      ctx.fillStyle = '#F2F2F6'; // Gi sleeve
      ctx.fillRect(10, offsetY + 21, 14, 8);
      ctx.fillStyle = '#F6C89F'; // Forearm
      ctx.fillRect(24, offsetY + 22, 10, 6);
      // White wrapped wrist tape
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(32, offsetY + 21, 5, 8);
      // Red Gi cuff
      ctx.fillStyle = '#D62828';
      ctx.fillRect(22, offsetY + 21, 2, 8);
    } else if (this.state === 'kick') {
      // Side Kick (Yoko Geri)
      ctx.fillStyle = '#E8E8EE';
      ctx.fillRect(12, offsetY + 34, 22, 11);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(34, offsetY + 33, 8, 12);
      ctx.fillStyle = '#D62828';
      ctx.fillRect(34, offsetY + 42, 8, 3);
    } else {
      // Default Fighting Stance Guards
      ctx.fillStyle = '#F2F2F6';
      ctx.fillRect(6, offsetY + 22, 8, 14);
      ctx.fillRect(-18, offsetY + 22, 8, 14);
      // White Tape
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(9, offsetY + 26, 6, 8);
      ctx.fillRect(-17, offsetY + 26, 6, 8);
    }

    ctx.restore();
  }
}
