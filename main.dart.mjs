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
      AC: Function.prototype.call.bind(DataView.prototype.setUint16),
      AD: x0 => x0.tabIndex,
      AE: x0 => x0.matches,
      AF: x0 => x0.touches,
      AG: () => globalThis.Notification.permission,
      AH: (x0,x1) => { x0.tabIndex = x1 },
      AI: x0 => x0.index,
      AJ: x0 => x0.rotationRate,
      AK: x0 => new Event(x0),
      AL: x0 => x0.zoom,
      AM: (o, p, v) => o[p] = v,
      AN: x0 => x0.head,
      AO: x0 => x0.value,
      B: s => printToConsole(s),
      BB: () => globalThis.document,
      BC: Function.prototype.call.bind(DataView.prototype.setUint8),
      BD: (x0,x1) => x0.contains(x1),
      BE: (x0,x1) => x0.matchMedia(x1),
      BF: x0 => x0.pressure,
      BG: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      BH: (x0,x1) => { x0.action = x1 },
      BI: x0 => x0.next(),
      BJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      BK: x0 => x0.type,
      BL: x0 => x0.zoom,
      BM: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      BN: (x0,x1) => x0.canShare(x1),
      BO: x0 => x0.done,
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setInt8),
      CD: x0 => x0.activeElement,
      CE: x0 => x0.matches,
      CF: x0 => x0.tiltY,
      CG: x0 => x0.history,
      CH: (x0,x1) => { x0.method = x1 },
      CI: x0 => x0.value,
      CJ: x0 => x0.gamma,
      CK: x0 => x0.orientation,
      CL: () => globalThis.Notification.requestPermission(),
      CM: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      CN: (x0,x1) => x0.share(x1),
      CO: x0 => x0.read(),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.getInt8),
      DD: x0 => x0.parentNode,
      DE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      DF: x0 => x0.tiltX,
      DG: x0 => x0.search,
      DH: (x0,x1) => { x0.noValidate = x1 },
      DI: x0 => x0.done,
      DJ: x0 => x0.beta,
      DK: x0 => x0.load(),
      DL: (x0,x1) => x0.querySelectorAll(x1),
      DM: (x0,x1) => x0.createImageBitmap(x1),
      DN: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      DO: x0 => x0.body,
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
      EC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      ED: x0 => x0.tagName,
      EE: f => f.dartFunction,
      EF: x0 => x0.pointerType,
      EG: x0 => x0.location,
      EH: x0 => x0.click(),
      EI: (o, m, a) => o[m].apply(o, a),
      EJ: x0 => x0.alpha,
      EK: x0 => x0.getTracks(),
      EL: (x0,x1) => x0.item(x1),
      EM: x0 => new Blob(x0),
      EN: x0 => x0.click(),
      EO: x0 => x0.assetBase,
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      FD: x0 => x0.target,
      FE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FF: x0 => x0.pointerId,
      FG: x0 => x0.pathname,
      FH: (x0,x1) => x0.getElementsByClassName(x1),
      FI: x0 => x0.iterator,
      FJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      FK: x0 => x0.stop(),
      FL: (x0,x1) => { x0.filter = x1 },
      FM: x0 => x0.close(),
      FN: x0 => x0.remove(),
      FO: x0 => x0.loader,
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.clientY,
      GE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      GF: x0 => x0.getCoalescedEvents(),
      GG: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      GH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      GI: () => globalThis.Symbol,
      GJ: x0 => x0.absolute,
      GK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      GL: x0 => x0.length,
      GM: (x0,x1) => { x0.src = x1 },
      GN: (o, a) => o + a,
      GO: () => globalThis._flutter,
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.clientX,
      HE: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      HF: s => s.trimLeft(),
      HG: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      HH: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      HI: (x0,x1) => new Intl.Segmenter(x0,x1),
      HJ: x0 => x0.webkitCompassAccuracy,
      HK: x0 => x0.now(),
      HL: x0 => globalThis.URL.createObjectURL(x0),
      HM: x0 => x0.duration,
      HN: x0 => x0.children,
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      ID: (x0,x1,x2) => x0.addEventListener(x1,x2),
      IE: (o, i) => o[i],
      IF: s => s.toUpperCase(),
      IG: o => Object.keys(o),
      IH: (x0,x1) => x0.dispatchEvent(x1),
      II: x0 => x0.Segmenter,
      IJ: x0 => x0.webkitCompassHeading,
      IK: (x0,x1) => x0.cancelAnimationFrame(x1),
      IL: o => o.byteLength,
      IM: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      IN: x0 => x0.body,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      JD: (x0,x1,x2) => x0.setAttribute(x1,x2),
      JE: o => o.length,
      JF: (x0,x1) => x0.test(x1),
      JG: x0 => x0.state,
      JH: (x0,x1) => x0.createEvent(x1),
      JI: x0 => x0.buffer,
      JJ: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      JK: (x0,x1) => x0.requestAnimationFrame(x1),
      JL: () => new FileReader(),
      JM: (x0,x1) => x0.decode(x1),
      JN: (x0,x1) => { x0.download = x1 },
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      KD: (x0,x1) => x0.closest(x1),
      KE: o => {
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
      KF: x0 => x0.length,
      KG: x0 => x0.hash,
      KH: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      KI: x0 => x0.wasmMemory,
      KJ: (x0,x1) => x0.matchMedia(x1),
      KK: x0 => ({format: x0}),
      KL: (x0,x1) => x0.readAsArrayBuffer(x1),
      KM: x0 => x0.image,
      KN: (x0,x1) => { x0.display = x1 },
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      LD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      LE: x0 => x0.language,
      LF: x0 => x0.pop(),
      LG: x0 => x0.state,
      LH: x0 => x0.readText(),
      LI: () => globalThis.window._flutter_skwasmInstance,
      LJ: x0 => x0.maxTouchPoints,
      LK: x0 => x0.data,
      LL: x0 => x0.result,
      LM: x0 => x0.close(),
      LN: (x0,x1) => { x0.href = x1 },
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      MD: (handle) => clearTimeout(handle),
      ME: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      MF: x0 => x0.flags,
      MG: (x0,x1) => x0.go(x1),
      MH: x0 => x0.clipboard,
      MI: () => new TextDecoder(),
      MJ: x0 => x0.matches,
      MK: (x0,x1,x2) => x0.getContext(x1,x2),
      ML: () => new XMLHttpRequest(),
      MM: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      MN: x0 => ({files: x0}),
      N: o => String(o),
      NB: x0 => new Uint16Array(x0),
      NC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      ND: x0 => x0.maxTouchPoints,
      NE: () => globalThis.window.FinalizationRegistry,
      NF: (a, s) => a.join(s),
      NG: (x0,x1) => x0.querySelectorAll(x1),
      NH: (x0,x1) => x0.writeText(x1),
      NI: (map, o, v) => map.set(o, v),
      NJ: x0 => x0.getVideoTracks(),
      NK: (x0,x1,x2,x3,x4,x5) => x0.getImageData(x1,x2,x3,x4,x5),
      NL: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      NM: x0 => new window.ImageDecoder(x0),
      NN: () => ({}),
      O: o => o === undefined,
      OB: x0 => new Int32Array(x0),
      OC: (x0,x1) => x0.querySelector(x1),
      OD: x0 => x0.platform,
      OE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      OF: (x0,x1) => x0.error(x1),
      OG: (x0,x1) => x0.requestAnimationFrame(x1),
      OH: x0 => x0.unlock(),
      OI: (map, o) => map.get(o),
      OJ: x0 => x0.getSettings(),
      OK: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      OL: x0 => x0.send(),
      OM: x0 => x0.name,
      ON: (x0,x1,x2) => new File(x0,x1,x2),
      P: (x0,x1) => x0.exec(x1),
      PB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      PC: (x0,x1) => x0.item(x1),
      PD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      PE: x0 => new window.FinalizationRegistry(x0),
      PF: () => globalThis.console,
      PG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PH: (x0,x1) => x0.lock(x1),
      PI: () => new WeakMap(),
      PJ: x0 => x0.deviceId,
      PK: x0 => x0.height,
      PL: x0 => x0.type,
      PM: x0 => x0.repetitionCount,
      PN: (x0,x1) => { x0.type = x1 },
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: x0 => new Uint32Array(x0),
      QC: x0 => x0.length,
      QD: Date.now,
      QE: (x0,x1) => x0.unregister(x1),
      QF: s => s.trimRight(),
      QG: x0 => x0.now(),
      QH: x0 => x0.orientation,
      QI: x0 => x0.debugSkipFontRetryDelay,
      QJ: x0 => x0.label,
      QK: x0 => x0.width,
      QL: x0 => x0.response,
      QM: x0 => x0.frameCount,
      QN: x0 => x0.userAgent,
      R: o => o,
      RB: x0 => new Float32Array(x0),
      RC: (x0,x1) => x0.querySelectorAll(x1),
      RD: (x0,x1) => x0.contains(x1),
      RE: x0 => x0.preventDefault(),
      RF: x0 => x0.blur(),
      RG: x0 => x0.performance,
      RH: (x0,x1) => x0.querySelector(x1),
      RI: (x0,x1,x2) => x0.set(x1,x2),
      RJ: (x0,x1) => x0.getUserMedia(x1),
      RK: (x0,x1) => { x0.width = x1 },
      RL: (x0,x1) => { x0.responseType = x1 },
      RM: x0 => x0.selectedTrack,
      RN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      SC: (x0,x1) => x0.getAttribute(x1),
      SD: (decoder, codeUnits) => decoder.decode(codeUnits),
      SE: x0 => x0.parent,
      SF: x0 => x0.button,
      SG: (d, digits) => d.toFixed(digits),
      SH: (x0,x1) => { x0.title = x1 },
      SI: x0 => x0.fontFallbackBaseUrl,
      SJ: x0 => x0.name,
      SK: (x0,x1) => { x0.height = x1 },
      SL: x0 => x0.vendor,
      SM: x0 => x0.completed,
      SN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      T: o => o instanceof RegExp,
      TB: x0 => new Float64Array(x0),
      TC: x0 => x0.remove(),
      TD: () => new TextDecoder("utf-8", {fatal: true}),
      TE: x0 => x0.timeStamp,
      TF: (x0,x1) => x0.prepend(x1),
      TG: x0 => x0.maxHeight,
      TH: (x0,x1) => x0.vibrate(x1),
      TI: (handle) => clearInterval(handle),
      TJ: (x0,x1) => ({video: x0,audio: x1}),
      TK: (x0,x1) => new OffscreenCanvas(x0,x1),
      TL: (x0,x1) => x0.getRandomValues(x1),
      TM: x0 => x0.ready,
      TN: (x0,x1,x2) => ({enableHighAccuracy: x0,timeout: x1,maximumAge: x2}),
      U: (string, times) => string.repeat(times),
      UB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      UC: (x0,x1) => x0.appendChild(x1),
      UD: () => new TextDecoder("utf-8", {fatal: false}),
      UE: (x0,x1) => x0.hasAttribute(x1),
      UF: x0 => x0.parentElement,
      UG: x0 => x0.maxWidth,
      UH: x0 => x0.arrayBuffer(),
      UI: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      UJ: x0 => x0.mediaDevices,
      UK: (x0,x1,x2) => x0.getContext(x1,x2),
      UL: () => globalThis.crypto,
      UM: x0 => x0.tracks,
      UN: (x0,x1,x2,x3) => x0.getCurrentPosition(x1,x2,x3),
      V: o => o,
      VB: x0 => new ArrayBuffer(x0),
      VC: (x0,x1) => x0.append(x1),
      VD: (a, i, v) => a[i] = v,
      VE: x0 => x0.type,
      VF: x0 => x0.innerHeight,
      VG: x0 => x0.minHeight,
      VH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      VI: () => Date.now(),
      VJ: x0 => x0.message,
      VK: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      VL: l => new DataView(new ArrayBuffer(l)),
      VM: () => globalThis.window.ImageDecoder,
      VN: x0 => x0.message,
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      WC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      WD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      WE: (x0,x1) => x0.getModifierState(x1),
      WF: x0 => x0.innerWidth,
      WG: x0 => x0.minWidth,
      WH: x0 => x0.status,
      WI: x0 => new WeakRef(x0),
      WJ: x0 => x0.height,
      WK: (x0,x1,x2,x3,x4,x5) => x0.getImageData(x1,x2,x3,x4,x5),
      WL: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      WM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      WN: x0 => x0.code,
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new DataView(x0,x1,x2),
      XC: x0 => x0.style,
      XD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      XE: x0 => x0.buttons,
      XF: x0 => x0.height,
      XG: (x0,x1) => x0.removeProperty(x1),
      XH: (x0,x1) => x0.fetch(x1),
      XI: x0 => x0.deref(),
      XJ: x0 => x0.width,
      XK: (x0,x1) => { x0.height = x1 },
      XL: x0 => x0.arrayBuffer(),
      XM: x0 => x0.requestPermission,
      XN: x0 => x0.speed,
      Y: x0 => x0.unicode,
      YB: (o, p) => o[p],
      YC: x0 => x0.debugShowSemanticsNodes,
      YD: (s) => +s,
      YE: x0 => x0.ctrlKey,
      YF: x0 => x0.width,
      YG: (x0,x1) => x0.add(x1),
      YH: x0 => x0.content,
      YI: () => globalThis.WeakRef,
      YJ: x0 => x0.srcObject,
      YK: (x0,x1) => { x0.width = x1 },
      YL: (x0,x1) => x0.transferFromImageBitmap(x1),
      YM: (x0,x1) => x0.query(x1),
      YN: x0 => x0.heading,
      Z: x0 => x0.ignoreCase,
      ZB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      ZC: (x0,x1) => x0.warn(x1),
      ZD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      ZE: x0 => x0.getBoundingClientRect(),
      ZF: x0 => x0.clientHeight,
      ZG: x0 => x0.data,
      ZH: x0 => x0.document,
      ZI: (a, i) => a.splice(i, 1),
      ZJ: x0 => x0.play(),
      ZK: x0 => x0.height,
      ZL: x0 => x0.rasterEndMilliseconds,
      ZM: x0 => x0.state,
      ZN: x0 => x0.accuracy,
      a: x0 => x0.multiline,
      aB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      aC: x0 => x0.console,
      aD: s => s.trim(),
      aE: x0 => x0.y,
      aF: x0 => x0.clientWidth,
      aG: (x0,x1) => x0.removeAttribute(x1),
      aH: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      aI: a => a.pop(),
      aJ: (x0,x1) => { x0.srcObject = x1 },
      aK: x0 => x0.width,
      aL: x0 => x0.rasterStartMilliseconds,
      aM: x0 => x0.permissions,
      aN: x0 => x0.altitudeAccuracy,
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: o => o.byteOffset,
      bC: () => globalThis.window,
      bD: x0 => x0.classList,
      bE: x0 => x0.x,
      bF: x0 => x0.isConnected,
      bG: (x0,x1) => { x0.value = x1 },
      bH: x0 => x0.history,
      bI: (x0,x1,x2) => x0.insertBefore(x1,x2),
      bJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      bK: x0 => x0.videoHeight,
      bL: x0 => x0.imageBitmaps,
      bM: (x0,x1) => x0.getItem(x1),
      bN: x0 => x0.altitude,
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.buffer,
      cC: (o, c) => o instanceof c,
      cD: x0 => x0.relatedTarget,
      cE: x0 => x0.top,
      cF: x0 => x0.head,
      cG: (x0,x1) => { x0.value = x1 },
      cH: x0 => x0.location,
      cI: x0 => x0.id,
      cJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      cK: x0 => x0.videoWidth,
      cL: (x0,x1) => { x0.height = x1 },
      cM: (x0,x1) => x0.key(x1),
      cN: x0 => x0.timestamp,
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: Function.prototype.call.bind(DataView.prototype.getUint8),
      dC: (string, token) => string.split(token),
      dD: x0 => x0.hasFocus(),
      dE: x0 => x0.left,
      dF: (x0,x1) => { x0.content = x1 },
      dG: x0 => x0.value,
      dH: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      dI: x0 => x0.offsetHeight,
      dJ: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      dK: x0 => x0.performance,
      dL: (x0,x1) => { x0.width = x1 },
      dM: x0 => x0.length,
      dN: x0 => x0.longitude,
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: (b, o) => new DataView(b, o),
      eC: o => o instanceof Array,
      eD: x0 => x0.shiftKey,
      eE: x0 => x0.scrollTop,
      eF: (x0,x1) => { x0.name = x1 },
      eG: x0 => x0.selectionDirection,
      eH: (x0,x1) => { x0.onmessage = x1 },
      eI: x0 => x0.offsetWidth,
      eJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eK: x0 => ({format: x0}),
      eL: x0 => x0.convertToBlob(),
      eM: x0 => x0.canvasKitMaximumSurfaces,
      eN: x0 => x0.latitude,
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o, l) => new DataView(b, o, l),
      fC: (a, i) => a[i],
      fD: x0 => x0.body,
      fE: x0 => x0.offsetTop,
      fF: (x0,x1) => x0.removeChild(x1),
      fG: x0 => x0.selectionStart,
      fH: x0 => x0.payload,
      fI: x0 => x0.stopPropagation(),
      fJ: x0 => x0.message,
      fK: (x0,x1) => x0.allocationSize(x1),
      fL: (x0,x1,x2) => new ImageData(x0,x1,x2),
      fM: x0 => x0.nextSibling,
      fN: x0 => x0.coords,
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      gC: a => a.length,
      gD: x0 => x0.visibilityState,
      gE: x0 => x0.scrollLeft,
      gF: x0 => x0.firstChild,
      gG: x0 => x0.selectionEnd,
      gH: x0 => x0.reply,
      gI: x0 => x0.disabled,
      gJ: x0 => x0.code,
      gK: x0 => x0.close(),
      gL: (x0,x1) => x0.getContext(x1),
      gM: (x0,x1) => x0.debug(x1),
      gN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      hC: x0 => x0.userAgent,
      hD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      hE: x0 => x0.offsetLeft,
      hF: x0 => x0.viewConstraints,
      hG: x0 => x0.value,
      hH: x0 => x0.id,
      hI: (x0,x1) => { x0.min = x1 },
      hJ: x0 => x0.error,
      hK: x0 => x0.releaseLock(),
      hL: (x0,x1) => new OffscreenCanvas(x0,x1),
      hM: x0 => x0.hostElement,
      hN: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      i: x0 => new Promise(x0),
      iB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      iC: x0 => x0.navigator,
      iD: x0 => x0.disconnect(),
      iE: x0 => x0.offsetParent,
      iF: x0 => x0.hostElement,
      iG: x0 => x0.selectionDirection,
      iH: x0 => x0.action,
      iI: (x0,x1) => { x0.max = x1 },
      iJ: (x0,x1,x2) => x0.setProperty(x1,x2),
      iK: x0 => x0.height,
      iL: x0 => x0.allocationSize(),
      iM: x0 => x0.location,
      iN: (x0,x1,x2,x3) => x0.watchPosition(x1,x2,x3),
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: (t, s) => t.set(s),
      jC: Function.prototype.call.bind(String.prototype.toLowerCase),
      jD: x0 => new Intl.Locale(x0),
      jE: x0 => x0.offsetY,
      jF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jG: x0 => x0.selectionStart,
      jH: (o, t) => typeof o === t,
      jI: (x0,x1) => { x0.disabled = x1 },
      jJ: (x0,x1) => x0.append(x1),
      jK: x0 => x0.width,
      jL: (x0,x1) => x0.copyTo(x1),
      jM: (x0,x1) => x0.getModifierState(x1),
      jN: (x0,x1) => x0.clearWatch(x1),
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      kC: Object.is,
      kD: x0 => x0.region,
      kE: x0 => x0.offsetX,
      kF: x0 => ({runApp: x0}),
      kG: x0 => x0.selectionEnd,
      kH: (o) => {
        const typeofValue = typeof o;
        return (typeofValue === 'object') ||
            typeofValue === 'function';
      },
      kI: (x0,x1) => { x0.scrollLeft = x1 },
      kJ: (x0,x1,x2) => x0.setAttribute(x1,x2),
      kK: x0 => x0.visibleRect,
      kL: (x0,x1) => { x0.height = x1 },
      kM: x0 => x0.metaKey,
      kN: x0 => x0.geolocation,
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      lC: x0 => x0.vendor,
      lD: x0 => x0.script,
      lE: (x0,x1) => x0[x1],
      lF: (x0,x1,x2) => x0.setItem(x1,x2),
      lG: (x0,x1) => { x0.name = x1 },
      lH: x0 => x0.data,
      lI: (x0,x1) => { x0.spellcheck = x1 },
      lJ: (x0,x1) => { x0.objectFit = x1 },
      lK: (x0,x1,x2) => x0.copyTo(x1,x2),
      lL: (x0,x1) => { x0.width = x1 },
      lM: x0 => x0.altKey,
      lN: x0 => ({frequency: x0}),
      m: o => [o],
      mB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      mC: (x0,x1) => x0.createTextNode(x1),
      mD: x0 => x0.language,
      mE: (o, p, r) => o.replace(p, () => r),
      mF: x0 => x0.localStorage,
      mG: (x0,x1) => { x0.placeholder = x1 },
      mH: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      mI: (x0,x1) => { x0.disabled = x1 },
      mJ: (x0,x1) => { x0.height = x1 },
      mK: x0 => x0.stride,
      mL: (x0,x1) => x0.toDataURL(x1),
      mM: x0 => x0.ctrlKey,
      mN: x0 => new RelativeOrientationSensor(x0),
      n: (o0, o1) => [o0, o1],
      nB: Function.prototype.call.bind(DataView.prototype.getUint32),
      nC: (x0,x1) => { x0.id = x1 },
      nD: x0 => x0.languages,
      nE: (o, p, r) => o.replaceAll(p, () => r),
      nF: () => globalThis.window,
      nG: (x0,x1) => { x0.autocomplete = x1 },
      nH: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      nI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      nJ: (x0,x1) => { x0.width = x1 },
      nK: x0 => x0.read(),
      nL: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      nM: x0 => x0.isComposing,
      nN: x0 => new AbsoluteOrientationSensor(x0),
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      oC: (x0,x1) => { x0.nonce = x1 },
      oD: (x0,x1) => x0.observe(x1),
      oE: x0 => x0.deltaMode,
      oF: (x0,x1,x2) => x0.showNotification(x1,x2),
      oG: (x0,x1) => { x0.type = x1 },
      oH: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      oI: (a, s, e) => a.slice(s, e),
      oJ: (x0,x1) => { x0.pointerEvents = x1 },
      oK: x0 => x0.value,
      oL: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      oM: x0 => x0.code,
      oN: x0 => x0.enumerateDevices(),
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: Function.prototype.call.bind(DataView.prototype.getInt32),
      pC: x0 => x0.nonce,
      pD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      pE: x0 => x0.deltaY,
      pF: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9,x10,x11,x12) => ({dir: x0,lang: x1,body: x2,tag: x3,image: x4,icon: x5,badge: x6,timestamp: x7,renotify: x8,silent: x9,requireInteraction: x10,data: x11,actions: x12}),
      pG: (x0,x1) => { x0.name = x1 },
      pH: x0 => new Uint8Array(x0),
      pI: (x0,x1,x2) => x0.addEventListener(x1,x2),
      pJ: (x0,x1) => { x0.transformOrigin = x1 },
      pK: x0 => x0.done,
      pL: (x0,x1) => x0.getContext(x1),
      pM: x0 => x0.repeat,
      pN: x0 => x0.label,
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      qC: () => globalThis.window.flutterConfiguration,
      qD: x0 => new ResizeObserver(x0),
      qE: x0 => x0.deltaX,
      qF: (x0,x1) => x0.register(x1),
      qG: (x0,x1) => { x0.placeholder = x1 },
      qH: (x0,x1,x2) => x0.slice(x1,x2),
      qI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qJ: (x0,x1) => { x0.transform = x1 },
      qK: (x0,x1) => ({track: x0,maxBufferSize: x1}),
      qL: x0 => x0.displayHeight,
      qM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      qN: (o) => Array.isArray(o) || o instanceof Array,
      r: (o, p) => o[p],
      rB: o => o instanceof Uint16Array,
      rC: (x0,x1) => x0.attachShadow(x1),
      rD: (x0,x1) => x0.getPropertyValue(x1),
      rE: x0 => x0.wheelDeltaY,
      rF: () => typeof dartUseDateNowForTicks !== "undefined",
      rG: (x0,x1) => { x0.scrollTop = x1 },
      rH: (x0,x1) => x0.decode(x1),
      rI: x0 => x0.z,
      rJ: x0 => x0.facingMode,
      rK: x0 => new MediaStreamTrackProcessor(x0),
      rL: x0 => x0.format,
      rM: x0 => globalThis.Wakelock.toggle(x0),
      rN: x0 => x0.facingMode,
      s: () => globalThis,
      sB: Function.prototype.call.bind(DataView.prototype.getUint16),
      sC: (x0,x1) => x0.createElement(x1),
      sD: x0 => globalThis.parseFloat(x0),
      sE: x0 => x0.wheelDeltaX,
      sF: () => Date.now(),
      sG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      sH: (x0,x1) => x0.adoptText(x1),
      sI: x0 => x0.y,
      sJ: (x0,x1) => { x0.muted = x1 },
      sK: x0 => x0.getReader(),
      sL: x0 => x0.height,
      sM: (x0,x1) => x0.appendChild(x1),
      sN: x0 => x0.deviceId,
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: o => o instanceof Int16Array,
      tC: x0 => x0.scale,
      tD: (x0,x1) => x0.getComputedStyle(x1),
      tE: x0 => x0.bottom,
      tF: () => 1000 * performance.now(),
      tG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      tH: x0 => x0.first(),
      tI: x0 => x0.x,
      tJ: (x0,x1) => { x0.autoplay = x1 },
      tK: x0 => x0.readable,
      tL: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      tM: x0 => x0.id,
      tN: x0 => x0.kind,
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: Function.prototype.call.bind(DataView.prototype.getInt16),
      uC: x0 => x0.visualViewport,
      uD: x0 => x0.documentElement,
      uE: x0 => x0.right,
      uF: x0 => x0.state,
      uG: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      uH: x0 => x0.next(),
      uI: x0 => x0.accelerationIncludingGravity,
      uJ: x0 => x0.style,
      uK: x0 => ({zoom: x0}),
      uL: x0 => x0.data,
      uM: (x0,x1) => { x0.id = x1 },
      uN: x0 => x0.extraAssets,
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: o => o instanceof Uint8ClampedArray,
      vC: x0 => x0.devicePixelRatio,
      vD: x0 => x0.computedStyleMap(),
      vE: x0 => x0.clientY,
      vF: x0 => x0.serviceWorker,
      vG: x0 => x0.keyCode,
      vH: x0 => x0.current(),
      vI: x0 => x0.angle,
      vJ: (x0,x1) => x0.createElement(x1),
      vK: (x0,x1) => x0.applyConstraints(x1),
      vL: x0 => x0.naturalHeight,
      vM: (x0,x1) => { x0.src = x1 },
      vN: x0 => x0.fontManifest,
      w: (l, r) => l === r,
      wB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      wC: x0 => x0.height,
      wD: (x0,x1) => x0.get(x1),
      wE: x0 => x0.clientX,
      wF: x0 => x0.navigator,
      wG: (x0,x1) => x0.scrollIntoView(x1),
      wH: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      wI: x0 => x0.screen,
      wJ: () => globalThis.document,
      wK: x0 => x0.getSupportedConstraints(),
      wL: x0 => x0.naturalWidth,
      wM: (x0,x1) => { x0.async = x1 },
      wN: x0 => x0.assetManifest,
      x: x0 => x0.random(),
      xB: Function.prototype.call.bind(DataView.prototype.setInt32),
      xC: x0 => x0.width,
      xD: (o, p) => p in o,
      xE: x0 => x0.changedTouches,
      xF: x0 => x0.waiting,
      xG: x0 => x0.multiViewEnabled,
      xH: x0 => x0.v8BreakIterator,
      xI: x0 => x0.gamma,
      xJ: x0 => ({type: x0}),
      xK: x0 => x0.getCapabilities(),
      xL: x0 => x0.displayWidth,
      xM: (x0,x1) => { x0.charset = x1 },
      xN: x0 => x0.buildConfig,
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setUint32),
      yC: x0 => x0.screen,
      yD: (x0,x1) => { x0.textContent = x1 },
      yE: x0 => x0.key,
      yF: x0 => x0.installing,
      yG: (x0,x1) => x0.replaceWith(x1),
      yH: () => globalThis.Intl,
      yI: x0 => x0.beta,
      yJ: (x0,x1) => new Blob(x0,x1),
      yK: x0 => x0.max,
      yL: x0 => x0.width,
      yM: (x0,x1) => { x0.type = x1 },
      yN: x0 => x0.length,
      z: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zB: Function.prototype.call.bind(DataView.prototype.setInt16),
      zC: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      zD: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      zE: x0 => x0.identifier,
      zF: x0 => x0.active,
      zG: (x0,x1) => { x0.className = x1 },
      zH: (x0,x1) => x0.segment(x1),
      zI: x0 => x0.alpha,
      zJ: x0 => globalThis.MediaRecorder.isTypeSupported(x0),
      zK: x0 => x0.min,
      zL: x0 => x0.close(),
      zM: (x0,x1) => x0.querySelector(x1),
      zN: x0 => x0.getReader(),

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
