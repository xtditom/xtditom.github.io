import * as THREE from "three";

/**
 * Cyber Grid — Neon-lit grid plane with time-based pulse waves.
 * Single mesh, no scroll coupling on waves.
 */
export class CyberGrid {
  constructor(reducedMotion = false) {
    this.reducedMotion = reducedMotion;
    this.isDark = true;
    this.group = new THREE.Group();
    this._createGrid();
  }

  _createGrid() {
    const gridGeo = new THREE.PlaneGeometry(200, 200, 80, 80);
    const gridMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uGridColor: { value: new THREE.Color(0xa3e635) },
        uWaveColor: { value: new THREE.Color(0xa3e635) },
        uOpacity: { value: 0.23 },
        uWaveOpacity: { value: 0.08 },
      },
      vertexShader: /* glsl */ `
        uniform float uTime;
        varying vec3 vWorldPos;
        varying float vDisplacement;

        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);

          // ── Time-only terrain waves (no scroll) ──
          float dist = length(worldPos.xz);
          float wave1 = sin(worldPos.x * 0.15 + uTime * 0.5) * 1.0;
          float wave2 = cos(worldPos.z * 0.12 + uTime * 0.3) * 0.7;
          float wave3 = sin(dist * 0.08 - uTime * 1.5) * 0.8;

          float displacement = (wave1 + wave2 + wave3) * (1.0 - smoothstep(10.0, 90.0, dist));
          worldPos.y += displacement;
          vDisplacement = displacement;

          vWorldPos = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uGridColor;
        uniform vec3 uWaveColor;
        uniform float uOpacity;
        uniform float uWaveOpacity;
        varying vec3 vWorldPos;
        varying float vDisplacement;

        float gridLine(float coord, float lineWidth) {
          float grid = abs(fract(coord - 0.5) - 0.5);
          return 1.0 - smoothstep(0.0, lineWidth, grid);
        }

        void main() {
          float scale = 2.0;
          float lineWidth = 0.03;

          float gridX = gridLine(vWorldPos.x * scale, lineWidth);
          float gridZ = gridLine(vWorldPos.z * scale, lineWidth);
          float grid = max(gridX, gridZ);

          // Distance fade
          float dist = length(vWorldPos.xz);
          float fade = 1.0 - smoothstep(10.0, 80.0, dist);

          // Time-only pulse wave (radial rings)
          float waveDist = length(vWorldPos.xz);
          float wave = sin(waveDist * 0.5 - uTime * 2.0) * 0.5 + 0.5;
          wave = smoothstep(0.3, 0.7, wave) * 0.3;

          // Displacement glow
          float dispGlow = abs(vDisplacement) * 0.12;

          float gridAlpha = grid * fade * (uOpacity + dispGlow);
          float waveAlpha = wave * fade * uWaveOpacity;
          float alpha = gridAlpha + waveAlpha;
          vec3 color = mix(uGridColor, uWaveColor, waveAlpha / max(alpha, 0.00001));
          gl_FragColor = vec4(color, alpha);
        }
      `,
    });

    this.gridMesh = new THREE.Mesh(gridGeo, gridMat);
    this.gridMesh.rotation.x = -Math.PI / 2;
    this.gridMesh.position.y = -2;
    this.group.add(this.gridMesh);
  }

  setTheme(isDark) {
    this.isDark = isDark;
    const { uGridColor, uWaveColor, uOpacity, uWaveOpacity } = this.gridMesh.material.uniforms;
    uGridColor.value.setHex(isDark ? 0xa3e635 : 0x000000);
    if (isDark) {
      uWaveColor.value.copy(uGridColor.value);
    } else {
      // The grid shader writes these display-space RGB values directly.
      uWaveColor.value.setRGB(0.06, 0.32, 0.13);
    }
    uOpacity.value = isDark ? 0.08 : 0.32;
    uWaveOpacity.value = isDark ? 0.08 : 0.28;
  }

  updateAccentColor(color) {
    if (!this.isDark) return;
    const { uGridColor, uWaveColor } = this.gridMesh.material.uniforms;
    uGridColor.value.copy(color);
    uWaveColor.value.copy(color);
  }

  update(elapsed) {
    this.gridMesh.material.uniforms.uTime.value = this.reducedMotion ? 0 : elapsed;
  }

  dispose() {
    this.gridMesh.geometry.dispose();
    this.gridMesh.material.dispose();
  }
}
