import Phaser from 'phaser';
import { GAME_H } from '../config/constants';

const FRAG = /* glsl */ `
#ifdef GL_ES
precision mediump float;
#endif

uniform sampler2D uMainSampler;
uniform vec2 uResolution;
uniform float uLogicalHeight;
uniform float uTime;

varying vec2 outTexCoord;

vec2 barrel(vec2 uv) {
  vec2 cc = uv - 0.5;
  float dist = dot(cc, cc);
  return uv + cc * dist * 0.03;
}

void main() {
  vec2 uv = barrel(outTexCoord);

  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    gl_FragColor = vec4(0.04, 0.016, 0.078, 1.0);
    return;
  }

  // chromatic aberration (tiny, in logical pixels not screen pixels)
  float ca = 0.5 / uResolution.x;
  float r = texture2D(uMainSampler, uv + vec2(ca, 0.0)).r;
  float g = texture2D(uMainSampler, uv).g;
  float b = texture2D(uMainSampler, uv - vec2(ca, 0.0)).b;
  vec3 col = vec3(r, g, b);

  // scanlines locked to logical rows (one band per logical pixel row)
  float sl = sin(uv.y * uLogicalHeight * 3.14159) * 0.05;
  col -= sl;

  // vignette
  vec2 vc = uv - 0.5;
  float vig = smoothstep(0.9, 0.4, dot(vc, vc) * 1.3);
  col *= vig;

  // tiny vaporwave purple bias in dark areas
  col += vec3(0.02, 0.0, 0.04) * (1.0 - dot(col, vec3(0.333)));

  gl_FragColor = vec4(col, 1.0);
}
`;

export class CRTPostFX extends Phaser.Renderer.WebGL.Pipelines.PostFXPipeline {
  private timeMs = 0;

  constructor(game: Phaser.Game) {
    super({
      game,
      name: 'CRTPostFX',
      fragShader: FRAG,
    });
  }

  override onPreRender(): void {
    this.timeMs += 16;
    this.set1f('uTime', this.timeMs / 1000);
    this.set1f('uLogicalHeight', GAME_H);
    this.set2f('uResolution', this.renderer.width, this.renderer.height);
  }
}

export function shouldEnableCRT(): boolean {
  // Auto-disable on low-memory devices ("potato detected").
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  if (typeof mem === 'number' && mem < 4) return false;
  // Disable on desktop (fine pointer = mouse). CRT effect is designed for phone screens.
  if (typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches) {
    return false;
  }
  return true;
}
