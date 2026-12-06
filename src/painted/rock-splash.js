// One contact sprite on the left rock of the portrait beach. The simulation's
// impact channel starts the animation, and a 1×1 GPU pass keeps its age.
import * as THREE from 'three';

const CONTACT = [83.5 / 384, 540.5 / 688];
const PROBE = [82.5 / 384, 540.5 / 688];
const SPAN = 5.6;

const IMPACT_VERT = /* glsl */`
  void main() { gl_Position = vec4(position.xy, 0., 1.); }
`;
const IMPACT_FRAG = /* glsl */`
  uniform sampler2D uVel, uPrev;
  uniform vec2 uProbe;
  uniform float uDt, uReset;
  void main() {
    ivec2 center = ivec2(uProbe * vec2(textureSize(uVel, 0)));
    float hit = 0.;
    for (int y = -3; y <= 3; y++) for (int x = -3; x <= 3; x++) {
      hit = max(hit, texelFetch(uVel, center + ivec2(x, y), 0).a);
    }
    vec3 prev = uReset > .5 ? vec3(1.2, 0., 1.) : texelFetch(uPrev, ivec2(0), 0).rgb;
    float age = min(1.2, prev.r + uDt), strength = prev.g;
    float armed = hit < .025 ? 1. : prev.b;
    if (age >= 1.05 && armed > .5 && hit > .066) {
      age = 0.;
      strength = .65 + .35 * smoothstep(.066, .13, hit);
      armed = 0.;
    }
    gl_FragColor = vec4(age, strength, armed, 1.);
  }
`;
const SPLASH_VERT = /* glsl */`
  varying vec2 vUv;
  void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }
`;
const SPLASH_FRAG = /* glsl */`
  uniform sampler2D uState, uSheet;
  uniform float uNightShare;
  uniform vec3 uFoamCol, uSky, uSunCol;
  varying vec2 vUv;
  void main() {
    vec2 state = texelFetch(uState, ivec2(0), 0).rg;
    float frame = floor(state.r * 14.);
    if (frame >= 8.) discard;
    vec2 tile = vec2(mod(frame, 4.), 1. - floor(frame / 4.));
    vec2 uv = (tile + clamp(vUv, vec2(.006), vec2(.994))) / vec2(4., 2.);
    float opacity = texture(uSheet, uv).r * state.g * uNightShare * .75;
    opacity *= 1. - smoothstep(.34, .58, state.r);
    if (opacity < .01) discard;
    gl_FragColor = vec4(uFoamCol * (uSky * .45 + uSunCol * .7), opacity);
    #include <colorspace_fragment>
  }
`;

export class RockSplash {
  constructor(scene, grid, type, image, { uNightShare, uFoamCol, uSky, uSunCol }) {
    const target = () => new THREE.WebGLRenderTarget(1, 1, {
      type, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: false,
    });
    this.prev = target(); this.next = target();
    this.reset = true;
    this.camera = new THREE.Camera();
    this.impactScene = new THREE.Scene();
    const u = value => ({ value });
    this.impact = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      vertexShader: IMPACT_VERT, fragmentShader: IMPACT_FRAG, depthTest: false, depthWrite: false,
      uniforms: { uVel: u(null), uPrev: u(null), uProbe: u(new THREE.Vector2(...PROBE)), uDt: u(0), uReset: u(1) },
    }));
    this.impact.frustumCulled = false;
    this.impactScene.add(this.impact);

    this.sheet = new THREE.Texture(image);
    this.sheet.generateMipmaps = false; this.sheet.minFilter = THREE.LinearFilter; this.sheet.needsUpdate = true;
    const shape = new THREE.PlaneGeometry(SPAN, SPAN);
    shape.translate(0, SPAN * .125, 0).rotateZ(-.24).rotateX(-Math.PI / 2);
    this.sprite = new THREE.Mesh(shape, new THREE.ShaderMaterial({
      vertexShader: SPLASH_VERT, fragmentShader: SPLASH_FRAG, transparent: true, depthTest: false, depthWrite: false,
      uniforms: { uState: u(this.prev.texture), uSheet: u(this.sheet), uNightShare, uFoamCol, uSky, uSunCol },
    }));
    this.sprite.position.set((CONTACT[0] - .5) * grid.wx, 1.1, (CONTACT[1] - .5) * grid.wz);
    this.sprite.renderOrder = 3;
    this.sprite.visible = false;
    scene.add(this.sprite);
  }

  frame(renderer, velocity, dt) {
    const draw = this.sprite.material.uniforms;
    this.sprite.visible = draw.uNightShare.value > .02;
    if (!this.sprite.visible) { this.reset = true; return; }
    const impact = this.impact.material.uniforms;
    impact.uVel.value = velocity;
    impact.uPrev.value = this.prev.texture;
    impact.uReset.value = Number(this.reset);
    impact.uDt.value = dt;
    renderer.setRenderTarget(this.next);
    renderer.render(this.impactScene, this.camera);
    [this.prev, this.next] = [this.next, this.prev];
    draw.uState.value = this.prev.texture;
    this.reset = false;
  }

  dispose() {
    this.sprite.removeFromParent();
    this.sprite.geometry.dispose();
    this.sprite.material.dispose();
    this.impact.geometry.dispose();
    this.impact.material.dispose();
    this.sheet.dispose();
    this.prev.dispose();
    this.next.dispose();
  }
}
