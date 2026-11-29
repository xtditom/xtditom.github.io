import * as THREE from "three";

const MAX_MOTES = 96;

export class RisingMotes {
  constructor(camera, startAt, pixelRatio) {
    this.camera = camera;
    this.nextSpawn = startAt;
    this.motes = [];
    this.screenPoint = new THREE.Vector2();
    this.raycaster = new THREE.Raycaster();
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MAX_MOTES * 3), 3));
    for (const name of ["aSize", "aSeed", "aOpacity"]) {
      geometry.setAttribute(name, new THREE.BufferAttribute(new Float32Array(MAX_MOTES), 1));
    }
    for (const attribute of Object.values(geometry.attributes)) {
      attribute.setUsage(THREE.DynamicDrawUsage);
    }
    geometry.setDrawRange(0, 0);

    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uPixelRatio: { value: pixelRatio },
        uColor: { value: new THREE.Color(0xb7cc83) },
        uGlintColor: { value: new THREE.Color(1.0, 0.94, 0.76) },
      },
      vertexShader: /* glsl */ `
        attribute float aSize;
        attribute float aSeed;
        attribute float aOpacity;
        uniform float uPixelRatio;
        varying float vSeed;
        varying float vOpacity;

        void main() {
          // The scenery turns while the airborne motes keep drifting in world space.
          vec4 viewPosition = viewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * viewPosition;
          gl_PointSize = clamp(aSize * 16.0 / max(1.0, -viewPosition.z), 1.5, 8.0) * uPixelRatio;
          vSeed = aSeed;
          vOpacity = aOpacity * smoothstep(1.5, 5.0, -viewPosition.z);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        uniform vec3 uGlintColor;
        varying float vSeed;
        varying float vOpacity;

        void main() {
          vec2 p = gl_PointCoord - 0.5;
          float angle = atan(p.y, p.x + 0.00001) + vSeed * 6.283185;
          float radius = length(p);
          float edge = 0.25 + 0.045 * sin(angle * 3.0) + 0.035 * cos(angle * 5.0 + vSeed);
          float body = 1.0 - smoothstep(edge - 0.09, edge + 0.07, radius);
          float halo = 1.0 - smoothstep(0.17, 0.48, radius);
          float glint = (1.0 - smoothstep(0.01, 0.19, length(p - vec2(-0.075, -0.065)))) * body;
          vec3 color = mix(uColor * 0.66, mix(uColor, uGlintColor, 0.40), glint);
          gl_FragColor = vec4(color, vOpacity * (0.83 * body + 0.17 * halo));
          #include <colorspace_fragment>
        }
      `,
    });
    this.mesh = new THREE.Points(geometry, material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
  }

  spawn(elapsed) {
    this.camera.updateMatrixWorld();
    this.screenPoint.set(THREE.MathUtils.randFloat(-1.03, 1.03), THREE.MathUtils.randFloat(-1.08, -0.86));
    this.raycaster.setFromCamera(this.screenPoint, this.camera);
    this.motes.push({
      origin: this.raycaster.ray.at(THREE.MathUtils.randFloat(9, 33), new THREE.Vector3()),
      born: elapsed,
      life: THREE.MathUtils.randFloat(4.4, 7.2),
      rise: THREE.MathUtils.randFloat(1.25, 2.65),
      drift: THREE.MathUtils.randFloat(-0.52, 0.52),
      sway: THREE.MathUtils.randFloat(0.40, 1.22),
      frequency: THREE.MathUtils.randFloat(0.8, 1.7),
      size: THREE.MathUtils.randFloat(2.0, 5.7),
      seed: Math.random(),
    });
  }

  update(elapsed) {
    if (this.motes.length === 0 && elapsed < this.nextSpawn) return;
    this.motes = this.motes.filter((mote) => elapsed - mote.born < mote.life);
    if (elapsed >= this.nextSpawn && this.motes.length < MAX_MOTES) {
      this.spawn(elapsed);
      this.nextSpawn = elapsed + THREE.MathUtils.randFloat(0.068, 0.132);
    }

    const geometry = this.mesh.geometry;
    const { position, aSize, aSeed, aOpacity } = geometry.attributes;
    this.motes.forEach((mote, index) => {
      const age = elapsed - mote.born;
      const phase = mote.seed * Math.PI * 2;
      const sway = Math.sin(phase + age * mote.frequency) - Math.sin(phase);
      const lean = Math.cos(phase + age * mote.frequency * 0.73) - Math.cos(phase);
      position.setXYZ(index,
        mote.origin.x + mote.drift * age + mote.sway * sway,
        mote.origin.y + mote.rise * age + 0.13 * sway,
        mote.origin.z + 0.62 * mote.sway * lean,
      );
      aSize.setX(index, mote.size);
      aSeed.setX(index, mote.seed);
      const fadeIn = THREE.MathUtils.smoothstep(age, 0, 0.60);
      const fadeOut = 1 - THREE.MathUtils.smoothstep(age / mote.life, 0.58, 1);
      aOpacity.setX(index, fadeIn * fadeOut * (0.33 + 0.35 * mote.seed));
    });
    geometry.setDrawRange(0, this.motes.length);
    for (const attribute of Object.values(geometry.attributes)) attribute.needsUpdate = true;
  }

  setTheme(dark) {
    const { uColor, uGlintColor } = this.mesh.material.uniforms;
    uColor.value.setHex(dark ? 0xb7cc83 : 0x000000);
    uGlintColor.value.setRGB(dark ? 1.0 : 0.0, dark ? 0.94 : 0.0, dark ? 0.76 : 0.0);
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.material.dispose();
  }
}
