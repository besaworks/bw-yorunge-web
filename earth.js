// The turning Earth of the loading page, drawn in a worker so that it keeps
// moving while the app starts. Browsers without that run it on the page.
// lib/ui/opening.dart shows the same in the phone apps.
(() => {
  const TURN = Math.PI * 2;
  const SEGMENTS = 420;
  const STARS = 620;
  const GLOWS = [[78, 0.47, 0.73, 1, 0.75], [30, 0.84, 0.93, 1, 1], [12, 1, 1, 1, 1], [12, 1, 1, 1, 1]];

  const space = `#version 300 es
precision highp float;
uniform vec2 size, axes;
uniform float unit, head, time;
const float PI = 3.14159265;
const float tilt = -.42;
// Pixels from the middle of the screen, y down.
vec4 place(vec2 p) { return vec4(p.x / size.x * 2., -p.y / size.y * 2., 0., 1.); }
vec2 orbit(float q) {
  vec2 p = vec2(cos(q), sin(q)) * axes;
  return vec2(p.x * cos(tilt) - p.y * sin(tilt), p.x * sin(tilt) + p.y * cos(tilt));
}`;

  const starVertex = `${space}
in vec4 star;
in vec2 life;
out vec4 color;
out float radius;
void main() {
  float shown = smoothstep(0., 1., (time - .5 * life.y) / .9);
  float light = shown * (.35 + .5 * life.y) * (.72 + .28 * sin(2. * PI * life.x * time / 12. + star.w));
  color = vec4(life.y > .8 ? vec3(1., .9, .8) : life.y > .5 ? vec3(.81, .88, 1.) : vec3(1.), 1.) * light;
  radius = star.z * unit;
  gl_Position = place((star.xy - .5) * size);
  gl_PointSize = 2. * radius + 2.;
}`;
  const starFragment = `#version 300 es
precision highp float;
in vec4 color;
in float radius;
out vec4 result;
void main() {
  float d = length(gl_PointCoord - .5) * (2. * radius + 2.);
  result = color * clamp(radius + .5 - d, 0., 1.) * min(1., radius * 2.);
}`;

  // The light's tail, a band along the orbit that thins out behind it.
  const tailVertex = `${space}
uniform float front, shown, wide;
out vec4 color;
out float across, reach;
void main() {
  int corner = gl_VertexID % 6;
  int segment = gl_VertexID / 6;
  bool next = corner == 1 || corner == 2 || corner == 4;
  float side = corner == 2 || corner == 4 || corner == 5 ? 1. : -1.;
  float step = 2. * PI / ${SEGMENTS}.;
  float behind = float(segment) * step;
  float lag = next ? behind + step : behind;
  float q = head - lag;
  float left = pow(max(0., 1. - lag / (2. * PI * .28)), 2.);
  float near = .8 + .2 * sin(q);
  float strength = (wide > 0. ? .10 : .95) * left * near * shown;
  float width = (wide > 0. ? 9. : 2.1 + 3.6 * left) * unit * near * 1.15;
  color = vec4(vec3(140. + 110. * left, 200. + 50. * left, 255.) / 255., 1.) * strength;
  reach = width / 2.;
  across = side * (reach + 1.);
  vec2 along = normalize(orbit(q + .001) - orbit(q - .001));
  gl_Position = place(orbit(q) + vec2(-along.y, along.x) * across);
  if ((sin(head - behind - step / 2.) >= 0.) != (front > 0.)) gl_Position = vec4(2., 2., 2., 1.);
}`;
  const tailFragment = `#version 300 es
precision highp float;
in vec4 color;
in float across, reach;
out vec4 result;
void main() { result = color * clamp(reach + .5 - abs(across), 0., 1.); }`;

  const glowVertex = `${space}
uniform float radius;
out vec2 spot;
void main() {
  spot = vec2(gl_VertexID % 2, gl_VertexID / 2) * 2. - 1.;
  gl_Position = place(orbit(head) + spot * radius);
}`;
  const glowFragment = `#version 300 es
precision highp float;
uniform vec4 light;
in vec2 spot;
out vec4 result;
void main() {
  float d = length(spot);
  float a = d < .35 ? mix(1., .28, d / .35) : mix(.28, 0., min(1., (d - .35) / .65));
  result = vec4(light.rgb, 1.) * light.a * a;
}`;

  const earthVertex = `${space}
uniform float radius;
out vec2 spot;
void main() {
  spot = (vec2(gl_VertexID % 2, gl_VertexID / 2) * 2. - 1.) * 1.9;
  gl_Position = place(vec2(spot.x, -spot.y) * radius);
}`;
  const earthFragment = `#version 300 es
precision highp float;
uniform float radius, angle, shown;
uniform sampler2D day, night, clouds, water, height;
in vec2 spot;
out vec4 result;
const float PI = 3.14159265;
const vec3 sun = normalize(vec3(-.66, .42, .52));
vec2 onMap(vec3 n) {
  return vec2(.5 + atan(n.x, n.z) / (2. * PI) + angle, .5 - asin(clamp(n.y, -1., 1.)) / PI);
}
void main() {
  float r = length(spot);
  float edge = clamp((1. - r) * radius + .5, 0., 1.);
  // Air around the Earth.
  float d = max(0., r - 1.);
  float toSun = smoothstep(-.75, .8, dot(normalize(spot + 1e-5), normalize(sun.xy)));
  float fade = 1. - smoothstep(1.5, 1.9, r);
  vec3 air = vec3(.28, .58, 1.) * (exp(-d * 15.) * .75 + exp(-d * 5.) * .16) * toSun * fade;
  // Hides the banding of the faint glow.
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))) / 255.;
  vec4 halo = vec4(air, max(air.r, max(air.g, air.b)));
  halo = (halo + grain * step(.004, halo.a)) * shown;
  if (edge <= 0. || shown <= 0.) {
    result = mix(halo, vec4(0., .0157, .0392, 1.), edge);
    return;
  }

  float z = sqrt(max(0., 1. - min(r, .9999) * min(r, .9999)));
  vec3 n = vec3(spot * min(1., .9999 / max(r, 1e-5)), z);
  float c = cos(.41), s = sin(.41);
  mat2 lean = mat2(c, -s, s, c);
  vec3 b = vec3(lean * n.xy, n.z);
  vec3 light = vec3(lean * sun.xy, sun.z);
  // The map's own steps; its seam would confuse the automatic ones.
  vec3 px = vec3(lean * vec2(1., 0.), -n.x / max(z, .05));
  vec3 py = vec3(lean * vec2(0., 1.), -n.y / max(z, .05));
  float ring = max(b.x * b.x + b.z * b.z, .002);
  float down = -1. / (PI * sqrt(ring));
  vec2 dx = vec2((b.z * px.x - b.x * px.z) / (2. * PI * ring), px.y * down) / radius;
  vec2 dy = vec2((b.z * py.x - b.x * py.z) / (2. * PI * ring), py.y * down) / radius;
  vec2 at = onMap(b);

  float e = 1. / 1024.;
  float east = textureGrad(height, at + vec2(e, 0.), dx, dy).r - textureGrad(height, at - vec2(e, 0.), dx, dy).r;
  float south = textureGrad(height, at + vec2(0., e), dx, dy).r - textureGrad(height, at - vec2(0., e), dx, dy).r;
  vec3 toEast = normalize(vec3(b.z, 0., -b.x));
  vec3 slope = normalize(b - (toEast * east - cross(b, toEast) * south) * .8);

  float l = dot(b, light);
  vec3 ground = textureGrad(day, at, dx, dy).rgb;
  ground *= ground * 1.75;
  float sea = textureGrad(water, at, dx, dy).r;
  float lamps = textureGrad(night, at, dx, dy).r;
  float cloud = smoothstep(.02, 1., textureGrad(clouds, at, dx, dy).r);
  float shade = smoothstep(.12, .85, textureGrad(clouds, onMap(normalize(b + light * .018)), dx * 1.5, dy * 1.5).r);
  float lit = smoothstep(-.06, .22, l) * max(dot(slope, light), 0.) * 1.15 + .012;
  float glint = max(dot(n, normalize(sun + vec3(0., 0., 1.))), 0.);
  float shine = (pow(glint, 70.) * .34 + pow(glint, 9.) * .045) * sea;
  vec3 color = ground * lit * (1. - .55 * shade * (1. - cloud));
  color += vec3(1., .93, .8) * shine * smoothstep(0., .3, l) * (1. - cloud);
  color += lamps * vec3(1., .78, .48) * smoothstep(.10, -.14, l) * 1.5 * (1. - cloud * .75);
  vec3 dusk = mix(vec3(1., .55, .32), vec3(1.), smoothstep(0., .28, l));
  color = mix(color, vec3(1.02, 1.04, 1.08) * (smoothstep(-.07, .25, l) * max(l * 1.12, 0.) + .01) * dusk, cloud * .93);
  color = mix(color, vec3(.24, .52, 1.) * smoothstep(-.12, .5, l) * 1.05, pow(1. - z, 2.6) * .78);
  color = pow(1. - exp(-color * 1.55), vec3(1. / 2.05));

  // Stars and the light never show through the Earth while it fades in.
  vec4 globe = vec4(mix(vec3(0., .0157, .0392), color, shown), 1.);
  result = mix(halo, globe, edge);
}`;

  const smooth = (x) => {
    const y = Math.min(1, Math.max(0, x));
    return y * y * (3 - 2 * y);
  };

  function build(gl, vertex, fragment) {
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    const known = {};
    const set = (name, ...values) => {
      known[name] ??= gl.getUniformLocation(program, name);
      gl[`uniform${values.length}f`](known[name], ...values);
    };
    return { program, set };
  }

  async function loadMaps(gl, program, base) {
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
    const names = ['day', 'night', 'clouds', 'water', 'height'];
    const images = await Promise.all(names.map(async (name) => {
      const answer = await fetch(new URL(`assets/assets/earth/${name}.webp`, base));
      if (!answer.ok) throw Error(name);
      return createImageBitmap(await answer.blob());
    }));
    gl.useProgram(program);
    images.forEach((image, unit) => {
      const [kept, given] = unit === 0 ? [gl.RGB8, gl.RGB] : [gl.R8, gl.RED];
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(gl.TEXTURE_2D, 0, kept, given, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (sharp) gl.texParameteri(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      gl.uniform1i(gl.getUniformLocation(program, names[unit]), unit);
      image.close();
    });
  }

  function starField(gl, program) {
    let seed = 5;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const values = [];
    for (let i = 0; i < STARS; i++) {
      values.push(random(), random(), 0.45 + random() ** 4 * 2.2, random() * TURN);
      values.push(1 + Math.floor(random() * 4), random());
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(values), gl.STATIC_DRAW);
    const stars = gl.createVertexArray();
    gl.bindVertexArray(stars);
    for (const [name, count, offset] of [['star', 4, 0], ['life', 2, 16]]) {
      const place = gl.getAttribLocation(program, name);
      gl.enableVertexAttribArray(place);
      gl.vertexAttribPointer(place, count, gl.FLOAT, false, 24, offset);
    }
    return stars;
  }

  /**
   * Returns what changes the size of the picture. The brand takes up its `foot`.
   * Calls `onEarth` as the Earth begins to appear.
   */
  function start({ canvas, base, still, ...size }, onEarth) {
    const gl = canvas.getContext('webgl2', { antialias: false, powerPreference: 'high-performance' });
    const star = build(gl, starVertex, starFragment);
    const tail = build(gl, tailVertex, tailFragment);
    const glow = build(gl, glowVertex, glowFragment);
    const earth = build(gl, earthVertex, earthFragment);
    const stars = starField(gl, star.program);
    const plain = gl.createVertexArray();
    const began = performance.now();
    let mapsAt = Infinity;
    loadMaps(gl, earth.program, base).then(() => {
      mapsAt = performance.now();
      onEarth();
    }, () => {});
    gl.enable(gl.BLEND);
    gl.clearColor(0, 0.0157, 0.0392, 1);

    let unit;
    let whole;
    // Lowered on a weak device, so the app does not start later for it.
    let share = 1;
    let fence;
    let drawnAt;
    let restUntil = 0;
    let slow = 0;
    const resize = (size) => {
      whole = size;
      canvas.width = Math.round(size.width * share);
      canvas.height = Math.round(size.height * share);
      unit = Math.min(canvas.width, canvas.height) / 1080;
    };
    resize(size);

    // The app starts on the same graphics chip. A picture that takes long to
    // draw is made smaller, and the chip rests as long as it worked.
    const chipIsFree = (now) => {
      if (fence) {
        if (gl.clientWaitSync(fence, gl.SYNC_FLUSH_COMMANDS_BIT, 0) === gl.TIMEOUT_EXPIRED) return false;
        gl.deleteSync(fence);
        fence = null;
        const work = now - drawnAt;
        slow = work > 30 ? slow + 1 : 0;
        if (slow) restUntil = now + work;
        // A single slow one only means that the app was busy.
        if (slow > 2 && share > 0.4) {
          slow = 0;
          share *= 0.7;
          resize(whole);
        }
      }
      return now >= restUntil;
    };

    const draw = (now) => {
      if (canvas.isConnected === false) return;
      requestAnimationFrame(draw);
      if (!chipIsFree(now)) return;
      const time = (now - began) / 1000;
      const seen = Math.max(0, (now - mapsAt) / 1000);
      const wide = canvas.width > canvas.height;
      const head = 1.2 + (TURN * time) / 15;
      const use = ({ program, set }) => {
        gl.useProgram(program);
        set('size', canvas.width, canvas.height);
        set('unit', unit);
        set('time', time);
        set('head', head);
        set('axes', (wide ? 590 : 485) * unit, (wide ? 165 : 145) * unit);
      };
      const drawLight = (front) => {
        if (still) return;
        use(tail);
        tail.set('front', front ? 1 : 0);
        tail.set('shown', smooth((time - 0.5) / 1.8));
        for (const band of [1, 0]) {
          tail.set('wide', band);
          gl.drawArrays(gl.TRIANGLES, 0, Math.ceil(SEGMENTS * 0.28) * 6);
        }
        if (Math.sin(head) >= 0 !== front) return;
        use(glow);
        for (const [radius, r, g, b, strength] of GLOWS) {
          glow.set('radius', radius * unit * (0.85 + 0.2 * Math.sin(head)));
          glow.set('light', r, g, b, strength * smooth((time - 0.3) / 1.2));
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }
      };

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.blendFunc(gl.ONE, gl.ONE);
      gl.bindVertexArray(stars);
      use(star);
      gl.drawArrays(gl.POINTS, 0, STARS);
      gl.bindVertexArray(plain);
      // The Earth and its light move up where they would touch the brand.
      const reach = (wide ? 330 : 280) * unit;
      const lift = Math.max(0, reach + whole.foot * share * 1.15 - canvas.height / 2);
      gl.viewport(0, lift, canvas.width, canvas.height);
      drawLight(false);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      use(earth);
      earth.set('radius', (wide ? 300 : 272) * unit * (0.92 + 0.08 * smooth(seen / 2.6)));
      earth.set('angle', 0.06 - (still ? 0 : (seen / 30) % 1));
      earth.set('shown', smooth(seen / 1.6));
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      gl.blendFunc(gl.ONE, gl.ONE);
      drawLight(true);
      fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      drawnAt = now;
    };
    requestAnimationFrame(draw);
    return resize;
  }

  if (typeof importScripts === 'function') {
    let resize;
    onmessage = ({ data }) => {
      if (data.canvas) resize = start(data, () => postMessage('earth'));
      else resize(data);
    };
  } else {
    globalThis.startEarth = start;
  }
})();
