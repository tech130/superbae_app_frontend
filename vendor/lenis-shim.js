/**
 * Minimal Lenis-compatible smooth scroll shim for Next.js 10 / webpack 4.
 * The real @studio-freight/lenis ships class-fields syntax that webpack 4
 * cannot parse. This shim exposes only the methods used in smoothScroll.js:
 *   new Lenis(opts), instance.raf(ms), instance.on(event, cb),
 *   instance.scrollTo(y, opts), instance.destroy()
 */

function lerp(a, b, t) {
  return (1 - t) * a + t * b;
}

function Lenis(opts) {
  opts = opts || {};
  this._listeners = {};
  this._destroyed = false;
  this._animating = false;
  this._target = null;
  this._duration = 1;
  this._easing = function(t) { return t; };
  this._elapsed = 0;
  this._from = 0;
  this._onComplete = null;
  this._lerpMode = false;
  this._lerpFactor = 0.1;

  var self = this;
  this._nativeScrollHandler = function() {
    var y = window.scrollY;
    if (!self._animating) {
      self._emit('scroll', { scroll: y, velocity: 0 });
    }
  };
  window.addEventListener('scroll', this._nativeScrollHandler, { passive: true });
}

Lenis.prototype._emit = function(event, data) {
  var cbs = this._listeners[event];
  if (!cbs) return;
  for (var i = 0; i < cbs.length; i++) cbs[i](data);
};

Lenis.prototype.on = function(event, cb) {
  if (!this._listeners[event]) this._listeners[event] = [];
  this._listeners[event].push(cb);
  var self = this;
  return function() {
    self._listeners[event] = self._listeners[event].filter(function(f) { return f !== cb; });
  };
};

Lenis.prototype.raf = function(timeMs) {
  if (this._destroyed || !this._animating) return;
  var dt = timeMs - (this._lastTime || timeMs);
  this._lastTime = timeMs;
  this._elapsed += dt / 1000;
  var progress = Math.min(this._elapsed / this._duration, 1);
  var eased = progress >= 1 ? 1 : this._easing(progress);
  var y = this._from + (this._target - this._from) * eased;
  window.scrollTo(0, y);
  this._emit('scroll', { scroll: y, velocity: y - (this._prevY || y) });
  this._prevY = y;
  if (progress >= 1) {
    this._animating = false;
    if (this._onComplete) this._onComplete();
  }
};

Lenis.prototype.scrollTo = function(y, opts) {
  if (this._destroyed) return;
  opts = opts || {};
  this._from = window.scrollY;
  this._target = y;
  this._duration = opts.duration != null ? opts.duration : 1;
  this._easing = opts.easing || function(t) { return t < 0.5 ? 4*t*t*t : 1 - Math.pow(-2*t+2,3)/2; };
  this._elapsed = 0;
  this._lastTime = null;
  this._animating = true;
  this._onComplete = opts.onComplete || null;
};

Lenis.prototype.destroy = function() {
  this._destroyed = true;
  this._animating = false;
  this._listeners = {};
  window.removeEventListener('scroll', this._nativeScrollHandler);
};

module.exports = Lenis;
