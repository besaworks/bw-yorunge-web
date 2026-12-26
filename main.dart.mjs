// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: b => !!b,
      AC: Function.prototype.call.bind(DataView.prototype.setInt16),
      AD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      AE: (x0,x1) => { x0.textContent = x1 },
      AF: x0 => x0.key,
      AG: x0 => x0.installing,
      AH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      AI: x0 => x0.current(),
      AJ: x0 => x0.angle,
      AK: (x0,x1) => x0.createElement(x1),
      AL: x0 => new window.ImageDecoder(x0),
      AM: (x0,x1) => x0.query(x1),
      AN: x0 => x0.heading,
      B: s => printToConsole(s),
      BB: () => globalThis.document,
      BC: Function.prototype.call.bind(DataView.prototype.setUint16),
      BD: x0 => x0.tabIndex,
      BE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      BF: x0 => x0.identifier,
      BG: x0 => x0.active,
      BH: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      BI: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      BJ: x0 => x0.screen,
      BK: () => globalThis.document,
      BL: x0 => x0.name,
      BM: x0 => x0.state,
      BN: x0 => x0.accuracy,
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setUint8),
      CD: (x0,x1) => x0.contains(x1),
      CE: x0 => x0.matches,
      CF: x0 => x0.touches,
      CG: () => globalThis.Notification.permission,
      CH: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      CI: x0 => x0.v8BreakIterator,
      CJ: x0 => x0.gamma,
      CK: x0 => ({type: x0}),
      CL: x0 => x0.repetitionCount,
      CM: x0 => x0.permissions,
      CN: x0 => x0.altitudeAccuracy,
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.setInt8),
      DD: x0 => x0.activeElement,
      DE: (x0,x1) => x0.matchMedia(x1),
      DF: x0 => x0.pressure,
      DG: x0 => ({method: x0}),
      DH: x0 => x0.keyCode,
      DI: () => globalThis.Intl,
      DJ: x0 => x0.beta,
      DK: (x0,x1) => new Blob(x0,x1),
      DL: x0 => x0.frameCount,
      DM: (x0,x1) => x0.getItem(x1),
      DN: x0 => x0.altitude,
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: Function.prototype.call.bind(DataView.prototype.getInt8),
      ED: x0 => x0.parentNode,
      EE: x0 => x0.matches,
      EF: x0 => x0.tiltY,
      EG: (x0,x1,x2) => x0.fetch(x1,x2),
      EH: (x0,x1) => x0.scrollIntoView(x1),
      EI: (x0,x1) => x0.segment(x1),
      EJ: x0 => x0.alpha,
      EK: x0 => globalThis.MediaRecorder.isTypeSupported(x0),
      EL: x0 => x0.selectedTrack,
      EM: (x0,x1) => x0.key(x1),
      EN: x0 => x0.timestamp,
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      FD: x0 => x0.tagName,
      FE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      FF: x0 => x0.tiltX,
      FG: x0 => x0.status,
      FH: x0 => x0.multiViewEnabled,
      FI: x0 => x0.index,
      FJ: x0 => x0.rotationRate,
      FK: x0 => new Event(x0),
      FL: x0 => x0.completed,
      FM: x0 => x0.length,
      FN: x0 => x0.longitude,
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.target,
      GE: f => f.dartFunction,
      GF: x0 => x0.pointerType,
      GG: (x0,x1) => x0.querySelector(x1),
      GH: (x0,x1) => x0.replaceWith(x1),
      GI: x0 => x0.next(),
      GJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      GK: x0 => x0.type,
      GL: x0 => x0.ready,
      GM: x0 => x0.canvasKitMaximumSurfaces,
      GN: x0 => x0.latitude,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.clientY,
      HE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      HF: x0 => x0.pointerId,
      HG: x0 => x0.content,
      HH: (x0,x1) => { x0.className = x1 },
      HI: x0 => x0.value,
      HJ: x0 => x0.gamma,
      HK: x0 => x0.orientation,
      HL: x0 => x0.tracks,
      HM: x0 => x0.nextSibling,
      HN: x0 => x0.coords,
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.clientX,
      IE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      IF: x0 => x0.getCoalescedEvents(),
      IG: x0 => x0.document,
      IH: (x0,x1) => { x0.tabIndex = x1 },
      II: x0 => x0.done,
      IJ: x0 => x0.beta,
      IK: x0 => x0.load(),
      IL: () => globalThis.window.ImageDecoder,
      IM: (x0,x1) => x0.debug(x1),
      IN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      JD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      JE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      JF: s => s.trimLeft(),
      JG: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      JH: (x0,x1) => { x0.action = x1 },
      JI: (o, m, a) => o[m].apply(o, a),
      JJ: x0 => x0.alpha,
      JK: x0 => x0.getTracks(),
      JL: (x0,x1) => x0.querySelectorAll(x1),
      JM: x0 => x0.hostElement,
      JN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      KD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      KE: (o, i) => o[i],
      KF: s => s.toUpperCase(),
      KG: x0 => x0.history,
      KH: (x0,x1) => { x0.method = x1 },
      KI: x0 => x0.iterator,
      KJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KK: x0 => x0.stop(),
      KL: (x0,x1) => x0.item(x1),
      KM: x0 => x0.location,
      KN: (x0,x1,x2,x3) => x0.watchPosition(x1,x2,x3),
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      LD: (x0,x1) => x0.closest(x1),
      LE: o => o.length,
      LF: (x0,x1) => x0.test(x1),
      LG: x0 => x0.search,
      LH: (x0,x1) => { x0.noValidate = x1 },
      LI: () => globalThis.Symbol,
      LJ: x0 => x0.absolute,
      LK: x0 => new Worker(x0),
      LL: (x0,x1) => { x0.filter = x1 },
      LM: (x0,x1) => x0.getModifierState(x1),
      LN: (x0,x1) => x0.clearWatch(x1),
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      MD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      ME: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      MF: x0 => x0.length,
      MG: x0 => x0.location,
      MH: x0 => x0.click(),
      MI: (x0,x1) => new Intl.Segmenter(x0,x1),
      MJ: x0 => x0.webkitCompassAccuracy,
      MK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ML: x0 => x0.length,
      MM: x0 => x0.metaKey,
      MN: x0 => x0.geolocation,
      N: o => String(o),
      NB: x0 => new Uint16Array(x0),
      NC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      ND: (handle) => clearTimeout(handle),
      NE: x0 => x0.language,
      NF: x0 => x0.pop(),
      NG: x0 => x0.pathname,
      NH: (x0,x1) => x0.getElementsByClassName(x1),
      NI: x0 => x0.Segmenter,
      NJ: x0 => x0.webkitCompassHeading,
      NK: (x0,x1,x2) => ({resizeWidth: x0,resizeHeight: x1,resizeQuality: x2}),
      NL: x0 => globalThis.URL.createObjectURL(x0),
      NM: x0 => x0.altKey,
      NN: x0 => ({frequency: x0}),
      O: o => o === undefined,
      OB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      OC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      OD: x0 => x0.maxTouchPoints,
      OE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      OF: x0 => x0.flags,
      OG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      OH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      OI: x0 => x0.buffer,
      OJ: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      OK: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      OL: o => o.byteLength,
      OM: x0 => x0.ctrlKey,
      ON: x0 => new RelativeOrientationSensor(x0),
      P: (x0,x1) => x0.exec(x1),
      PB: x0 => new Int32Array(x0),
      PC: (x0,x1) => x0.querySelector(x1),
      PD: x0 => x0.platform,
      PE: () => globalThis.window.FinalizationRegistry,
      PF: (a, s) => a.join(s),
      PG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      PH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      PI: x0 => x0.wasmMemory,
      PJ: (x0,x1) => x0.matchMedia(x1),
      PK: (x0,x1,x2) => x0.postMessage(x1,x2),
      PL: () => new FileReader(),
      PM: x0 => x0.isComposing,
      PN: x0 => new AbsoluteOrientationSensor(x0),
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      QC: (x0,x1) => x0.item(x1),
      QD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      QE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      QF: (x0,x1) => x0.error(x1),
      QG: o => Object.keys(o),
      QH: (x0,x1) => x0.dispatchEvent(x1),
      QI: () => globalThis.window._flutter_skwasmInstance,
      QJ: x0 => x0.maxTouchPoints,
      QK: x0 => x0.close(),
      QL: (x0,x1) => x0.readAsArrayBuffer(x1),
      QM: x0 => x0.code,
      QN: x0 => x0.enumerateDevices(),
      R: o => o,
      RB: x0 => new Uint32Array(x0),
      RC: x0 => x0.length,
      RD: Date.now,
      RE: x0 => new window.FinalizationRegistry(x0),
      RF: () => globalThis.console,
      RG: x0 => x0.state,
      RH: (x0,x1) => x0.createEvent(x1),
      RI: () => new TextDecoder(),
      RJ: x0 => x0.matches,
      RK: x0 => x0.videoHeight,
      RL: x0 => x0.result,
      RM: x0 => x0.repeat,
      RN: x0 => x0.label,
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: x0 => new Float32Array(x0),
      SC: (x0,x1) => x0.querySelectorAll(x1),
      SD: (x0,x1) => x0.contains(x1),
      SE: (x0,x1) => x0.unregister(x1),
      SF: s => s.trimRight(),
      SG: x0 => x0.hash,
      SH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      SI: (map, o, v) => map.set(o, v),
      SJ: x0 => x0.getVideoTracks(),
      SK: x0 => x0.videoWidth,
      SL: () => new XMLHttpRequest(),
      SM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SN: (o) => Array.isArray(o) || o instanceof Array,
      T: o => o instanceof RegExp,
      TB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      TC: (x0,x1) => x0.getAttribute(x1),
      TD: (decoder, codeUnits) => decoder.decode(codeUnits),
      TE: x0 => x0.preventDefault(),
      TF: x0 => x0.blur(),
      TG: x0 => x0.state,
      TH: x0 => x0.readText(),
      TI: (map, o) => map.get(o),
      TJ: x0 => x0.getSettings(),
      TK: (x0,x1) => { x0.onmessage = x1 },
      TL: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      TM: x0 => globalThis.Wakelock.toggle(x0),
      TN: x0 => x0.facingMode,
      U: (string, times) => string.repeat(times),
      UB: x0 => new Float64Array(x0),
      UC: x0 => x0.remove(),
      UD: () => new TextDecoder("utf-8", {fatal: true}),
      UE: x0 => x0.parent,
      UF: x0 => x0.button,
      UG: (x0,x1) => x0.go(x1),
      UH: x0 => x0.clipboard,
      UI: () => new WeakMap(),
      UJ: x0 => x0.deviceId,
      UK: x0 => ({zoom: x0}),
      UL: x0 => x0.send(),
      UM: (x0,x1) => x0.appendChild(x1),
      UN: x0 => x0.deviceId,
      V: o => o,
      VB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      VC: (x0,x1) => x0.appendChild(x1),
      VD: () => new TextDecoder("utf-8", {fatal: false}),
      VE: x0 => x0.timeStamp,
      VF: (x0,x1) => x0.prepend(x1),
      VG: (x0,x1) => x0.querySelectorAll(x1),
      VH: (x0,x1) => x0.writeText(x1),
      VI: x0 => x0.debugSkipFontRetryDelay,
      VJ: x0 => x0.label,
      VK: (x0,x1) => x0.applyConstraints(x1),
      VL: x0 => x0.type,
      VM: x0 => x0.id,
      VN: x0 => x0.kind,
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: x0 => new ArrayBuffer(x0),
      WC: (x0,x1) => x0.append(x1),
      WD: (a, i, v) => a[i] = v,
      WE: (x0,x1) => x0.hasAttribute(x1),
      WF: x0 => x0.parentElement,
      WG: (x0,x1) => x0.requestAnimationFrame(x1),
      WH: x0 => x0.unlock(),
      WI: (x0,x1,x2) => x0.set(x1,x2),
      WJ: (x0,x1) => x0.getUserMedia(x1),
      WK: x0 => x0.getSupportedConstraints(),
      WL: x0 => x0.response,
      WM: (x0,x1) => { x0.id = x1 },
      WN: x0 => x0.extraAssets,
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      XC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      XD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      XE: x0 => x0.type,
      XF: x0 => x0.innerHeight,
      XG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      XH: (x0,x1) => x0.lock(x1),
      XI: x0 => x0.fontFallbackBaseUrl,
      XJ: x0 => x0.name,
      XK: x0 => x0.getCapabilities(),
      XL: (x0,x1) => { x0.responseType = x1 },
      XM: (x0,x1) => { x0.src = x1 },
      XN: x0 => x0.fontManifest,
      Y: x0 => x0.unicode,
      YB: (x0,x1,x2) => new DataView(x0,x1,x2),
      YC: x0 => x0.style,
      YD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      YE: (x0,x1) => x0.getModifierState(x1),
      YF: x0 => x0.innerWidth,
      YG: x0 => x0.now(),
      YH: x0 => x0.orientation,
      YI: (handle) => clearInterval(handle),
      YJ: (x0,x1) => ({video: x0,audio: x1}),
      YK: x0 => x0.max,
      YL: x0 => x0.vendor,
      YM: (x0,x1) => { x0.async = x1 },
      YN: x0 => x0.assetManifest,
      Z: x0 => x0.ignoreCase,
      ZB: (o, p) => o[p],
      ZC: x0 => x0.debugShowSemanticsNodes,
      ZD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      ZE: x0 => x0.buttons,
      ZF: x0 => x0.height,
      ZG: x0 => x0.performance,
      ZH: (x0,x1) => { x0.title = x1 },
      ZI: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      ZJ: x0 => x0.mediaDevices,
      ZK: x0 => x0.min,
      ZL: (x0,x1) => x0.getRandomValues(x1),
      ZM: (x0,x1) => { x0.charset = x1 },
      ZN: x0 => x0.buildConfig,
      a: x0 => x0.multiline,
      aB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      aC: (x0,x1) => x0.warn(x1),
      aD: (s) => +s,
      aE: x0 => x0.ctrlKey,
      aF: x0 => x0.width,
      aG: (d, digits) => d.toFixed(digits),
      aH: (x0,x1) => x0.vibrate(x1),
      aI: () => Date.now(),
      aJ: x0 => x0.message,
      aK: x0 => x0.zoom,
      aL: () => globalThis.crypto,
      aM: (x0,x1) => { x0.type = x1 },
      aN: x0 => x0.length,
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      bC: x0 => x0.console,
      bD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      bE: x0 => x0.getBoundingClientRect(),
      bF: x0 => x0.clientHeight,
      bG: x0 => x0.maxHeight,
      bH: x0 => x0.arrayBuffer(),
      bI: x0 => new WeakRef(x0),
      bJ: x0 => x0.height,
      bK: x0 => x0.zoom,
      bL: l => new DataView(new ArrayBuffer(l)),
      bM: (x0,x1) => x0.querySelector(x1),
      bN: x0 => x0.getReader(),
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.byteOffset,
      cC: () => globalThis.window,
      cD: s => s.trim(),
      cE: x0 => x0.y,
      cF: x0 => x0.clientWidth,
      cG: x0 => x0.maxWidth,
      cH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      cI: x0 => x0.deref(),
      cJ: x0 => x0.width,
      cK: x0 => x0.terminate(),
      cL: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      cM: x0 => x0.head,
      cN: x0 => x0.value,
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: o => o.buffer,
      dC: (o, c) => o instanceof c,
      dD: x0 => x0.classList,
      dE: x0 => x0.x,
      dF: x0 => x0.isConnected,
      dG: x0 => x0.minHeight,
      dH: x0 => x0.status,
      dI: () => globalThis.WeakRef,
      dJ: x0 => x0.srcObject,
      dK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dL: x0 => x0.arrayBuffer(),
      dM: (x0,x1) => x0.canShare(x1),
      dN: x0 => x0.done,
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: Function.prototype.call.bind(DataView.prototype.getUint8),
      eC: (string, token) => string.split(token),
      eD: x0 => x0.relatedTarget,
      eE: x0 => x0.top,
      eF: x0 => x0.head,
      eG: x0 => x0.minWidth,
      eH: (x0,x1) => x0.fetch(x1),
      eI: (a, i) => a.splice(i, 1),
      eJ: x0 => x0.play(),
      eK: x0 => x0.requestPermission,
      eL: (x0,x1) => x0.transferFromImageBitmap(x1),
      eM: (x0,x1) => x0.share(x1),
      eN: x0 => x0.read(),
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o) => new DataView(b, o),
      fC: o => o instanceof Array,
      fD: x0 => x0.hasFocus(),
      fE: x0 => x0.left,
      fF: (x0,x1) => { x0.content = x1 },
      fG: (x0,x1) => x0.removeProperty(x1),
      fH: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      fI: a => a.pop(),
      fJ: (x0,x1) => { x0.srcObject = x1 },
      fK: () => globalThis.Notification.requestPermission(),
      fL: x0 => x0.rasterEndMilliseconds,
      fM: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      fN: x0 => x0.body,
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: (b, o, l) => new DataView(b, o, l),
      gC: (a, i) => a[i],
      gD: x0 => x0.shiftKey,
      gE: x0 => x0.scrollTop,
      gF: (x0,x1) => { x0.name = x1 },
      gG: (x0,x1) => x0.add(x1),
      gH: x0 => x0.history,
      gI: (x0,x1,x2) => x0.insertBefore(x1,x2),
      gJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      gK: x0 => x0.close(),
      gL: x0 => x0.rasterStartMilliseconds,
      gM: x0 => x0.click(),
      gN: x0 => x0.assetBase,
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      hC: a => a.length,
      hD: x0 => x0.body,
      hE: x0 => x0.offsetTop,
      hF: (x0,x1) => x0.removeChild(x1),
      hG: x0 => x0.data,
      hH: x0 => x0.location,
      hI: x0 => x0.id,
      hJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hK: (o, p, v) => o[p] = v,
      hL: x0 => x0.imageBitmaps,
      hM: x0 => x0.remove(),
      hN: x0 => x0.loader,
      i: x0 => new Promise(x0),
      iB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      iC: x0 => x0.userAgent,
      iD: x0 => x0.visibilityState,
      iE: x0 => x0.scrollLeft,
      iF: x0 => x0.firstChild,
      iG: (x0,x1) => x0.removeAttribute(x1),
      iH: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iI: x0 => x0.offsetHeight,
      iJ: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      iK: x0 => x0.height,
      iL: (x0,x1) => { x0.height = x1 },
      iM: (o, a) => o + a,
      iN: () => globalThis._flutter,
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      jC: x0 => x0.navigator,
      jD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      jE: x0 => x0.offsetLeft,
      jF: x0 => x0.viewConstraints,
      jG: (x0,x1) => { x0.value = x1 },
      jH: (x0,x1) => { x0.onmessage = x1 },
      jI: x0 => x0.offsetWidth,
      jJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jK: x0 => x0.width,
      jL: (x0,x1) => { x0.width = x1 },
      jM: x0 => x0.children,
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: (t, s) => t.set(s),
      kC: Function.prototype.call.bind(String.prototype.toLowerCase),
      kD: x0 => x0.disconnect(),
      kE: x0 => x0.offsetParent,
      kF: x0 => x0.hostElement,
      kG: (x0,x1) => { x0.value = x1 },
      kH: x0 => x0.payload,
      kI: x0 => x0.stopPropagation(),
      kJ: x0 => x0.message,
      kK: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      kL: x0 => x0.convertToBlob(),
      kM: x0 => x0.body,
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      lC: Object.is,
      lD: x0 => new Intl.Locale(x0),
      lE: x0 => x0.offsetY,
      lF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lG: x0 => x0.value,
      lH: x0 => x0.reply,
      lI: x0 => x0.disabled,
      lJ: x0 => x0.code,
      lK: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      lL: (x0,x1,x2) => new ImageData(x0,x1,x2),
      lM: (x0,x1) => { x0.download = x1 },
      m: o => [o],
      mB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      mC: x0 => x0.vendor,
      mD: x0 => x0.region,
      mE: x0 => x0.offsetX,
      mF: x0 => ({runApp: x0}),
      mG: x0 => x0.selectionDirection,
      mH: x0 => x0.id,
      mI: (x0,x1) => { x0.min = x1 },
      mJ: x0 => x0.error,
      mK: (x0,x1) => x0.createImageBitmap(x1),
      mL: (x0,x1) => x0.getContext(x1),
      mM: (x0,x1) => { x0.display = x1 },
      n: (o0, o1) => [o0, o1],
      nB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      nC: (x0,x1) => x0.createTextNode(x1),
      nD: x0 => x0.script,
      nE: (x0,x1) => x0[x1],
      nF: (x0,x1,x2) => x0.setItem(x1,x2),
      nG: x0 => x0.selectionStart,
      nH: x0 => x0.action,
      nI: (x0,x1) => { x0.max = x1 },
      nJ: (x0,x1,x2) => x0.setProperty(x1,x2),
      nK: x0 => new Blob(x0),
      nL: (x0,x1) => new OffscreenCanvas(x0,x1),
      nM: (x0,x1) => { x0.href = x1 },
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: Function.prototype.call.bind(DataView.prototype.getUint32),
      oC: (x0,x1) => { x0.id = x1 },
      oD: x0 => x0.language,
      oE: (o, p, r) => o.replace(p, () => r),
      oF: x0 => x0.localStorage,
      oG: x0 => x0.selectionEnd,
      oH: (o, t) => typeof o === t,
      oI: (x0,x1) => { x0.disabled = x1 },
      oJ: (x0,x1) => x0.append(x1),
      oK: x0 => x0.close(),
      oL: x0 => x0.allocationSize(),
      oM: x0 => ({files: x0}),
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      pC: (x0,x1) => { x0.nonce = x1 },
      pD: x0 => x0.languages,
      pE: (o, p, r) => o.replaceAll(p, () => r),
      pF: () => globalThis.window,
      pG: x0 => x0.value,
      pH: (o) => {
        const typeofValue = typeof o;
        return (typeofValue === 'object') ||
            typeofValue === 'function';
      },
      pI: (x0,x1) => { x0.scrollLeft = x1 },
      pJ: (x0,x1,x2) => x0.setAttribute(x1,x2),
      pK: x0 => x0.naturalHeight,
      pL: (x0,x1) => x0.copyTo(x1),
      pM: () => ({}),
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: Function.prototype.call.bind(DataView.prototype.getInt32),
      qC: x0 => x0.nonce,
      qD: (x0,x1) => x0.observe(x1),
      qE: x0 => x0.deltaMode,
      qF: (x0,x1,x2) => x0.showNotification(x1,x2),
      qG: x0 => x0.selectionDirection,
      qH: x0 => x0.data,
      qI: (x0,x1) => { x0.spellcheck = x1 },
      qJ: (x0,x1) => { x0.objectFit = x1 },
      qK: x0 => x0.naturalWidth,
      qL: (x0,x1) => { x0.height = x1 },
      qM: (x0,x1,x2) => new File(x0,x1,x2),
      r: (o, p) => o[p],
      rB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      rC: () => globalThis.window.flutterConfiguration,
      rD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      rE: x0 => x0.deltaY,
      rF: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10,x11,x12) => ({dir: x0,lang: x1,body: x2,tag: x3,image: x4,icon: x5,badge: x6,timestamp: x7,renotify: x8,silent: x9,requireInteraction: x10,data: x11,actions: x12}),
      rG: x0 => x0.selectionStart,
      rH: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      rI: (x0,x1) => { x0.disabled = x1 },
      rJ: (x0,x1) => { x0.height = x1 },
      rK: (x0,x1) => { x0.src = x1 },
      rL: (x0,x1) => { x0.width = x1 },
      rM: (x0,x1) => { x0.type = x1 },
      s: () => globalThis,
      sB: o => o instanceof Uint16Array,
      sC: (x0,x1) => x0.attachShadow(x1),
      sD: x0 => new ResizeObserver(x0),
      sE: x0 => x0.deltaX,
      sF: (x0,x1) => x0.register(x1),
      sG: x0 => x0.selectionEnd,
      sH: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      sI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      sJ: (x0,x1) => { x0.width = x1 },
      sK: x0 => x0.displayHeight,
      sL: (x0,x1) => x0.toDataURL(x1),
      sM: x0 => x0.userAgent,
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: Function.prototype.call.bind(DataView.prototype.getUint16),
      tC: (x0,x1) => x0.createElement(x1),
      tD: (x0,x1) => x0.getPropertyValue(x1),
      tE: x0 => x0.wheelDeltaY,
      tF: () => typeof dartUseDateNowForTicks !== "undefined",
      tG: (x0,x1) => { x0.name = x1 },
      tH: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      tI: (a, s, e) => a.slice(s, e),
      tJ: (x0,x1) => { x0.pointerEvents = x1 },
      tK: x0 => x0.displayWidth,
      tL: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      tM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: o => o instanceof Int16Array,
      uC: x0 => x0.scale,
      uD: x0 => globalThis.parseFloat(x0),
      uE: x0 => x0.wheelDeltaX,
      uF: () => Date.now(),
      uG: (x0,x1) => { x0.placeholder = x1 },
      uH: x0 => new Uint8Array(x0),
      uI: (x0,x1,x2) => x0.addEventListener(x1,x2),
      uJ: (x0,x1) => { x0.transformOrigin = x1 },
      uK: x0 => x0.duration,
      uL: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      uM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: Function.prototype.call.bind(DataView.prototype.getInt16),
      vC: x0 => x0.visualViewport,
      vD: (x0,x1) => x0.getComputedStyle(x1),
      vE: x0 => x0.bottom,
      vF: () => 1000 * performance.now(),
      vG: (x0,x1) => { x0.autocomplete = x1 },
      vH: (x0,x1,x2) => x0.slice(x1,x2),
      vI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vJ: (x0,x1) => { x0.transform = x1 },
      vK: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      vL: (x0,x1) => x0.getContext(x1),
      vM: (x0,x1,x2) => ({enableHighAccuracy: x0,timeout: x1,maximumAge: x2}),
      w: (l, r) => l === r,
      wB: o => o instanceof Uint8ClampedArray,
      wC: x0 => x0.devicePixelRatio,
      wD: x0 => x0.documentElement,
      wE: x0 => x0.right,
      wF: x0 => x0.state,
      wG: (x0,x1) => { x0.type = x1 },
      wH: (x0,x1) => x0.decode(x1),
      wI: x0 => x0.z,
      wJ: x0 => x0.facingMode,
      wK: (x0,x1) => x0.decode(x1),
      wL: x0 => x0.format,
      wM: (x0,x1,x2,x3) => x0.getCurrentPosition(x1,x2,x3),
      x: x0 => x0.random(),
      xB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      xC: x0 => x0.height,
      xD: x0 => x0.computedStyleMap(),
      xE: x0 => x0.clientY,
      xF: x0 => x0.serviceWorker,
      xG: (x0,x1) => { x0.name = x1 },
      xH: (x0,x1) => x0.adoptText(x1),
      xI: x0 => x0.y,
      xJ: (x0,x1) => { x0.muted = x1 },
      xK: x0 => x0.image,
      xL: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      xM: x0 => x0.message,
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setInt32),
      yC: x0 => x0.width,
      yD: (x0,x1) => x0.get(x1),
      yE: x0 => x0.clientX,
      yF: x0 => x0.navigator,
      yG: (x0,x1) => { x0.placeholder = x1 },
      yH: x0 => x0.first(),
      yI: x0 => x0.x,
      yJ: (x0,x1) => { x0.autoplay = x1 },
      yK: x0 => x0.close(),
      yL: x0 => x0.data,
      yM: x0 => x0.code,
      z: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zB: Function.prototype.call.bind(DataView.prototype.setUint32),
      zC: x0 => x0.screen,
      zD: (o, p) => p in o,
      zE: x0 => x0.changedTouches,
      zF: x0 => x0.waiting,
      zG: (x0,x1) => { x0.scrollTop = x1 },
      zH: x0 => x0.next(),
      zI: x0 => x0.accelerationIncludingGravity,
      zJ: x0 => x0.style,
      zK: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      zL: (x0,x1) => x0.dispatchEvent(x1),
      zM: x0 => x0.speed,

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
