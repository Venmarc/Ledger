import * as THREE from 'three'

const NOISE_GLSL = `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0);
  const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy));
  vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz);
  vec3 l=1.0-g;
  vec3 i1=min(g.xyz,l.zxy);
  vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx;
  vec3 x2=x0-i2+C.yyy;
  vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(
      i.z+vec4(0.0,i1.z,i2.z,1.0))
    + i.y+vec4(0.0,i1.y,i2.y,1.0))
    + i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857;
  vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z);
  vec4 x_=floor(j*ns.z);
  vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy;
  vec4 y=y_*ns.x+ns.yyyy;
  vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy);
  vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0;
  vec4 s1=floor(b1)*2.0+1.0;
  vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;
  vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x);
  vec3 p1=vec3(a0.zw,h.y);
  vec3 p2=vec3(a1.xy,h.z);
  vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x;p1*=norm.y;p2*=norm.z;p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0);
  m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
`

function poissonDisc(
  size: number,
  minDist: number,
  maxDist: number,
  tries = 20,
  rng: () => number = Math.random
): [number, number][] {
  const cell = Math.max(minDist, 1) / Math.SQRT2
  const gw = Math.ceil(size / cell)
  const grid: number[] = new Array(gw * gw).fill(-1)
  const pts: [number, number][] = []
  const active: number[] = []

  const fits = (p: [number, number], md: number): boolean => {
    if (p[0] < 0 || p[1] < 0 || p[0] >= size || p[1] >= size) return false
    const gx = Math.floor(p[0] / cell)
    const gy = Math.floor(p[1] / cell)
    const r = Math.ceil(md / cell)
    const md2 = md * md
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const nx = gx + dx
        const ny = gy + dy
        if (nx < 0 || ny < 0 || nx >= gw || ny >= gw) continue
        const idx = grid[ny * gw + nx]
        if (idx < 0) continue
        const q = pts[idx]
        const ddx = q[0] - p[0]
        const ddy = q[1] - p[1]
        if (ddx * ddx + ddy * ddy < md2) return false
      }
    }
    return true
  }

  const first: [number, number] = [rng() * size, rng() * size]
  pts.push(first)
  active.push(0)
  grid[Math.floor(first[1] / cell) * gw + Math.floor(first[0] / cell)] = 0

  while (active.length) {
    const ai = Math.floor(rng() * active.length)
    const cur = pts[active[ai]]
    let placed = false
    for (let t = 0; t < tries; t++) {
      const a = rng() * Math.PI * 2
      const d = minDist + (maxDist - minDist) * rng()
      const np: [number, number] = [
        cur[0] + Math.cos(a) * d,
        cur[1] + Math.sin(a) * d,
      ]
      const md = minDist + (maxDist - minDist) * rng()
      if (fits(np, md)) {
        pts.push(np)
        grid[Math.floor(np[1] / cell) * gw + Math.floor(np[0] / cell)] =
          pts.length - 1
        active.push(pts.length - 1)
        placed = true
        break
      }
    }
    if (!placed) active.splice(ai, 1)
  }
  return pts
}

function hash1(n: number): number {
  const s = Math.sin(n) * 43758.5453123
  return s - Math.floor(s)
}

function vnoise(x: number): number {
  const i = Math.floor(x)
  const f = x - i
  const u = f * f * (3 - 2 * f)
  return hash1(i) * (1 - u) + hash1(i + 1) * u
}

const SIM_VERT = `
void main(){ gl_Position = vec4(position, 1.0); }
`

const SIM_FRAG_RING = `
precision highp float;
uniform sampler2D uPosition;
uniform sampler2D uPosRefs;
uniform vec2 uRingPos;
uniform float uTime;
uniform float uRingRadius;
uniform float uRingWidth;
uniform float uRingWidth2;
uniform float uRingDisplacement;
${NOISE_GLSL}
void main(){
  vec2 simTC = gl_FragCoord.xy / vec2(256.0);
  vec4 pFrame = texture2D(uPosition, simTC);
  float scale = pFrame.z;
  float velocity = pFrame.w;
  vec2 refPos = texture2D(uPosRefs, simTC).xy;

  float time = uTime * .5;
  vec2 cur = refPos;
  vec2 pos = pFrame.xy * .8;

  float dist = distance(cur, uRingPos);
  float n0 = snoise(vec3(cur * .2 + vec2(18.4924, 72.9744), time * .5));
  float dist1 = distance(cur + n0 * .005, uRingPos);

  float t  = smoothstep(uRingRadius - uRingWidth * 2., uRingRadius, dist)
           - smoothstep(uRingRadius, uRingRadius + uRingWidth, dist1);
  float t2 = smoothstep(uRingRadius - uRingWidth2 * 2., uRingRadius, dist)
           - smoothstep(uRingRadius, uRingRadius + uRingWidth2, dist1);
  float t3 = 1.0 - smoothstep(uRingRadius, uRingRadius + uRingWidth2, dist);
  t  = max(t, 0.0);
  t2 = max(t2, 0.0);
  t  = t * t;
  float t2b = t2 * t2 * t2;
  t2 = t2b * t2b;
  t += t2 * 5.;
  t += t3 * .4;
  t += snoise(vec3(cur * 30. + vec2(11.4924, 12.9744), time * .5)) * t3 * .5;
  float nS = max((snoise(vec3(cur * 2. + vec2(18.4924, 72.9744), time * .5)) + 1.5) * .5, 0.0);
  t += (nS * nS) * .6;

  float n1 = snoise(vec3(cur * 4.  + vec2(88.494, 32.4397),  time * .35));
  float n2 = snoise(vec3(cur * 4.  + vec2(50.904, 120.947),  time * .35));
  float n3 = snoise(vec3(cur * 20. + vec2(18.4924, 72.9744), time * .5));
  float n4 = snoise(vec3(cur * 20. + vec2(50.904, 120.947),  time * .5));

  vec2 disp = vec2(n1, n2) * .03 + vec2(n3, n4) * .005;
  disp.x += sin(refPos.x * 20. + time * 4.) * .02 * clamp(dist, 0., 1.);
  disp.y += cos(refPos.y * 20. + time * 3.) * .02 * clamp(dist, 0., 1.);

  pos -= (uRingPos - (cur + disp)) * pow(max(t2, 0.0), .375) * uRingDisplacement;

  float scaleDiff = (t - scale) * .2;
  scale += scaleDiff;

  vec2 finalPos = cur + disp + pos * .25;
  velocity *= .5;
  velocity += scale * .25;

  gl_FragColor = vec4(finalPos, scale, velocity);
}
`

const RENDER_VERT = `
precision highp float;
attribute vec4 seeds;
uniform sampler2D uPosition;
uniform float uTime;
uniform float uParticleScale;
uniform float uPixelRatio;
varying vec4 vSeeds;
varying float vVelocity;
varying vec2 vLocalPos;
varying vec2 vScreenPos;
varying float vScale;
void main(){
  vec4 pos = texture2D(uPosition, uv);
  vSeeds = seeds;
  vVelocity = pos.w;
  vScale = pos.z;
  vLocalPos = pos.xy;
  vec4 viewSpace = modelViewMatrix * vec4(vec3(pos.xy, 0.), 1.0);
  gl_Position = projectionMatrix * viewSpace;
  vScreenPos = gl_Position.xy;
  gl_PointSize = (vScale * 7.) * (uPixelRatio * 0.5) * uParticleScale;
}
`

const RENDER_FRAG = `
precision highp float;
varying vec4 vSeeds;
varying vec2 vScreenPos;
varying vec2 vLocalPos;
varying float vScale;
varying float vVelocity;
uniform vec3 uColor1;
uniform vec3 uColor2;
uniform vec3 uColor3;
uniform vec2 uRingPos;
uniform vec2 uRez;
uniform float uAlpha;
uniform float uTime;
uniform int uColorScheme;
${NOISE_GLSL}
float sdRoundBox(in vec2 p, in vec2 b, in vec4 r){
  r.xy = (p.x > 0.0) ? r.xy : r.zw;
  r.x  = (p.y > 0.0) ? r.x  : r.y;
  vec2 q = abs(p) - b + r.x;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r.x;
}
vec2 rotate(vec2 v, float a){
  float s = sin(a); float c = cos(a);
  mat2 m = mat2(c, s, -s, c);
  return m * v;
}
void main(){
  float noiseAngle = snoise(vec3(vLocalPos * 10. + vec2(18.4924, 72.9744), uTime * .85));
  float noiseColor = snoise(vec3(vLocalPos * 2. + vec2(74.664, 91.556), uTime * .5));
  noiseColor = (noiseColor + 1.) * .5;

  float angle = atan(vLocalPos.y - uRingPos.y, vLocalPos.x - uRingPos.x);

  vec2 uv = gl_PointCoord.xy;
  uv -= vec2(0.5);
  uv.y *= -1.;
  uv = rotate(uv, -angle + noiseAngle * .5);

  float h = 0.8;
  float nc = clamp(noiseColor, 0.0, 1.0);
  float progress = smoothstep(0., .75, nc * nc);
  vec3 col = mix(
    mix(uColor1, uColor2, progress / h),
    mix(uColor2, uColor3, (progress - h) / (1.0 - h)),
    step(h, progress)
  );

  float rounded = sdRoundBox(uv, vec2(0.5, 0.2), vec4(.25));
  rounded = 1.0 - smoothstep(0., .1, rounded);

  float a = uAlpha * rounded * smoothstep(0.1, 0.2, vScale);
  if (a < 0.01) discard;

  vec3 color = clamp(col, 0., 1.);
  color = mix(color, color * clamp(vVelocity, 0.35, 1.), float(uColorScheme));
  gl_FragColor = vec4(color, clamp(a, 0., 1.));
}
`

export interface SwarmOptions {
  theme?: 'dark' | 'light'
  density?: number
  particlesScale?: number
  meshScale?: number
  colors?: [string, string, string]
  alpha?: number
  ringWidth?: number
  ringWidth2?: number
  ringDisplacement?: number
}

const SIZE = 256

const DEFAULT_DARK_COLORS: [string, string, string] = [
  '#38BDF8',
  '#60A5FA',
  '#F97316',
]
const DEFAULT_LIGHT_COLORS: [string, string, string] = [
  '#0284C7',
  '#EA580C',
  '#F59E0B',
]

export class ParticleSwarm {
  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera: THREE.PerspectiveCamera
  private clock = new THREE.Clock()
  private simScene = new THREE.Scene()
  private simCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private simGeo!: THREE.PlaneGeometry
  private rtA!: THREE.WebGLRenderTarget
  private rtB!: THREE.WebGLRenderTarget
  private posTex!: THREE.DataTexture
  private refTex!: THREE.DataTexture
  private simMat!: THREE.ShaderMaterial
  private renderMat!: THREE.ShaderMaterial
  private points!: THREE.Points

  private theme: 'dark' | 'light'
  private count = 0
  private everRendered = false
  private time = 0
  private lastT = 0
  private frameNo = 0
  private skip = 2
  private rafId = 0
  private running = false

  private pointerPos = new THREE.Vector2(0, 0)
  private ringPos = new THREE.Vector2(0, 0)
  private cursorGoal = new THREE.Vector2(0, 0)
  private hasPointer = false

  private opts: Required<
    Pick<SwarmOptions, 'density' | 'particlesScale' | 'meshScale'>
  > &
    SwarmOptions

  constructor(
    private container: HTMLElement,
    opts: SwarmOptions = {}
  ) {
    this.theme = opts.theme ?? 'dark'
    this.opts = {
      density: opts.density ?? 220,
      particlesScale: opts.particlesScale ?? 0.46,
      meshScale: opts.meshScale ?? 5,
      ...opts,
    }

    const w = container.offsetWidth || 800
    const h = container.offsetHeight || 600
    const pr = Math.min(window.devicePixelRatio || 1, 2)

    this.renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: 'high-performance',
      precision: 'highp',
      preserveDrawingBuffer: true,
    })
    this.renderer.extensions.get('EXT_color_buffer_float')
    this.renderer.extensions.get('EXT_color_buffer_half_float')
    this.renderer.setPixelRatio(pr)
    const scale = 0.75
    this.renderer.setSize(w * scale, h * scale, false)
    this.renderer.setClearColor(0x000000, 0)
    container.appendChild(this.renderer.domElement)
    this.renderer.domElement.style.display = 'block'
    this.renderer.domElement.style.width = '100%'
    this.renderer.domElement.style.height = '100%'

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 100)
    this.camera.position.z = 3.1

    this.buildState()
    this.buildMaterials()
    this.buildPoints()
    this.loop = this.loop.bind(this)
  }

  private buildState() {
    const map = (v: number, a: number, b: number, c: number, d: number) =>
      ((v - a) * (d - c)) / (b - a) + c
    const minD = map(this.opts.density, 0, 300, 10, 2)
    const maxD = map(this.opts.density, 0, 300, 11, 3)
    const pts = poissonDisc(500, minD, maxD, 20).slice(0, SIZE * SIZE)
    this.count = pts.length

    const isWebGL2 = this.renderer.capabilities.isWebGL2
    const canRenderFloat = isWebGL2
      ? this.renderer.extensions.has('EXT_color_buffer_float')
      : this.renderer.extensions.has('WEBGL_color_buffer_float') &&
        this.renderer.extensions.has('OES_texture_float')
    const texType = canRenderFloat ? THREE.FloatType : THREE.HalfFloatType

    if (texType === THREE.FloatType) {
      const data = new Float32Array(SIZE * SIZE * 4)
      for (let i = 0; i < this.count; i++) {
        data[i * 4 + 0] = (pts[i][0] - 250) / 250
        data[i * 4 + 1] = (pts[i][1] - 250) / 250
        data[i * 4 + 2] = 0
        data[i * 4 + 3] = 0
      }
      this.posTex = new THREE.DataTexture(
        data,
        SIZE,
        SIZE,
        THREE.RGBAFormat,
        THREE.FloatType
      )
    } else {
      const data = new Uint16Array(SIZE * SIZE * 4)
      for (let i = 0; i < this.count; i++) {
        data[i * 4 + 0] = THREE.DataUtils.toHalfFloat((pts[i][0] - 250) / 250)
        data[i * 4 + 1] = THREE.DataUtils.toHalfFloat((pts[i][1] - 250) / 250)
        data[i * 4 + 2] = 0
        data[i * 4 + 3] = 0
      }
      this.posTex = new THREE.DataTexture(
        data,
        SIZE,
        SIZE,
        THREE.RGBAFormat,
        THREE.HalfFloatType
      )
    }
    this.posTex.minFilter = THREE.NearestFilter
    this.posTex.magFilter = THREE.NearestFilter
    this.posTex.wrapS = THREE.ClampToEdgeWrapping
    this.posTex.wrapT = THREE.ClampToEdgeWrapping
    this.posTex.needsUpdate = true
    this.refTex = this.posTex.clone()
    this.refTex.needsUpdate = true

    const mkRT = () =>
      new THREE.WebGLRenderTarget(SIZE, SIZE, {
        wrapS: THREE.ClampToEdgeWrapping,
        wrapT: THREE.ClampToEdgeWrapping,
        minFilter: THREE.NearestFilter,
        magFilter: THREE.NearestFilter,
        format: THREE.RGBAFormat,
        type: texType,
        depthBuffer: false,
        stencilBuffer: false,
      })
    this.rtA = mkRT()
    this.rtB = mkRT()
  }

  private buildMaterials() {
    const dark = this.theme === 'dark'
    const colors =
      this.opts.colors ?? (dark ? DEFAULT_DARK_COLORS : DEFAULT_LIGHT_COLORS)
    const alpha = this.opts.alpha ?? (dark ? 0.72 : 0.64)

    this.simMat = new THREE.ShaderMaterial({
      uniforms: {
        uPosition: { value: null },
        uPosRefs: { value: this.refTex },
        uRingPos: { value: this.ringPos },
        uRingRadius: { value: 0.175 },
        uRingWidth: { value: this.opts.ringWidth ?? 0.006 },
        uRingWidth2: { value: this.opts.ringWidth2 ?? 0.14 },
        uRingDisplacement: { value: this.opts.ringDisplacement ?? 0.62 },
        uTime: { value: 0 },
      },
      vertexShader: SIM_VERT,
      fragmentShader: SIM_FRAG_RING,
      depthTest: false,
      depthWrite: false,
    })
    this.simGeo = new THREE.PlaneGeometry(2, 2)
    this.simScene.add(new THREE.Mesh(this.simGeo, this.simMat))

    this.renderMat = new THREE.ShaderMaterial({
      uniforms: {
        uPosition: { value: null },
        uTime: { value: 0 },
        uColor1: { value: new THREE.Color(colors[0]) },
        uColor2: { value: new THREE.Color(colors[1]) },
        uColor3: { value: new THREE.Color(colors[2]) },
        uRingPos: { value: this.ringPos },
        uRez: {
          value: new THREE.Vector2(
            this.renderer.domElement.width,
            this.renderer.domElement.height
          ),
        },
        uAlpha: { value: alpha },
        uParticleScale: { value: this.particleScale() },
        uPixelRatio: { value: this.renderer.getPixelRatio() },
        uColorScheme: { value: dark ? 0 : 1 },
      },
      vertexShader: RENDER_VERT,
      fragmentShader: RENDER_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    })
  }

  private buildPoints() {
    const geo = new THREE.BufferGeometry()
    const positions = new Float32Array(this.count * 3)
    const uvs = new Float32Array(this.count * 2)
    const seeds = new Float32Array(this.count * 4)
    for (let i = 0; i < this.count; i++) {
      uvs[i * 2] = (i % SIZE) / SIZE
      uvs[i * 2 + 1] = Math.floor(i / SIZE) / SIZE
      seeds[i * 4] = Math.random()
      seeds[i * 4 + 1] = Math.random()
      seeds[i * 4 + 2] = Math.random()
      seeds[i * 4 + 3] = Math.random()
    }
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2))
    geo.setAttribute('seeds', new THREE.BufferAttribute(seeds, 4))
    this.points = new THREE.Points(geo, this.renderMat)
    this.points.scale.setScalar(this.opts.meshScale)
    this.scene.add(this.points)
  }

  private particleScale(): number {
    const px = Math.max(this.container.offsetWidth || 800, 640)
    return (px / 2000) * this.opts.particlesScale
  }

  setPointer(ndcX: number, ndcY: number) {
    const halfH = Math.tan((40 * Math.PI) / 360) * this.camera.position.z
    const halfW = halfH * this.camera.aspect
    this.pointerPos.set(
      (ndcX * halfW) / this.opts.meshScale,
      (ndcY * halfH) / this.opts.meshScale
    )
    this.hasPointer = true
  }

  clearPointer() {
    this.hasPointer = false
  }

  setTheme(
    theme: 'dark' | 'light',
    colors?: [string, string, string],
    alpha?: number
  ) {
    this.theme = theme
    const dark = theme === 'dark'
    const c = colors ?? (dark ? DEFAULT_DARK_COLORS : DEFAULT_LIGHT_COLORS)
    ;(this.renderMat.uniforms.uColor1.value as THREE.Color).set(c[0])
    ;(this.renderMat.uniforms.uColor2.value as THREE.Color).set(c[1])
    ;(this.renderMat.uniforms.uColor3.value as THREE.Color).set(c[2])
    this.renderMat.uniforms.uAlpha.value = alpha ?? (dark ? 0.72 : 0.64)
    this.renderMat.uniforms.uColorScheme.value = dark ? 0 : 1
    if (!this.running && this.everRendered) {
      this.renderCurrentFrame(this.time)
    }
  }

  renderStill() {
    for (let i = 0; i < 18; i++) {
      this.stepSim(i * 0.05)
    }
    this.renderCurrentFrame(0.9)
  }

  start() {
    if (this.running) return
    this.running = true
    this.lastT = 0
    this.clock.start()
    if (!this.everRendered) {
      for (let i = 0; i < 10; i++) {
        this.stepSim(i * 0.04)
      }
      this.renderCurrentFrame(0.4)
    }
    this.rafId = requestAnimationFrame(this.loop)
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.rafId)
    this.clock.stop()
  }

  resize() {
    const w = this.container.offsetWidth
    const h = this.container.offsetHeight
    if (!w || !h) return
    this.renderer.setSize(w * 0.75, h * 0.75, false)
    this.camera.aspect = w / h
    this.camera.updateProjectionMatrix()
    this.renderMat.uniforms.uRez.value.set(
      this.renderer.domElement.width,
      this.renderer.domElement.height
    )
    this.renderMat.uniforms.uParticleScale.value = this.particleScale()
    this.renderMat.uniforms.uPixelRatio.value = this.renderer.getPixelRatio()
    if (!this.running && this.everRendered) {
      this.renderCurrentFrame(this.time)
    }
  }

  dispose() {
    this.stop()
    this.points.geometry.dispose()
    this.simGeo.dispose()
    this.simMat.dispose()
    this.renderMat.dispose()
    this.rtA.dispose()
    this.rtB.dispose()
    this.posTex.dispose()
    this.refTex.dispose()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.renderer.domElement.remove()
  }

  private stepSim(t: number) {
    this.simMat.uniforms.uPosition.value = this.everRendered
      ? this.rtA.texture
      : this.refTex
    this.simMat.uniforms.uTime.value = t
    this.renderer.setRenderTarget(this.rtB)
    this.renderer.render(this.simScene, this.simCam)
    this.renderer.setRenderTarget(null)

    const tmp = this.rtA
    this.rtA = this.rtB
    this.rtB = tmp
    this.everRendered = true
  }

  private renderCurrentFrame(t: number) {
    this.renderMat.uniforms.uPosition.value = this.everRendered
      ? this.rtA.texture
      : this.refTex
    this.renderMat.uniforms.uTime.value = t
    this.renderer.autoClear = false
    this.renderer.clear()
    this.renderer.render(this.scene, this.camera)
  }

  private loop() {
    if (!this.running) return
    this.rafId = requestAnimationFrame(this.loop)
    this.frameNo++
    if (this.frameNo % this.skip !== 0) return

    const frameStart = performance.now()
    const t = this.clock.getElapsedTime()
    const dt = Math.min(0.1, Math.max(0, t - this.lastT))
    this.lastT = t
    this.time += dt

    const nx =
      (vnoise(this.time * 0.66 + 94.234) - 0.5) *
      2 *
      (this.hasPointer ? 0.1 : 0.2)
    const ny =
      (vnoise(this.time * 0.75 + 21.028) - 0.5) *
      2 *
      (this.hasPointer ? 0.1 : 0.1)
    if (this.hasPointer) {
      this.cursorGoal.set(
        this.pointerPos.x + nx * 0.5,
        this.pointerPos.y + ny * 0.5
      )
    } else {
      this.cursorGoal.set(nx * 1.2, ny * 0.6)
    }
    const rate = this.hasPointer ? 0.025 : 0.012
    this.ringPos.x += (this.cursorGoal.x - this.ringPos.x) * rate
    this.ringPos.y += (this.cursorGoal.y - this.ringPos.y) * rate

    this.simMat.uniforms.uRingRadius.value =
      0.175 + Math.sin(this.time) * 0.03 + Math.cos(this.time * 3) * 0.02

    this.stepSim(t)
    this.renderCurrentFrame(t)

    const cost = performance.now() - frameStart
    if (cost > 24) this.skip = Math.min(this.skip + 1, 5)
    else if (cost < 12) this.skip = Math.max(this.skip - 1, 1)
  }
}
