export type RibbonKind = 'ribbon' | 'silk'

export interface LedgerGradientParams {
  kind: RibbonKind
  colors: readonly string[]
  background: string
  speed: number
  loopSeconds: number
  scale: number
  warp: number
  blur: number
  grain: number
  seed: number
}

export interface MountedLedgerGradient {
  setParams(patch: Partial<LedgerGradientParams>): void
  unmount(): void
}

type Rgb = readonly [number, number, number]
type Oklab = readonly [number, number, number]

const HEX_RE = /^#([0-9a-f]{3,8})$/i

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
uniform vec2 u_loop;
uniform vec2 u_seed;
uniform float u_scale;
uniform float u_warp;
uniform float u_blur;
uniform float u_grain;
uniform float u_frame;
uniform vec3 u_colors[6];
uniform int u_count;
uniform vec3 u_bg;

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

vec2 loopTurn() {
  float r = length(u_loop);
  return r > 1e-6 ? u_loop / r : vec2(1.0, 0.0);
}

float turnSin(float a, vec2 cs) {
  return sin(a) * cs.x - cos(a) * cs.y;
}

mat2 rot2(float a) {
  float c = cos(a);
  float s = sin(a);
  return mat2(c, s, -s, c);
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

float seedAngle() {
  return fract(u_seed.x * 0.1371 + u_seed.y * 0.0713) * 6.28318530718;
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
`

const RIBBON_GLSL = `
float ribbonCos(float a, vec2 cs) {
  return cos(a) * cs.x + sin(a) * cs.y;
}

vec3 ribbonLayer(vec3 lab, vec2 p, float angle, float offset, float layer, float far, float ph, vec2 t1, vec2 t2, float lightBg) {
  vec2 q = rot2(angle) * p * u_scale;
  float s = q.x;
  float amp = 0.1 + 0.12 * u_warp;
  float a1 = 1.5 * s + layer + 2.0 * ph;
  float a2 = 2.9 * s + 2.0 * layer - ph;
  float wobble = 0.03 * flowNoise(vec2(s * 0.6, layer), layer);
  float centre = offset + amp * turnSin(a1, t1) + 0.04 * turnSin(a2, t2) + wobble;
  float dc = amp * 1.5 * ribbonCos(a1, t1) + 0.116 * ribbonCos(a2, t2);
  float dist = (q.y - centre) / sqrt(1.0 + dc * dc);

  float twist = (0.6 + 1.1 * u_warp) * s + 1.7 * layer + 0.6 + 1.3 * ph;
  float turn = ribbonCos(twist, t1);
  float facing = abs(turn);
  float width = (0.24 - 0.08 * far) * (0.14 + 0.86 * facing) + 0.002;
  float u = dist / width;
  float side = turn / (facing + 0.12);

  float focus = smoothstep(-0.4, 0.8, sin(0.9 * s + 1.3 * layer + 0.5 - ph));
  float px = u_scale / min(u_full.x, u_full.y);
  float soft = 1.5 * px + (0.006 + 0.055 * u_blur) * (1.0 - focus) + 0.04 * far * (0.4 + u_blur);
  float alpha = 1.0 - smoothstep(width - soft, width + soft, abs(dist));

  float slide = 0.22 * sin(0.8 * s + 2.3 * layer + ph);
  float across = clamp(0.5 + 0.5 * u * side + slide, 0.0, 1.0);
  vec3 col = ramp(across);
  col = labMix(col, u_bg, 0.18 * (1.0 - smoothstep(-0.6, 0.0, side)) + 0.25 * far);
  float curl = exp(-pow((u * side - 0.25) / 0.45, 2.0)) * facing;
  col.x += (0.07 - 0.05 * lightBg) * curl;
  float lit = abs(0.85 * turn - 0.5 * turnSin(twist, t1));
  col.x *= mix(mix(0.62, 0.84, lightBg), 1.04, lit);
  float edge = smoothstep(0.7, 1.0, abs(u)) * facing;
  col = labMix(col, labMix(ramp(1.0 - across), vec3(1.0, 0.0, 0.0), 0.5 - 0.5 * lightBg), 0.35 * edge);

  float opacity = mix(0.88, 0.72, lightBg) - 0.28 * far;
  float halo = exp(-max(abs(dist) - width, 0.0) / (0.04 + 0.09 * u_blur)) * (1.0 - lightBg);
  lab = labMix(lab, col, 0.24 * halo * opacity);
  lab = labMix(lab, col, alpha * opacity);
  float crease = exp(-pow(dist / (0.003 + soft), 2.0)) * pow(1.0 - facing, 6.0);
  vec3 hot = labMix(ramp(0.5), vec3(1.0, 0.0, 0.0), 0.6 - 0.6 * lightBg);
  lab = labMix(lab, hot, clamp(crease * opacity, 0.0, 1.0));
  return lab;
}

vec3 kindColor(vec2 p, vec2 uv) {
  float sa = seedAngle();
  vec2 t1 = loopTurn();
  vec2 t2 = vec2(t1.x * t1.x - t1.y * t1.y, 2.0 * t1.x * t1.y);
  float lightBg = smoothstep(0.55, 0.75, u_bg.x);
  float a0 = 0.32 * sin(sa) + 0.18;
  float a1 = a0 - (0.72 + 0.25 * cos(sa * 1.3));
  vec3 lab = u_bg;
  lab = ribbonLayer(lab, p, a1, -0.07 * sin(sa * 1.7), 3.0, 1.0, sa * 1.7, t1, t2, lightBg);
  lab = ribbonLayer(lab, p, a0, 0.05 * cos(sa * 2.1), 1.0, 0.0, sa * 1.7, t1, t2, lightBg);
  return filmGrade(lab);
}
`

const SILK_GLSL = `
float silkPhase(vec2 q, vec2 t1, vec2 t2, float ph) {
  float x = q.x;
  float centre = 0.075 * turnSin(1.25 * x + 0.7 + ph, t1) + 0.05 * turnSin(2.7 * x - 1.9 + 2.0 * ph, t2);
  float spread = 1.0 + 0.22 * turnSin(1.6 * x + 2.1 - ph, t1) + 0.3 * sin(0.9 * x + 4.0 + 3.0 * ph);
  float twist = flowNoise(vec2(x * 0.5, q.y * 0.8), 2.0);
  return (q.y - centre) * spread + (0.02 + 0.07 * u_warp) * twist;
}

vec3 kindColor(vec2 p, vec2 uv) {
  float sa = seedAngle();
  float tilt = 0.35 * sin(sa);
  vec2 q = rot2(tilt) * p;
  q.y -= 0.02 + 0.1 * cos(sa * 1.7);
  float ph = sa * 2.3;
  vec2 t1 = loopTurn();
  vec2 t2 = vec2(t1.x * t1.x - t1.y * t1.y, 2.0 * t1.x * t1.y);

  float e = 0.0025;
  float v = silkPhase(q, t1, t2, ph);
  vec2 grad = vec2(silkPhase(q + vec2(e, 0.0), t1, t2, ph) - v, silkPhase(q + vec2(0.0, e), t1, t2, ph) - v) / e;

  float x = q.x;
  float bend = 0.45 * turnSin(1.1 * x + 0.4 + ph, t1) + 0.2 * sin(2.3 * x + 1.0 - ph);
  float f1 = 5.5 * u_scale * (0.8 + 0.45 * fract(sa * 1.37));
  float phi1 = v * f1 + bend;
  vec2 slope = 0.7 * cos(phi1) * grad * f1;
  vec3 n = normalize(vec3(-slope, 1.0));

  vec3 light = normalize(vec3(0.3 * cos(sa * 2.3), 0.85, 0.4));
  float diffuse = 0.5 + 0.5 * dot(n, light);
  diffuse *= diffuse;
  vec2 r = 2.0 * n.z * n.xy;
  float w = mix(0.07, 0.3, u_blur);
  float key = exp(-pow((r.y - 0.42) / w, 2.0));
  float fill = exp(-pow((r.y - 0.12) / (2.4 * w), 2.0));
  float spec = key * (0.75 + 0.25 * diffuse) + 0.38 * fill;

  float lightBg = smoothstep(0.55, 0.75, u_bg.x);
  vec3 body = mix(
    labMix(u_bg, paletteColor(0), smoothstep(0.12, 0.9, diffuse)),
    labMix(paletteColor(0), u_bg, 0.15 + 0.85 * diffuse),
    lightBg
  );
  float facing = smoothstep(-0.25, 0.25, n.x);
  vec3 tint = labMix(paletteColor(1), paletteColor(u_count > 2 ? 2 : 1), facing);
  vec3 lab = labMix(body, tint, clamp(spec, 0.0, 1.0));
  lab.x += (0.28 - 0.22 * lightBg) * spec * spec;

  float top = 0.16;
  float px = length(grad) / min(u_full.x, u_full.y);
  float soft = max(px * 1.5, 1e-4) + 0.03 * u_blur;
  float below = top - v;
  float mask = smoothstep(-soft, soft, below);
  float fade = exp(-max(below, 0.0) * mix(1.8, 1.2, u_blur));
  float rim = exp(-pow(below / (soft + 0.006), 2.0));

  vec3 back = labMix(u_bg, paletteColor(0), 0.14 * exp(-abs(below) * 5.0));
  vec3 outLab = labMix(back, lab, mask * fade);
  float catchLight = 0.45 + 0.55 * smoothstep(-0.6, 0.8, flowNoise(vec2(q.x * 0.9, 3.0), 5.0));
  outLab = labMix(outLab, paletteColor(1), 0.85 * rim * catchLight);
  return filmGrade(outLab);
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

void main() {
  vec2 px = vec2(gl_FragCoord.x, u_full.y - gl_FragCoord.y);
  vec2 uv = px / u_full;
  vec2 p = (px - 0.5 * u_full) / min(u_full.x, u_full.y);
  p.y = -p.y;

  vec3 rgb = linearToSrgb(oklabToLinear(kindColor(p, uv)));

  uvec2 ip = uvec2(px);
  uint frame = uint(u_frame);
  float n = hash01(ip, frame * 2u + 1u) + hash01(ip, frame * 2u + 2u) - 1.0;
  float lum = dot(rgb, vec3(0.2126, 0.7152, 0.0722));
  float amp = u_grain * 0.2 * (0.55 + 0.9 * lum * (1.0 - lum)) + (1.0 / 255.0);
  rgb += n * amp;

  outColor = vec4(clamp(rgb, 0.0, 1.0), 1.0);
}
`

function fallbackGradientCss(params: LedgerGradientParams): string {
  const c0 = params.colors[0] ?? '#F97316'
  const c1 = params.colors[1] ?? '#38BDF8'
  const c2 = params.colors[2] ?? '#EA6C0A'
  return [
    `linear-gradient(155deg, transparent 22%, color-mix(in oklab, ${c0} 48%, transparent) 42%, color-mix(in oklab, ${c1} 42%, transparent) 58%, transparent 78%)`,
    `linear-gradient(28deg, transparent 35%, color-mix(in oklab, ${c2} 36%, transparent) 52%, transparent 72%)`,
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
  const programs = new Map<
    RibbonKind,
    {
      program: WebGLProgram
      uFull: WebGLUniformLocation | null
      uLoop: WebGLUniformLocation | null
      uSeed: WebGLUniformLocation | null
      uScale: WebGLUniformLocation | null
      uWarp: WebGLUniformLocation | null
      uBlur: WebGLUniformLocation | null
      uGrain: WebGLUniformLocation | null
      uFrame: WebGLUniformLocation | null
      uColors: WebGLUniformLocation | null
      uCount: WebGLUniformLocation | null
      uBg: WebGLUniformLocation | null
    }
  >()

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

  const getProgram = (kind: RibbonKind) => {
    const existing = programs.get(kind)
    if (existing) return existing
    const vs = compileShader(context, context.VERTEX_SHADER, VERTEX_SHADER)
    const body = kind === 'silk' ? SILK_GLSL : RIBBON_GLSL
    const fs = compileShader(
      context,
      context.FRAGMENT_SHADER,
      `${FRAGMENT_PRELUDE}\n${body}\n${FRAGMENT_POSTLUDE}`
    )
    if (!vs || !fs) return null
    const program = context.createProgram()
    if (!program) return null
    context.attachShader(program, vs)
    context.attachShader(program, fs)
    context.bindAttribLocation(program, 0, 'a_position')
    context.linkProgram(program)
    context.deleteShader(vs)
    context.deleteShader(fs)
    if (!context.getProgramParameter(program, context.LINK_STATUS)) {
      context.deleteProgram(program)
      return null
    }
    const info = {
      program,
      uFull: context.getUniformLocation(program, 'u_full'),
      uLoop: context.getUniformLocation(program, 'u_loop'),
      uSeed: context.getUniformLocation(program, 'u_seed'),
      uScale: context.getUniformLocation(program, 'u_scale'),
      uWarp: context.getUniformLocation(program, 'u_warp'),
      uBlur: context.getUniformLocation(program, 'u_blur'),
      uGrain: context.getUniformLocation(program, 'u_grain'),
      uFrame: context.getUniformLocation(program, 'u_frame'),
      uColors: context.getUniformLocation(program, 'u_colors'),
      uCount: context.getUniformLocation(program, 'u_count'),
      uBg: context.getUniformLocation(program, 'u_bg'),
    }
    programs.set(kind, info)
    return info
  }

  const renderFrame = (timeSeconds: number) => {
    if (disposed || context.isContextLost()) return
    const width = canvas.width
    const height = canvas.height
    if (width === 0 || height === 0) return
    const info = getProgram(params.kind)
    if (!info) return

    const wrapped =
      ((timeSeconds % params.loopSeconds) + params.loopSeconds) %
      params.loopSeconds
    const phase = (2 * Math.PI * wrapped) / params.loopSeconds
    const radius = params.speed * 0.6
    const lx = Math.cos(phase) * radius
    const ly = Math.sin(phase) * radius
    const [sx, sy] = seedOffset(params.seed)
    const bgLab = srgbToOklab(parseHex(params.background))
    const palette = new Float32Array(18)
    const count = Math.min(6, Math.max(2, params.colors.length))
    for (let i = 0; i < count; i += 1) {
      const lab = srgbToOklab(parseHex(params.colors[i] ?? '#F97316'))
      palette.set([lab[0], lab[1], lab[2]], i * 3)
    }
    const period = Math.max(1, Math.round(params.loopSeconds * 60))
    const frameIndex = Math.floor(timeSeconds * 60) % period

    context.viewport(0, 0, width, height)
    context.useProgram(info.program)
    context.bindVertexArray(vao)
    context.uniform2f(info.uFull, width, height)
    context.uniform2f(info.uLoop, lx, ly)
    context.uniform2f(info.uSeed, sx, sy)
    context.uniform1f(info.uScale, params.scale)
    context.uniform1f(info.uWarp, params.warp)
    context.uniform1f(info.uBlur, params.blur)
    context.uniform1f(info.uGrain, params.grain)
    context.uniform1f(info.uFrame, frameIndex)
    context.uniform3fv(info.uColors, palette)
    context.uniform1i(info.uCount, count)
    context.uniform3f(info.uBg, bgLab[0], bgLab[1], bgLab[2])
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
      document.removeEventListener('visibilitychange', onVisibility)
      motionQuery.removeEventListener('change', onMotionChange)
      if (!context.isContextLost()) {
        for (const info of programs.values()) {
          context.deleteProgram(info.program)
        }
        context.deleteBuffer(buffer)
        context.deleteVertexArray(vao)
      }
      programs.clear()
    },
  }
}
