import {
  BufferGeometry,
  Float32BufferAttribute,
  Group,
  MathUtils,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
} from 'three'

const surface = `
  varying vec2 coord;
  void main() {
    coord = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`

// Analytic antialiasing and glow stay local to the ring, without a full-screen bloom pass.
const ring = `
  varying vec2 coord;
  uniform float time, pixelRatio;
  void main() {
    vec2 p = (coord - .5) * 3.;
    float r = length(p);
    float d = abs(r - 1.);
    float pixel = length(vec2(dFdx(r), dFdy(r)));
    float angle = atan(p.y, p.x);
    float flare = pow(.5 + .5 * cos(3. * angle - time * .54), 14.);
    float shine = .5 + .5 * sin(angle * 8. + time * .8);
    float width = max(.007, pixel * pixelRatio * .69) * (1. + .3 * flare);
    float core = 1. - smoothstep(width - .55 * pixel, width + .55 * pixel, d);
    float glow = (.35 + .25 * shine) * exp(-d * 32.)
               + (.17 + .28 * flare) * exp(-d * 10.);
    vec3 gold = vec3(1., .46, .14);
    vec3 ivory = vec3(1., .96, .79);
    gl_FragColor = vec4(mix(gold, ivory, core), mix(glow, 1., core));
    #include <colorspace_fragment>
  }
`

const motes = `
  uniform float time, pixelRatio, aspect;
  varying float opacity;
  void main() {
    float seed = position.z;
    float phase = seed * 157.;
    float pulse = .5 + .5 * sin(time * (.65 + seed) + phase);
    #ifdef ORBIT
      float a = position.x * 6.283 + time * (.05 + .1 * seed);
      float radius = .13 + .042 * pow(position.y, 2.) + .005 * sin(phase + time * .4);
      vec3 p = vec3(cos(a) * radius, sin(a) * radius, .025 * sin(a + phase));
      opacity = .18 + pulse * .74;
    #else
      float depth = 1.8 - seed;
      vec2 xy = vec2((position.x - .5) * aspect, .5 - position.y * .48);
      xy += .006 * vec2(sin(time * .22 + phase), cos(time * .13 + phase));
      vec3 p = vec3(xy * depth, 1. - depth);
      opacity = (.42 + pulse * .53) * smoothstep(.02, .18, xy.y);
    #endif
    vec4 view = modelViewMatrix * vec4(p, 1.);
    gl_Position = projectionMatrix * view;
    gl_PointSize = pixelRatio * (2.4 + 3.8 * seed * seed) / max(.45, -view.z);
  }
`

const glint = `
  varying float opacity;
  void main() {
    vec2 p = gl_PointCoord - .5;
    float d = dot(p, p);
    float light = exp(-d * 48.) + .17 * exp(-d * 12.);
    #ifdef ORBIT
      vec3 color = vec3(1., .86, .5);
    #else
      vec3 color = vec3(.82, .89, 1.);
    #endif
    gl_FragColor = vec4(color, light * opacity);
    #include <colorspace_fragment>
  }
`

export function createSky() {
  const scene = new Scene()
  // At z = 0, one world unit spans the exact height of the viewport.
  const camera = new PerspectiveCamera(MathUtils.radToDeg(2 * Math.atan(0.5)), 1, 0.01, 3)
  camera.position.z = 1
  const uniforms = { time: { value: 0 }, pixelRatio: { value: 1 }, aspect: { value: 1 } }
  const material = { uniforms, transparent: true, depthTest: false, depthWrite: false }

  const portal = new Group()
  const rim = new Mesh(
    new PlaneGeometry(0.39, 0.39),
    new ShaderMaterial({
      ...material,
      vertexShader: surface,
      fragmentShader: ring,
    }),
  )

  function particles(count: number, orbit = false) {
    const geometry = new BufferGeometry()
    const positions = Float32Array.from({ length: count * 3 }, () => MathUtils.seededRandom())
    geometry.setAttribute('position', new Float32BufferAttribute(positions, 3))
    const points = new Points(
      geometry,
      new ShaderMaterial({
        ...material,
        vertexShader: motes,
        fragmentShader: glint,
        defines: { ORBIT: orbit },
      }),
    )
    // The shaders project the seeds to positions beyond the input geometry.
    points.frustumCulled = false
    return points
  }

  MathUtils.seededRandom(97)
  const stars = particles(200)
  const sparks = particles(57, true)
  const meteor = new Mesh(
    new PlaneGeometry(0.125, 0.0025),
    new ShaderMaterial({
      ...material,
      vertexShader: surface,
      fragmentShader: `
      varying vec2 coord;
      uniform float time;
      void main() {
        float phase = mod(time + 9., 14.);
        float fade = sin(3.14159 * phase);
        float trail = (1. - abs(coord.y * 2. - 1.)) * pow(coord.x, 3.);
        gl_FragColor = vec4(1., .96, .87, .7 * trail * fade);
        #include <colorspace_fragment>
      }
    `,
    }),
  )
  meteor.rotation.z = -0.4
  portal.add(rim, sparks)
  scene.add(stars, meteor, portal)
  const drift = new Vector2()
  let farthestCorner = 1

  return {
    scene,
    camera,
    resize(width: number, height: number, ratio: number) {
      uniforms.pixelRatio.value = ratio
      uniforms.aspect.value = camera.aspect = width / height
      camera.updateProjectionMatrix()
      // The ring is centered at 68% height. Allow a little extra for pointer drift.
      farthestCorner = Math.hypot(camera.aspect / 2 + 0.01, 0.69)
      stars.geometry.setDrawRange(0, MathUtils.clamp(Math.round((width * height) / 9000), 50, 200))
    },
    update(delta: number, journey: number, pointer: Vector2) {
      const time = (uniforms.time.value += delta)
      drift.lerp(pointer, 1 - Math.exp(-delta * 3))
      stars.position.set(drift.x * 0.009, drift.y * 0.007, journey * 0.3)
      const t = (time + 9) % 14
      meteor.visible = t < 1
      if (meteor.visible) {
        const side = Math.floor((time + 9) / 14) % 2 ? 1 : -1
        meteor.position.set(side * 0.27 * camera.aspect + 0.34 * (t - 0.5), 0.4 - 0.144 * t, 0)
      }

      // Dolly the ring toward the lens while keeping the vanishing point on the valley.
      const depth = 1 - 0.98 * journey * journey
      portal.position.set(0.002 * drift.x * depth, (-0.18 + 0.002 * drift.y) * depth, 1 - depth)
      portal.rotation.z = journey * 1.8
      portal.visible = journey < 1
      // Inside 40% of the radius the glow rounds to zero alpha. Skip the full-screen quad.
      rim.visible = farthestCorner * depth >= 0.13 * 0.4
    },
    dispose() {
      for (const object of [rim, sparks, meteor, stars]) {
        object.geometry.dispose()
        object.material.dispose()
      }
    },
  }
}
