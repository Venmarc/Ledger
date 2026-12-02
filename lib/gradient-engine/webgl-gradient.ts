export type GradientKind = 'fluted'

export interface LedgerGradientParams {
  kind: GradientKind
  colors: readonly string[]
  background: string
  speed: number
  loopSeconds: number
  scale: number
  warp: number
  blur: number
  grain: number
  seed: number
  dither: { enabled: boolean; cell: number; levels: number }
  interaction: { pointer: number; scroll: number }
}

export const LANTERN_PRESET: Record<'dark' | 'light', LedgerGradientParams> = {
  dark: {
    background: '#060401',
    blur: 0.5,
    colors: ['#3d2304', '#b8650c', '#ffb340', '#fff1c9'],
    dither: { cell: 3, enabled: false, levels: 8 },
    grain: 0.16,
    interaction: { pointer: 0.15, scroll: 0.1 },
    kind: 'fluted',
    loopSeconds: 12,
    scale: 1,
    seed: 23,
    speed: 2,
    warp: 0.4,
  },
  light: {
    background: '#F6F6F4',
    blur: 0.52,
    colors: ['#f7e3c6', '#f5a642', '#ea580c', '#9a3412'],
    dither: { cell: 3, enabled: false, levels: 8 },
    grain: 0.14,
    interaction: { pointer: 0.15, scroll: 0.1 },
    kind: 'fluted',
    loopSeconds: 12,
    scale: 1,
    seed: 23,
    speed: 2,
    warp: 0.4,
  },
}

export interface MountedLedgerGradient {
  setParams(patch: Partial<LedgerGradientParams>): void
  unmount(): void
}

type Rgb = readonly [number, number, number]
type Oklab = readonly [number, number, number]

const HEX_RE = /^#([0-9a-f]{3,8})$/i
const LOOP_RADIUS = 0.6
const LIVE_FPS = 60

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

function parseHex(value: string): Rgb {
  const hex = HEX_RE.exec(value.trim())?.[1]
  if (!hex) {
    return [0.04, 0.04, 0.04]
  }
  const full = hex.length <= 4 ? [...hex].map((ch) => ch + ch).join('') : hex
  return [
    Number.parseInt(full.slice(0, 2), 16) / 255,
    Number.parseInt(full.slice(2, 4), 16) / 255,
    Number.parseInt(full.slice(4, 6), 16) / 255,
  ]
}

function srgbToOklab(rgb: Rgb): Oklab {
  const r = srgbToLinear(rgb[0])
  const g = srgbToLinear(rgb[1])
  const b = srgbToLinear(rgb[2])
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function seedOffset(seed: number): readonly [number, number] {
  let h = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  h ^= h >>> 16
  const x = (h & 0xffff) / 0xffff
  const y = ((h >>> 16) & 0xffff) / 0xffff
  return [x * 97 - 48.5, y * 97 - 48.5]
}

const VERTEX_SHADER = `#version 300 es
in vec2 a_position;
void main() {
  gl_Position = vec4(a_position, 0.0, 1.0);
}
`

const FRAGMENT_PRELUDE = `#version 300 es
precision highp float;
precision highp int;

uniform vec2 u_full;
uniform vec4 u_tile;
uniform vec2 u_loop;
uniform vec2 u_seed;
uniform float u_scale;
uniform float u_warp;
uniform float u_blur;
uniform float u_grain;
uniform float u_frame;
uniform vec3 u_dither;
uniform vec3 u_colors[6];
uniform int u_count;
uniform vec3 u_bg;
uniform vec3 u_pointer;
uniform float u_scroll;

out vec4 outColor;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec2 mod289(vec2 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 permute(vec3 x) { return mod289(((x * 34.0) + 10.0) * x); }

float snoise2(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439, -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod289(i);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

vec2 drift(float layer) {
  float a = layer * 2.39996;
  float c = cos(a);
  float s = sin(a);
  return mat2(c, s, -s, c) * u_loop;
}

float flowNoise(vec2 p, float layer) {
  return snoise2(p + u_seed + drift(layer) + vec2(layer * 7.13, layer * 3.71));
}

float safeTanh(float x) {
  return tanh(clamp(x, -9.0, 9.0));
}

vec2 paletteRange() {
  float l = u_bg.x;
  float c = length(u_bg.yz);
  for (int i = 0; i < 6; i++) {
    if (i >= u_count) break;
    l = max(l, u_colors[i].x);
    c = max(c, length(u_colors[i].yz));
  }
  return vec2(l, c);
}

vec3 filmGrade(vec3 lab) {
  vec2 range = paletteRange();
  float l = max(lab.x, 0.0);
  float shoulder = max(range.x, 0.8);
  if (l > shoulder) {
    float room = max(1.0 - shoulder, 1e-3);
    l = shoulder + room * safeTanh((l - shoulder) / room);
  }
  float c = length(lab.yz);
  float cap = 0.05 + 0.9 * l * (1.0 - l) * (0.5 + 0.5 * l);
  float knee = max(range.y, 0.6 * cap);
  float top = max(cap, knee + 0.02);
  float soft = c <= knee ? c : knee + (top - knee) * safeTanh((c - knee) / (top - knee));
  float k = c > 1e-5 ? soft / c : 1.0;
  return vec3(l, lab.yz * k);
}

float vignette(vec2 p, float amount) {
  vec2 q = p / (0.5 * u_full / min(u_full.x, u_full.y));
  return 1.0 - amount * smoothstep(0.35, 1.45, dot(q, q) * 0.55);
}

vec2 frameHalf() {
  return 0.5 * u_full / min(u_full.x, u_full.y);
}

vec3 labMix(vec3 a, vec3 b, float t) {
  vec3 m = mix(a, b, t);
  float target = mix(length(a.yz), length(b.yz), t);
  float current = length(m.yz);
  if (current > 1e-4) {
    m.yz *= mix(1.0, target / current, 0.75);
  }
  return m;
}

vec3 paletteColor(int i) {
  return u_colors[clamp(i, 0, u_count - 1)];
}

vec3 ramp(float t) {
  float x = clamp(t, 0.0, 1.0) * float(u_count - 1);
  int i = int(floor(x));
  float f = x - float(i);
  f = f * f * (3.0 - 2.0 * f);
  return labMix(paletteColor(i), paletteColor(i + 1), f);
}

vec2 interact(vec2 p) {
  vec2 half_ = frameHalf();
  vec2 ptr = (u_pointer.xy - 0.5) * 2.0 * half_;
  ptr.y = -ptr.y;
  vec2 d = p - ptr;
  float f = exp(-dot(d, d) * 5.0) * u_pointer.z;
  p -= d * f * 0.45;
  p.y += u_scroll * 0.08 * (0.6 + 0.4 * sin(p.x * 3.0));
  return p;
}
`

const FLUTED_GLSL = `
vec2 flLight(vec2 q, vec2 h, float mode, float side) {
  float soft = 0.5 + 0.9 * u_blur;
  float ribbon = 0.0;
  if (mode != 1.0) {
    float a = -0.6 + (side - 0.5) * 0.9;
    vec2 dir = vec2(cos(a), sin(a));
    vec2 n = vec2(-dir.y, dir.x);
    float u = dot(q, dir);
    float v = dot(q, n) - 0.18 * sin(u * 2.2 + 1.3 * side) * h.y;
    v += 0.1 * flowNoise(vec2(u * 0.8, 0.2), 1.0);
    float w = 0.13 * soft;
    float lip = v > 0.0 ? exp(-v * v / (0.5 * w * w)) : exp(v / (1.4 * w));
    float glow = exp(-abs(v) / (5.0 * w));
    float v2 = v + 0.3 + 0.06 * flowNoise(vec2(u * 0.7, 2.1), 2.0);
    float fold = 0.3 * (v2 > 0.0 ? exp(-v2 * v2 / (0.2 * w * w)) : exp(v2 / (2.0 * w)));
    ribbon = (0.95 * lip + 0.15 * glow + 0.75 * fold) * (0.8 + 0.2 * flowNoise(vec2(u * 1.5, 3.0), 3.0));
  }
  float column = 0.0;
  float core = 0.0;
  if (mode == 1.0) {
    vec2 c = vec2((side - 0.5) * 1.1 * h.x, -1.35 * h.y) + vec2(0.06, 0.03) * drift(4.0);
    float radius = 1.05 * h.y + 0.3 * h.x * abs(side - 0.5);
    vec2 d = (q - c) * vec2(0.8, 1.0);
    float r = length(d);
    float x = r - radius + 0.03 * flowNoise(d * 1.4, 5.0);
    float crown = 0.45 + 0.55 * smoothstep(-0.2, 1.0, d.y / max(r, 1e-3));
    float w = 0.08 * soft;
    float rim = exp(-x * x / (w * w));
    float body = x < 0.0 ? exp(x / (0.3 * soft)) : exp(-x / (0.22 * soft));
    column = 0.85 * (0.5 * rim + 0.75 * body) * crown;
  } else if (mode == 2.0) {
    float x0 = (side - 0.5) * 0.9 * h.x + 0.04 * drift(4.0).x + 0.025 * flowNoise(vec2(0.5, q.y * 1.2), 7.0);
    float dx = q.x - x0;
    float tall = smoothstep(-1.2 * h.y, 0.3 * h.y, q.y + 0.15 * flowNoise(vec2(0.3, q.y), 5.0));
    core = exp(-dx * dx / (0.006 * soft)) * mix(0.6, 1.0, tall);
    column = 0.85 * core + 0.35 * exp(-abs(dx) / (0.16 * soft)) * mix(0.55, 1.0, tall);
  }
  return vec2(ribbon + column, core);
}

vec3 kindColor(vec2 p, vec2 uv) {
  vec2 h = frameHalf();
  float minSide = min(u_full.x, u_full.y);
  float mode = floor(fract(u_seed.x * 0.0731 + 0.5) * 3.0);
  float side = fract(u_seed.y * 0.0917 + 0.5);

  float w = (2.0 * h.x) / (36.0 * u_scale);
  float x = p.x / w;
  float xf = x + 0.32 * sin(x * 0.61 + 1.7) + 0.18 * sin(x * 1.37 + 0.4);
  float u = fract(xf);
  float idx = floor(xf);
  float shift = (0.3 + 1.6 * u_warp) * w;
  vec2 q = p;
  q.x += (u - 0.5) * shift;
  q.y += (u - 0.5) * shift * 0.35 * sin(idx * 2.3);

  vec2 light = flLight(q, h, mode, side);
  float t = clamp(pow(max(light.x, 0.0), 1.15), 0.0, 1.0);
  vec3 col = ramp(t);
  col = labMix(col, paletteColor(u_count - 1), light.y * 0.85);
  vec3 lab = labMix(u_bg, col, smoothstep(0.0, 0.45, t));

  float seen = clamp(length(lab - u_bg) * 4.0, 0.0, 1.0);
  lab.x *= 1.0 + 0.07 * seen * (fract(sin(idx * 12.9898) * 43758.5453) - 0.5);
  float curve = sin(u * 3.14159265);
  float hl = (u - 0.28) / 0.07;
  lab.x += (0.05 * exp(-(hl * hl)) - 0.04 * (1.0 - curve)) * mix(0.35, 1.0, seen);
  float seamPx = min(u, 1.0 - u) * w * minSide;
  lab.x -= 0.05 * (1.0 - smoothstep(0.0, 1.2, seamPx)) * seen;
  float lightBg = smoothstep(0.55, 0.85, u_bg.x);
  lab.x *= vignette(p, 0.3 * (1.0 - lightBg));
  return filmGrade(lab);
}
`

const FRAGMENT_POSTLUDE = `
vec3 oklabToLinear(vec3 lab) {
  float l = lab.x + 0.3963377774 * lab.y + 0.2158037573 * lab.z;
  float m = lab.x - 0.1055613458 * lab.y - 0.0638541728 * lab.z;
  float s = lab.x - 0.0894841775 * lab.y - 1.2914855480 * lab.z;
  l = l * l * l;
  m = m * m * m;
  s = s * s * s;
  return vec3(
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s
  );
}

vec3 linearToSrgb(vec3 c) {
  c = clamp(c, 0.0, 1.0);
  vec3 lo = c * 12.92;
  vec3 hi = 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055;
  return mix(hi, lo, vec3(lessThanEqual(c, vec3(0.0031308))));
}

uint hashU(uint x) {
  x ^= x >> 16;
  x *= 0x7feb352du;
  x ^= x >> 15;
  x *= 0x846ca68bu;
  x ^= x >> 16;
  return x;
}

float hash01(uvec2 p, uint s) {
  return float(hashU(p.x ^ hashU(p.y ^ hashU(s)))) / 4294967295.0;
}

const float BAYER[16] = float[16](
  0.0, 8.0, 2.0, 10.0,
  12.0, 4.0, 14.0, 6.0,
  3.0, 11.0, 1.0, 9.0,
  15.0, 7.0, 13.0, 5.0
);

void main() {
  vec2 px = vec2(u_tile.x + gl_FragCoord.x, u_tile.y + (u_tile.w - gl_FragCoord.y));
  bool dither = u_dither.x > 0.5;
  vec2 cell = floor(px / u_dither.y);
  vec2 samplePx = dither ? (cell + 0.5) * u_dither.y : px;

  vec2 uv = samplePx / u_full;
  vec2 p = (samplePx - 0.5 * u_full) / min(u_full.x, u_full.y);
  p.y = -p.y;
  p = interact(p);

  vec3 rgb = linearToSrgb(oklabToLinear(kindColor(p, uv)));

  uvec2 ip = uvec2(px);
  uint frame = uint(u_frame);
  float n = hash01(ip, frame * 2u + 1u) + hash01(ip, frame * 2u + 2u) - 1.0;
  float lum = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
  float amp = u_grain * 0.2 * (0.55 + 0.9 * lum * (1.0 - lum)) + (dither ? 0.0 : 1.0 / 255.0);
  rgb += n * amp;

  if (dither) {
    ivec2 b = ivec2(mod(cell, 4.0));
    float threshold = (BAYER[b.y * 4 + b.x] + 0.5) / 16.0;
    float steps = u_dither.z - 1.0;
    rgb = floor(clamp(rgb, 0.0, 1.0) * steps + threshold) / steps;
  }

  outColor = vec4(clamp(rgb, 0.0, 1.0), 1.0);
}
`

function fallbackGradientCss(params: LedgerGradientParams): string {
  const stops = params.colors
    .map((color, index) => {
      const pct =
        params.colors.length <= 1
          ? 50
          : 40 + (20 * index) / (params.colors.length - 1)
      return `${color} ${pct.toFixed(1)}%`
    })
    .join(', ')
  return [
    'repeating-linear-gradient(90deg, rgb(255 255 255 / 0.05) 0 1px, transparent 1px 4.5%)',
    `linear-gradient(155deg, transparent 30%, ${stops}, transparent 72%)`,
    params.background,
  ].join(', ')
}

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

export function mountLedgerGradient(
  canvas: HTMLCanvasElement,
  initialParams: LedgerGradientParams
): MountedLedgerGradient {
  let params: LedgerGradientParams = { ...initialParams }
  let visible = false
  let raf = 0
  let lastNow: number | null = null
  let elapsed = 0
  let disposed = false

  const pointerTarget = { strength: 0, x: 0.5, y: 0.5 }
  const pointer = { strength: 0, x: 0.5, y: 0.5 }
  let scrollImpulse = 0
  let scrollVelocity = 0
  let lastScroll = { t: performance.now(), y: window.scrollY }

  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
  const isReduced = () => motionQuery.matches

  const applyFallback = () => {
    canvas.style.background = fallbackGradientCss(params)
  }

  applyFallback()

  let gl: WebGL2RenderingContext | null = null
  try {
    gl = canvas.getContext('webgl2', {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: 'low-power',
      preserveDrawingBuffer: true,
      stencil: false,
    })
  } catch {
    gl = null
  }

  if (!gl) {
    return {
      setParams(patch) {
        params = { ...params, ...patch }
        applyFallback()
      },
      unmount() {
        disposed = true
      },
    }
  }

  const context = gl
  const vs = compileShader(context, context.VERTEX_SHADER, VERTEX_SHADER)
  const fs = compileShader(
    context,
    context.FRAGMENT_SHADER,
    `${FRAGMENT_PRELUDE}\n${FLUTED_GLSL}\n${FRAGMENT_POSTLUDE}`
  )
  const program = vs && fs ? context.createProgram() : null

  if (!vs || !fs || !program) {
    if (vs) context.deleteShader(vs)
    if (fs) context.deleteShader(fs)
    return {
      setParams(patch) {
        params = { ...params, ...patch }
        applyFallback()
      },
      unmount() {
        disposed = true
      },
    }
  }

  context.attachShader(program, vs)
  context.attachShader(program, fs)
  context.bindAttribLocation(program, 0, 'a_position')
  context.linkProgram(program)
  context.deleteShader(vs)
  context.deleteShader(fs)

  if (!context.getProgramParameter(program, context.LINK_STATUS)) {
    context.deleteProgram(program)
    return {
      setParams(patch) {
        params = { ...params, ...patch }
        applyFallback()
      },
      unmount() {
        disposed = true
      },
    }
  }

  const u = {
    full: context.getUniformLocation(program, 'u_full'),
    tile: context.getUniformLocation(program, 'u_tile'),
    loop: context.getUniformLocation(program, 'u_loop'),
    seed: context.getUniformLocation(program, 'u_seed'),
    scale: context.getUniformLocation(program, 'u_scale'),
    warp: context.getUniformLocation(program, 'u_warp'),
    blur: context.getUniformLocation(program, 'u_blur'),
    grain: context.getUniformLocation(program, 'u_grain'),
    frame: context.getUniformLocation(program, 'u_frame'),
    dither: context.getUniformLocation(program, 'u_dither'),
    colors: context.getUniformLocation(program, 'u_colors'),
    count: context.getUniformLocation(program, 'u_count'),
    bg: context.getUniformLocation(program, 'u_bg'),
    pointer: context.getUniformLocation(program, 'u_pointer'),
    scroll: context.getUniformLocation(program, 'u_scroll'),
  }

  const buffer = context.createBuffer()
  const vao = context.createVertexArray()
  context.bindVertexArray(vao)
  context.bindBuffer(context.ARRAY_BUFFER, buffer)
  context.bufferData(
    context.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
    context.STATIC_DRAW
  )
  context.enableVertexAttribArray(0)
  context.vertexAttribPointer(0, 2, context.FLOAT, false, 0, 0)
  context.bindVertexArray(null)

  const renderFrame = (timeSeconds: number) => {
    if (disposed || context.isContextLost()) return
    const width = canvas.width
    const height = canvas.height
    if (width === 0 || height === 0) return

    const wrapped =
      ((timeSeconds % params.loopSeconds) + params.loopSeconds) %
      params.loopSeconds
    const phase = (2 * Math.PI * wrapped) / params.loopSeconds
    const radius = params.speed * LOOP_RADIUS
    const lx = Math.cos(phase) * radius
    const ly = Math.sin(phase) * radius
    const [sx, sy] = seedOffset(params.seed)
    const bgLab = srgbToOklab(parseHex(params.background))
    const palette = new Float32Array(18)
    const count = Math.min(6, Math.max(2, params.colors.length))
    for (let i = 0; i < count; i += 1) {
      const lab = srgbToOklab(parseHex(params.colors[i] ?? '#ffb340'))
      palette.set([lab[0], lab[1], lab[2]], i * 3)
    }
    const period = Math.max(1, Math.round(params.loopSeconds * LIVE_FPS))
    const frameIndex =
      ((Math.floor(timeSeconds * LIVE_FPS) % period) + period) % period
    const scrollVal =
      Math.tanh(scrollVelocity * params.interaction.scroll) * 1.2
    const warpVal = Math.min(1.6, params.warp + Math.abs(scrollVal) * 0.5)

    context.viewport(0, 0, width, height)
    context.useProgram(program)
    context.bindVertexArray(vao)
    context.uniform2f(u.full, width, height)
    context.uniform4f(u.tile, 0, 0, width, height)
    context.uniform2f(u.loop, lx, ly)
    context.uniform2f(u.seed, sx, sy)
    context.uniform1f(u.scale, params.scale)
    context.uniform1f(u.warp, warpVal)
    context.uniform1f(u.blur, params.blur)
    context.uniform1f(u.grain, params.grain)
    context.uniform1f(u.frame, frameIndex)
    context.uniform3f(
      u.dither,
      params.dither.enabled ? 1 : 0,
      params.dither.cell,
      params.dither.levels
    )
    context.uniform3fv(u.colors, palette)
    context.uniform1i(u.count, count)
    context.uniform3f(u.bg, bgLab[0], bgLab[1], bgLab[2])
    context.uniform3f(
      u.pointer,
      pointer.x,
      pointer.y,
      isReduced() ? 0 : pointer.strength * params.interaction.pointer
    )
    context.uniform1f(u.scroll, isReduced() ? 0 : scrollVal)
    context.drawArrays(context.TRIANGLE_STRIP, 0, 4)
    context.bindVertexArray(null)
  }

  const shouldAnimate = () =>
    !disposed && visible && !document.hidden && !isReduced()

  const tick = (now: number) => {
    raf = 0
    const dt = lastNow === null ? 0 : Math.min(0.1, (now - lastNow) / 1000)
    lastNow = now
    elapsed += dt
    const ease = 1 - Math.exp(-dt * 6)
    pointer.x += (pointerTarget.x - pointer.x) * ease
    pointer.y += (pointerTarget.y - pointer.y) * ease
    pointer.strength += (pointerTarget.strength - pointer.strength) * ease
    scrollImpulse *= Math.exp(-dt * 7)
    scrollVelocity +=
      (scrollImpulse - scrollVelocity) * (1 - Math.exp(-dt * 5))
    renderFrame(elapsed)
    if (shouldAnimate()) {
      raf = window.requestAnimationFrame(tick)
    }
  }

  const sync = () => {
    if (shouldAnimate()) {
      if (raf === 0) {
        lastNow = null
        raf = window.requestAnimationFrame(tick)
      }
      return
    }
    if (raf !== 0) {
      window.cancelAnimationFrame(raf)
      raf = 0
    }
    renderFrame(isReduced() ? 0 : elapsed)
  }

  const resize = () => {
    const dpr = Math.min(1.5, window.devicePixelRatio || 1)
    const width = Math.max(1, Math.round(canvas.clientWidth * dpr))
    const height = Math.max(1, Math.round(canvas.clientHeight * dpr))
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
    }
    renderFrame(isReduced() ? 0 : elapsed)
  }

  const onPointerMove = (event: PointerEvent) => {
    if (params.interaction.pointer <= 0) return
    const rect = canvas.getBoundingClientRect()
    if (rect.width === 0 || rect.height === 0) return
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    const inside = x >= -0.1 && x <= 1.1 && y >= -0.1 && y <= 1.1
    pointerTarget.strength = inside ? 1 : 0
    if (inside) {
      pointerTarget.x = x
      pointerTarget.y = y
    }
  }

  const onPointerLeave = () => {
    pointerTarget.strength = 0
  }

  const onScroll = () => {
    const now = performance.now()
    const dt = Math.max(1, now - lastScroll.t) / 1000
    const dy = window.scrollY - lastScroll.y
    lastScroll = { t: now, y: window.scrollY }
    if (params.interaction.scroll <= 0) return
    const velocity = dy / Math.max(1, window.innerHeight) / dt
    scrollImpulse = Math.max(-6, Math.min(6, velocity))
  }

  const intersectionObserver = new IntersectionObserver(
    (entries) => {
      const entry = entries[0]
      visible = Boolean(entry?.isIntersecting)
      sync()
    },
    { rootMargin: '180px' }
  )

  const resizeObserver = new ResizeObserver(resize)
  const onVisibility = () => sync()
  const onMotionChange = () => {
    elapsed = 0
    sync()
  }

  intersectionObserver.observe(canvas)
  resizeObserver.observe(canvas)
  window.addEventListener('pointermove', onPointerMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onPointerLeave, {
    passive: true,
  })
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('visibilitychange', onVisibility)
  motionQuery.addEventListener('change', onMotionChange)
  resize()

  return {
    setParams(patch) {
      params = { ...params, ...patch }
      applyFallback()
      renderFrame(isReduced() ? 0 : elapsed)
    },
    unmount() {
      disposed = true
      if (raf !== 0) {
        window.cancelAnimationFrame(raf)
        raf = 0
      }
      intersectionObserver.disconnect()
      resizeObserver.disconnect()
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener(
        'pointerleave',
        onPointerLeave
      )
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
      motionQuery.removeEventListener('change', onMotionChange)
      if (!context.isContextLost()) {
        context.deleteProgram(program)
        context.deleteBuffer(buffer)
        context.deleteVertexArray(vao)
      }
    },
  }
}
