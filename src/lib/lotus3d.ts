/**
 * The gold lotus as a solid object: the logo's own outline pushed out into a relief,
 * lit like polished brass and turned in the light. Plain WebGL, so it adds no library.
 * lotus-relief.webp holds four grey pictures: the surface direction (left-right, up-down)
 * above, the outline and the height below.
 */
const COLS = 144
const ROWS = 78
const BACKS = 12

/* `turn` is in both shaders, so both must give it the same precision or they do not link */
const VERTEX = `
attribute vec2 p; uniform sampler2D map; uniform mediump mat3 turn; uniform float layer;
varying vec2 uv; varying float back;
void main() {
  uv = mix(vec2(.004), vec2(.996), p); back = layer; // clear of the neighbouring picture
  float z = layer > 0. ? -.011 * layer : texture2D(map, uv * .5 + vec2(.5)).r * .13;
  vec3 at = turn * vec3((p.x - .5) * 1.72, (.5 - p.y) * .925, z);
  float w = 3.4 - at.z;
  gl_Position = vec4(at.x * 3.4, at.y * 3.4 * 1.8, -at.z, w);
}`

const FRAGMENT = `
precision mediump float;
uniform sampler2D map; uniform mediump mat3 turn; varying vec2 uv; varying float back;
float bump(float a, float c, float s) { a = (a - c) / s; return exp(-a * a); }
vec3 gold(float l) {
  vec3 c = mix(vec3(.33,.15,0.), vec3(.60,.40,.075), smoothstep(0., .3, l));
  c = mix(c, vec3(.80,.57,.165), smoothstep(.3, .56, l));
  c = mix(c, vec3(.976,.81,.416), smoothstep(.56, .82, l));
  return mix(c, vec3(1.,.97,.80), smoothstep(.82, 1., l));
}
void main() {
  float a = smoothstep(.3, .7, texture2D(map, uv * .5 + vec2(0., .5)).r);
  if (a < .02) discard;
  if (back > .5) { gl_FragColor = vec4(gold(.12 + .015 * back) * a, a); return; }
  vec2 s = vec2(texture2D(map, uv * .5).r, texture2D(map, uv * .5 + vec2(.5, 0.)).r) * 2. - 1.;
  vec3 n = turn * vec3(s, sqrt(max(0., 1. - dot(s, s))));
  vec3 r = vec3(2. * n.z * n.xy + vec2(uv.x - .5, .5 - uv.y) * vec2(.35, .55), 0.);
  float l = .5 + .2 * smoothstep(-.1, .7, r.y) - .24 * bump(r.y, -.42, .27) + .16 * bump(r.y, -.85, .2);
  l += .55 * bump(r.x, -.38, .3) * bump(r.y, .52, .28) + .3 * bump(r.x, .62, .18) * smoothstep(-.3, .3, r.y);
  gl_FragColor = vec4(gold(clamp(l, 0., 1.)) * a, a);
}`

/** Returns a function that stops it, or null where WebGL is missing. */
export function turnLotus(canvas: HTMLCanvasElement, relief: HTMLImageElement, onReady: () => void) {
  const gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true })
  if (!gl || !gl.getParameter(gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS)) return null

  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)

  const points = new Float32Array((COLS + 1) * (ROWS + 1) * 2)
  const corners = new Uint16Array(COLS * ROWS * 6 + 6)
  for (let y = 0, i = 0; y <= ROWS; y++) for (let x = 0; x <= COLS; x++) {
    points[i++] = x / COLS
    points[i++] = y / ROWS
  }
  for (let y = 0, i = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) {
    const a = y * (COLS + 1) + x
    const b = a + COLS + 1
    corners.set([a, b, a + 1, a + 1, b, b + 1], i)
    i += 6
  }
  // The flat backs need only the four corners of the grid
  const low = ROWS * (COLS + 1)
  corners.set([0, low, COLS, COLS, low, low + COLS], corners.length - 6)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, corners, gl.STATIC_DRAW)
  const p = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(p)
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)

  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, gl.LUMINANCE, gl.UNSIGNED_BYTE, relief)
  for (const [key, value] of [
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
  ]) gl.texParameteri(gl.TEXTURE_2D, key, value)

  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  const turn = gl.getUniformLocation(program, 'turn')
  const layer = gl.getUniformLocation(program, 'layer')

  let frame = 0
  let ready = false
  let lean = 0
  let leanTo = 0
  const draw = (now: number) => {
    frame = requestAnimationFrame(draw)
    const ratio = Math.min(window.devicePixelRatio, 2)
    const width = Math.round(canvas.clientWidth * ratio)
    const height = Math.round(canvas.clientHeight * ratio)
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
      gl.viewport(0, 0, width, height)
    }
    // Turns by itself, a little further with the scroll, and leans towards a mouse
    lean += (leanTo - lean) * 0.06
    const y = Math.sin(now / 1900) * 0.5 + (canvas.getBoundingClientRect().top / window.innerHeight - 0.4) * 0.5 + lean
    const x = Math.sin(now / 2700) * 0.12 + 0.05
    const [cy, sy, cx, sx] = [Math.cos(y), Math.sin(y), Math.cos(x), Math.sin(x)]
    gl.uniformMatrix3fv(turn, false, [cy, sx * sy, -cx * sy, 0, cx, sx, sy, -sx * cy, cx * cy])
    gl.clear(gl.COLOR_BUFFER_BIT)
    for (let back = BACKS; back >= 0; back--) {
      gl.uniform1f(layer, back)
      if (back) gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, (corners.length - 6) * 2)
      else gl.drawElements(gl.TRIANGLES, corners.length - 6, gl.UNSIGNED_SHORT, 0)
    }
    if (!ready) {
      ready = true
      onReady()
    }
  }

  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'mouse') leanTo = (e.clientX / window.innerWidth - 0.5) * 0.6
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  const seen = new IntersectionObserver(([entry]) => {
    cancelAnimationFrame(frame)
    if (entry.isIntersecting) frame = requestAnimationFrame(draw)
  })
  seen.observe(canvas)

  return () => {
    seen.disconnect()
    cancelAnimationFrame(frame)
    window.removeEventListener('pointermove', onMove)
    // The context is kept: React may hand the same canvas back
  }
}
