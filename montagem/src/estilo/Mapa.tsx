import React, {useMemo} from 'react';
import {Easing, interpolate, random} from 'remotion';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import world from 'world-atlas/countries-50m.json';
import tema from '../../tema.json';
import {clamp} from '../tempo';
import {Contador, Etiqueta, TituloHQ} from './overlays';

const C: any = tema.cores;
const W = tema.largura, H = tema.altura;
const PAISES: any[] = (feature(world as any, (world as any).objects.countries) as any).features;
const COREIA_N = '408', COREIA_S = '410';

/** Filtros SVG: traço "à mão" (tremido) e textura de papel/pincel. */
export const Filtros: React.FC = () => (
  <defs>
    <filter id="tremido"><feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves={2} seed={4} /><feDisplacementMap in="SourceGraphic" scale={7} /></filter>
    <filter id="textura" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.012 0.03" numOctaves={4} seed={9} result="n" />
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.55 0" />
    </filter>
    <radialGradient id="marLuz" cx="45%" cy="40%" r="75%"><stop offset="0" stopColor="#5f8196" /><stop offset="1" stopColor="#3b5a6e" /></radialGradient>
  </defs>
);

/** Mapa ilustrado (terra oliva, mar ardósia, contorno preto tremido) com as opções do roteiro:
 *  mapa.linha38 (true = desenha; "fixa" = já desenhada) · mapa.guerra (incêndios e fumaça) · mapa.duasCoreias (preenche Norte/Sul)
 *  etiqueta / contador / tituloHQ: overlays do canal. */
export const Mapa: React.FC<{t: number; p: number; cena: any; idx: number}> = ({t, cena}) => {
  const v = cena.visual, m = v.mapa || {};
  const escala = m.duasCoreias ? 3300 : m.guerra ? 4600 : 4100;
  const centro: [number, number] = m.duasCoreias ? [128.6, 37.6] : m.guerra ? [127.4, 38.1] : [127.6, 37.9];
  const {caminhos, linha, pts} = useMemo(() => {
    const proj = geoMercator().center(centro).scale(escala).translate([W / 2, H / 2]);
    const g = geoPath(proj);
    const caminhos = PAISES.map((f) => ({id: String(f.id), d: g(f) || ''})).filter((c) => c.d);
    const a = proj([124.0, 38])!, b = proj([130.9, 38])!;
    const pts = [125.2, 126.1, 126.9, 127.6, 128.3].map((lon, i) => proj([lon, 38 + (i % 2 ? 0.25 : -0.2)])!);
    return {caminhos, linha: `M${a[0]},${a[1]} L${b[0]},${b[1]}`, pts};
  }, [escala, centro[0], centro[1]]);

  const desenho = m.linha38 === 'fixa' ? 1 : m.linha38 ? interpolate(t, [0.5, 2.4], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)}) : 0;
  const cor = m.duasCoreias ? interpolate(t, [0.1, 0.6], [0, 1], clamp) : 0;

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0, filter: m.guerra ? 'saturate(0.7) brightness(0.82) contrast(1.05)' : undefined}}>
        <Filtros />
        <rect width={W} height={H} fill="url(#marLuz)" />
        {/* ondinhas do mar, hachura discreta */}
        {Array.from({length: 26}).map((_, i) => (
          <path key={i} d={`M${(random('w' + i) * W) | 0},${(random('h' + i) * H) | 0} q 14 -8 28 0 q 14 8 28 0`} stroke="#2f4b5d" strokeWidth={3} fill="none" opacity={0.45} />
        ))}
        <g filter="url(#tremido)">
          {caminhos.map((c) => {
            const destaque = c.id === COREIA_N ? C.norte : c.id === COREIA_S ? C.sul : null;
            const base = c.id === COREIA_N || c.id === COREIA_S ? '#8f8a5b' : '#7d7a55';
            return <path key={c.id} d={c.d} fill={destaque && cor > 0 ? mix(base, destaque, cor * 0.85) : base} stroke={C.contornoMapa} strokeWidth={3.2} strokeLinejoin="round" />;
          })}
          {desenho > 0 && <path d={linha} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - desenho} stroke="#b23a2e" strokeWidth={9} strokeLinecap="round" fill="none" />}
        </g>
        <rect width={W} height={H} filter="url(#textura)" style={{mixBlendMode: 'multiply'}} opacity={0.3} />
        {m.guerra && pts.map(([x, y], i) => <Fogo key={i} x={x} y={y} t={t} i={i} />)}
      </svg>
      {v.etiqueta && <Etiqueta t={t} texto={v.etiqueta} x={1120} y={380} t0={1.0} />}
      {v.contador && <Contador t={t} {...v.contador} />}
      {v.tituloHQ && <TituloHQ t={t} texto={v.tituloHQ} />}
    </div>
  );
};

/** foco de incêndio com fumaça subindo (bolhas cinza desfocadas) */
const Fogo: React.FC<{x: number; y: number; t: number; i: number}> = ({x, y, t, i}) => {
  const fl = 0.85 + 0.15 * Math.sin(t * 17 + i * 2.3);
  return (
    <g>
      {[0, 1, 2, 3, 4].map((k) => {
        const f = ((t * 0.35 + k / 5 + i * 0.13) % 1);
        return <circle key={k} cx={x + Math.sin(f * 4 + i) * 14 + f * 60} cy={y - 20 - f * 260} r={18 + f * 46} fill="#2a2a28" opacity={0.55 * (1 - f)} style={{filter: 'blur(6px)'}} />;
      })}
      <circle cx={x} cy={y} r={24 * fl} fill="#f39a2a" opacity={0.9} style={{filter: 'blur(5px)'}} />
      <circle cx={x} cy={y} r={11 * fl} fill="#ffe08a" />
    </g>
  );
};

const mix = (a: string, b: string, k: number) => {
  const p = (h: string) => [1, 3, 5].map((j) => parseInt(h.slice(j, j + 2), 16));
  const A = p(a), B = p(b);
  return '#' + A.map((x, j) => Math.round(x + (B[j] - x) * k).toString(16).padStart(2, '0')).join('');
};
