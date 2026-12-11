import { assetUrl } from './art.js';

export class FilmedCat {
  constructor(stage) {
    this.stage = stage;
    this.idle = stage.querySelector('#liveIdle');
    this.action = stage.querySelector('#liveAction');
    this.targets = stage.querySelector('#liveTargets');
    this.serial = 0;
    this.part = null;
    this.suspended = false;
    this.reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.action.addEventListener('ended', () => this.rest());
    this.action.addEventListener('error', () => {
      if (!this.part) return;
      this.rest();
      this.onError?.();
    });
  }

  async show() {
    this.stage.hidden = false;
    if (!this.idle.poster) {
      this.idle.poster = assetUrl('huajuan-room.webp');
      this.idle.src = assetUrl('huajuan-idle.mp4');
    }
    this.rest();
    const poster = new Image();
    poster.src = this.idle.poster;
    await poster.decode();
    return !this.stage.hidden;
  }

  hide() {
    this.stage.hidden = true;
    this.rest();
  }

  rest() {
    this.serial++;
    this.part = null;
    this.action.pause();
    this.action.hidden = true;
    this.targets.hidden = false;
    if (this.stage.hidden || this.suspended || document.hidden || this.reduce) {
      this.idle.pause();
      return;
    }
    this.idle.currentTime = 0;
    this.idle.play().catch(() => {});
  }

  suspend(flag) {
    this.suspended = flag;
    if (!this.stage.hidden) this.rest();
  }

  async react(part) {
    if (this.stage.hidden || this.suspended || this.part === part) return false;
    const request = ++this.serial;
    this.part = part;
    this.targets.hidden = true;
    this.idle.pause();
    this.action.pause();
    this.action.style.opacity = '0';
    this.action.hidden = false;
    this.action.src = assetUrl('huajuan-' + part + '.mp4');
    try {
      await this.action.play();
      if (this.serial !== request) return false;
      this.action.style.opacity = '1';
      return true;
    } catch (error) {
      if (this.serial === request) {
        this.rest();
        this.onError?.();
      }
      return false;
    }
  }
}
