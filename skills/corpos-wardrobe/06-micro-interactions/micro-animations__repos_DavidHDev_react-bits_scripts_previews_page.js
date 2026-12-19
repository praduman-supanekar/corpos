/* SOURCE: genome-vault/micro-animations/repos/DavidHDev_react-bits/scripts/previews/page.js */
export const pageScript = config => `(() => {
  if (window !== window.top) return;
  const config = ${JSON.stringify(config)};
  try {
    localStorage.setItem('react-bits-theme', config.theme);
    if (config.announcementKey) localStorage.setItem(config.announcementKey, 'true');
  } catch {}

  const nativeNow = performance.now.bind(performance);
  const nativeSetTimeout = window.setTimeout.bind(window);
  const nativeClearTimeout = window.clearTimeout.bind(window);
  const nativeSetInterval = window.setInterval.bind(window);
  const nativeClearInterval = window.clearInterval.bind(window);
  const nativeRaf = window.requestAnimationFrame.bind(window);
  const NativeDate = Date;
  const wallStart = NativeDate.now();
  const channel = new MessageChannel();
  const yields = [];
  channel.port1.onmessage = () => {
    const resolve = yields.shift();
    if (resolve) resolve();
  };
  const macrotask = () =>
    new Promise(resolve => {
      yields.push(resolve);
      channel.port2.postMessage(0);
    });

  let mode = 'boot';
  let now = 0;
  let seq = 0;
  let rafs = [];
  const timers = new Map();
  const errors = [];
  const report = error => {
    if (errors.length < 20) errors.push(String((error && (error.stack || error.message)) || error).slice(0, 400));
  };
  const invoke = (fn, args) => {
    try {
      if (typeof fn === 'function') fn(...args);
      else new Function(String(fn))();
    } catch (error) {
      report(error);
    }
  };

  performance.now = () => now;
  class VirtualDate extends NativeDate {
    constructor(...args) {
      if (args.length) super(...args);
      else super(wallStart + now);
    }
    static now() {
      return wallStart + now;
    }
  }
  window.Date = VirtualDate;
  try {
    Object.defineProperty(Event.prototype, 'timeStamp', { configurable: true, get: () => now });
  } catch {}

  window.requestAnimationFrame = callback => {
    seq += 1;
    rafs.push([seq, callback]);
    return seq;
  };
  window.cancelAnimationFrame = id => {
    rafs = rafs.filter(entry => entry[0] !== id);
  };

  for (const type of [window.WebGLRenderingContext, window.WebGL2RenderingContext]) {
    const proto = type && type.prototype;
    if (!proto) continue;
    const { getExtension, getSupportedExtensions } = proto;
    proto.getExtension = function (name) {
      return String(name).toLowerCase() === 'khr_parallel_shader_compile' ? null : getExtension.call(this, name);
    };
    proto.getSupportedExtensions = function () {
      const names = getSupportedExtensions.call(this);
      return names ? names.filter(name => name.toLowerCase() !== 'khr_parallel_shader_compile') : names;
    };
  }

  const schedule = (fn, ms, args, repeat) => {
    seq += 1;
    const id = seq;
    const delay = Math.max(repeat ? 1 : 0, Number(ms) || 0);
    if (mode !== 'boot') {
      timers.set(id, { id, at: now + delay, fn, args, every: repeat ? delay : 0, native: null });
      return id;
    }
    const entry = { id, at: nativeNow() + delay, fn, args, every: repeat ? delay : 0, native: null };
    const fire = () => {
      if (!timers.has(id)) return;
      if (entry.every) entry.at = nativeNow() + entry.every;
      else timers.delete(id);
      invoke(fn, args);
    };
    entry.native = repeat ? nativeSetInterval(fire, delay) : nativeSetTimeout(fire, delay);
    timers.set(id, entry);
    return id;
  };
  const cancel = id => {
    const entry = timers.get(id);
    if (!entry) return;
    if (entry.native !== null) {
      nativeClearTimeout(entry.native);
      nativeClearInterval(entry.native);
    }
    timers.delete(