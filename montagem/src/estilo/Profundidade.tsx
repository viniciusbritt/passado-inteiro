import React, {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

/** Câmera 2.5D: desloca cada pixel conforme o mapa de profundidade (public/profundidade/NN.png),
 *  dando parallax real entre personagens e cenário. */
const VS = `attribute vec2 p; varying vec2 uv; void main(){ uv = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;
const FS = `precision highp float; varying vec2 uv;
uniform sampler2D img; uniform sampler2D dep; uniform vec2 off; uniform float dolly; uniform float zoom; uniform vec2 foco;
float D(vec2 q){ return texture2D(dep, q).r; }
void main(){
  vec2 c = vec2(.5);
  vec2 q = c + (uv - c) / zoom;
  float d = D(q);
  vec2 r = q;
  for (int i = 0; i < 6; i++) {             // busca iterativa: encontra o ponto que cai neste pixel
    r = c + (q - c) / (1. + dolly * (d - foco.x)) - off * (d - foco.y);
    d = mix(d, D(r), .6);
  }
  gl_FragColor = texture2D(img, clamp(r, .001, .999));
}`;

const carregar = (src: string) => new Promise<HTMLImageElement>((ok, erro) => {
  const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => ok(im); im.onerror = erro; im.src = src;
});

export type Camera = {off: [number, number]; dolly: number; zoom: number};

export const Profundidade: React.FC<{imagem: string; cam: Camera}> = ({imagem, cam}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const gl = useRef<{g: WebGLRenderingContext; u: Record<string, WebGLUniformLocation | null>} | null>(null);
  const [pronto, setPronto] = useState(false);
  const [h] = useState(() => delayRender('profundidade ' + imagem));
  const liberado = useRef(false);
  const libera = () => { if (!liberado.current) { liberado.current = true; continueRender(h); } };

  useEffect(() => {
    const nome = imagem.replace(/\.jpe?g$/, '');
    Promise.all([carregar(staticFile(`imagens/${imagem}`)), carregar(staticFile(`profundidade/${nome}.png`))]).then(([im, dp]) => {
      const cv = ref.current!;
      const g = cv.getContext('webgl', {preserveDrawingBuffer: true, antialias: false})!;
      const sh = (tipo: number, src: string) => { const s = g.createShader(tipo)!; g.shaderSource(s, src); g.compileShader(s); return s; };
      const pr = g.createProgram()!;
      g.attachShader(pr, sh(g.VERTEX_SHADER, VS)); g.attachShader(pr, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(pr); g.useProgram(pr);
      const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b);
      g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW);
      const loc = g.getAttribLocation(pr, 'p'); g.enableVertexAttribArray(loc); g.vertexAttribPointer(loc, 2, g.FLOAT, false, 0, 0);
      [im, dp].forEach((src, i) => {
        const tx = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, tx);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, src);
      });
      const u: any = {};
      ['img', 'dep', 'off', 'dolly', 'zoom', 'foco'].forEach((k) => (u[k] = g.getUniformLocation(pr, k)));
      g.uniform1i(u.img, 0); g.uniform1i(u.dep, 1);
      gl.current = {g, u};
      setPronto(true);
    }).catch(libera);
  }, [imagem, h]);

  useLayoutEffect(() => {
    if (!pronto || !gl.current) return;
    const {g, u} = gl.current;
    g.viewport(0, 0, g.drawingBufferWidth, g.drawingBufferHeight);
    g.uniform2f(u.off, cam.off[0], cam.off[1]);
    g.uniform1f(u.dolly, cam.dolly);
    g.uniform1f(u.zoom, cam.zoom);
    g.uniform2f(u.foco, 0.35, 0.35);
    g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
    libera();
  }, [pronto, cam.off[0], cam.off[1], cam.dolly, cam.zoom, h]);

  return <canvas ref={ref} width={1920} height={1080} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />;
};

/** Movimentos de câmera prontos. p = progresso 0–1 dentro do plano. */
export const movimento = (tipo: string, p: number): Camera => {
  const e = p; // linear: velocidade constante, como câmera de verdade
  switch (tipo) {
    case 'direita': return {off: [-0.03 + 0.06 * e, 0], dolly: 0.02, zoom: 1.1};
    case 'esquerda': return {off: [0.03 - 0.06 * e, 0], dolly: 0.02, zoom: 1.1};
    case 'sobe': return {off: [0, 0.03 - 0.05 * e], dolly: 0.03, zoom: 1.1};
    case 'afasta': return {off: [0, 0], dolly: 0.14 - 0.12 * e, zoom: 1.08 + 0.04 * (1 - e)};
    case 'parada': return {off: [0, 0], dolly: 0, zoom: 1.0};
    default: return {off: [0.006 * e, 0], dolly: 0.02 + 0.14 * e, zoom: 1.07 + 0.04 * e}; // 'aproxima'
  }
};
