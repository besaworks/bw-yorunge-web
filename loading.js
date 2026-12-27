// Shows the turning Earth until the app has prepared its screens behind it.
(() => {
  // Enough for a sharp picture; a 4K screen would only cost more.
  const mostPixels = 4e6;
  const layer = document.getElementById('loading');
  const canvas = layer.firstElementChild;
  const brand = layer.lastElementChild;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let worker;
  let resize = () => {};

  function size() {
    const { clientWidth, clientHeight } = layer;
    const scale = Math.min(devicePixelRatio, Math.sqrt(mostPixels / (clientWidth * clientHeight)));
    return {
      width: Math.round(clientWidth * scale),
      height: Math.round(clientHeight * scale),
      foot: (clientHeight - brand.offsetTop) * scale,
    };
  }

  function showBrand() {
    brand.classList.add('shown');
  }

  function drawsInWorkers() {
    try {
      return !!canvas.transferControlToOffscreen && !!new OffscreenCanvas(1, 1).getContext('webgl2');
    } catch {
      return false;
    }
  }

  function remove() {
    clearTimeout(timeout);
    observer.disconnect();
    worker?.terminate();
    layer.remove();
  }

  const settings = { base: document.baseURI, still, ...size() };
  if (drawsInWorkers()) {
    worker = new Worker('earth.js');
    worker.onmessage = showBrand;
    const picture = canvas.transferControlToOffscreen();
    worker.postMessage({ canvas: picture, ...settings }, [picture]);
    resize = (pixels) => worker.postMessage(pixels);
  } else {
    const script = document.createElement('script');
    script.src = 'earth.js';
    script.onload = () => {
      if (layer.isConnected) resize = startEarth({ canvas, ...settings, ...size() }, showBrand);
    };
    document.head.append(script);
  }
  const observer = new ResizeObserver(() => resize(size()));
  observer.observe(layer);

  // However early the app is there, it appears through the fading picture.
  const timeout = setTimeout(remove, 90000);
  addEventListener('app-ready', () => {
    layer.classList.add('leaving');
    setTimeout(remove, 1100);
  }, { once: true });
})();
