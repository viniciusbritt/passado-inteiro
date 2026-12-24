import React, {useMemo} from 'react';
import {Easing, Img, interpolate, staticFile} from 'remotion';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import world from 'world-atlas/countries-50m.json';
import tema from '../../tema.json';
import {clamp} from '../tempo';

const C: any = tema.cores;
const W = tema.largura, H = tema.altura;
const MAO = `'${tema.fonteTexto}'`;
const PAISES: any[] = (feature(world as any, (world as any).objects.countries) as any).features;

/** Layout de abertura do canal: ilustração reduzida à esquerda sobre fundo creme + ficha tarjada à direita.
 *  visual.imagem (opcional) = ilustração do Flow no painel esquerdo; sem ela, desenha a mesa vetorial.
 *  visual.doc = {titulo: [..], linhas: [..], manter: índice da linha que NÃO é tarjada, carimbo} */
export const Documento: React.FC<{t: number; p: number; cena: any; idx: number}> = ({t, cena}) => {
  const doc = cena.visual.doc;
  // 0–0,5 s: ilustração em tela cheia; depois encolhe para o painel esquerdo enquanto a ficha entra
  const k = interpolate(t, [0.45, 1.05], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const painel = {x: 24 * k, y: 162 * k, w: W - (W - 1222) * k, h: H - (H - 753) * k};
  const ficha = interpolate(t, [0.7, 1.15], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  const tarjaIni = 1.5, passo = 0.32;
  const carimbo = interpolate(t, [3.1, 3.3], [0, 1], clamp);

  return (
    <div style={{position: 'absolute', inset: 0, background: C.fundo}}>
      <div style={{position: 'absolute', left: painel.x, top: painel.y, width: painel.w, height: painel.h, overflow: 'hidden'}}>
        {cena.visual.imagem
          ? <Img src={staticFile(`imagens/${cena.visual.imagem}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          : <Mesa t={t} w={painel.w} h={painel.h} />}
      </div>
      {/* ficha */}
      <div style={{position: 'absolute', left: 1262, top: 140, width: 620, height: 800, background: C.papel, boxShadow: '0 14px 34px rgba(0,0,0,0.28)',
        transform: `translateX(${(1 - ficha) * 700}px) rotate(1.2deg)`, padding: '46px 52px', boxSizing: 'border-box'}}>
        {doc.titulo.map((l: string, i: number) => (
          <div key={i} style={{font: `400 58px ${MAO}`, color: C.tinta, textAlign: 'center', lineHeight: 1.05}}>{l}</div>
        ))}
        <div style={{height: 3, background: C.tinta, margin: '26px 0 30px', opacity: 0.8}} />
        {doc.linhas.map((l: string, i: number) => {
          const manter = i === doc.manter;
          const ordem = i < doc.manter ? i : i - 1;
          const tj = manter ? 0 : interpolate(t, [tarjaIni + ordem * passo, tarjaIni + ordem * passo + 0.22], [0, 1], clamp);
          const sub = manter ? interpolate(t, [tarjaIni + 0.2, tarjaIni + 0.7], [0, 1], clamp) : 0;
          return (
            <div key={i} style={{position: 'relative', height: 68, display: 'flex', alignItems: 'center'}}>
              <span style={{font: `400 38px ${MAO}`, color: C.tinta, whiteSpace: 'nowrap'}}>{l}</span>
              {tj > 0 && <div style={{position: 'absolute', left: -6, top: 10, height: 50, width: `${tj * 103}%`, background: C.tarja}} />}
              {manter && <div style={{position: 'absolute', left: 0, bottom: 8, height: 4, width: `${sub * 100}%`, background: C.vermelho, borderRadius: 2}} />}
            </div>
          );
        })}
        {carimbo > 0 && (
          <div style={{position: 'absolute', right: 56, bottom: 62, border: `5px solid ${C.vermelho}`, padding: '4px 22px', font: `400 64px ${MAO}`, color: C.vermelho,
            opacity: 0.85 * carimbo, transform: `rotate(-8deg) scale(${1.6 - 0.6 * carimbo})`, letterSpacing: '0.06em'}}>{doc.carimbo}</div>
        )}
      </div>
    </div>
  );
};

/** "Ilustração" da mesa: madeira escura, luz quente de luminária, mapa de papel da Coreia e lápis traçando o paralelo 38. */
const Mesa: React.FC<{t: number; w: number; h: number}> = ({t, w, h}) => {
  const {paises, a, b} = useMemo(() => {
    const proj = geoMercator().center([127.6, 38.2]).scale(2300).translate([0, 0]);
    const g = geoPath(proj);
    return {paises: PAISES.map((f) => g(f) || '').filter(Boolean), a: proj([124.2, 38])!, b: proj([130.8, 38])!};
  }, []);
  const lin = interpolate(t, [1.6, 4.2], [0, 1], {...clamp, easing: Easing.inOut(Easing.quad)});
  const lx = a[0] + (b[0] - a[0]) * lin, ly = a[1];
  const s = Math.max(w / 1222, h / 753);
  return (
    <svg width={w} height={h} viewBox={`${(1222 - w / s) / 2} ${(753 - h / s) / 2} ${w / s} ${h / s}`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id="lamp" cx="22%" cy="18%" r="85%"><stop offset="0" stopColor="#f4c063" stopOpacity={0.95} /><stop offset="0.35" stopColor="#8a5a2a" stopOpacity={0.55} /><stop offset="1" stopColor="#1b140e" stopOpacity={0} /></radialGradient>
        <filter id="tremido2"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves={2} seed={2} /><feDisplacementMap in="SourceGraphic" scale={4} /></filter>
        <filter id="papelTex"><feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves={3} seed={5} /><feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.12  0 0 0 0.35 0" /><feComposite in2="SourceGraphic" operator="in" /></filter>
        <clipPath id="folha"><rect x={-330} y={-250} width={660} height={500} /></clipPath>
      </defs>
      <rect x={-500} y={-500} width={2400} height={1800} fill="#2a1f15" />
      {Array.from({length: 14}).map((_, i) => <path key={i} d={`M-400 ${i * 70 - 40} Q 600 ${i * 70 - 10} 1700 ${i * 70 - 50}`} stroke="#1c140d" strokeWidth={3} fill="none" opacity={0.6} />)}
      <rect x={-500} y={-500} width={2400} height={1800} fill="url(#lamp)" />
      {/* folha do mapa */}
      <g transform="translate(640 400) rotate(-6)">
        <rect x={-330} y={-250} width={660} height={500} fill="#e6d7b2" stroke="#1e1710" strokeWidth={4} />
        <g clipPath="url(#folha)" filter="url(#tremido2)">
          {paises.map((d, i) => <path key={i} d={d} fill="#d6c493" stroke="#4a3b26" strokeWidth={2.5} />)}
          <path d={`M${a[0]},${a[1]} L${lx},${ly}`} stroke="#b23a2e" strokeWidth={6} strokeLinecap="round" />
        </g>
        <rect x={-330} y={-250} width={660} height={500} filter="url(#papelTex)" fill="#e6d7b2" />
        <path d="M-330 -10 L330 10 M -20 -250 L 10 250" stroke="#b9a77d" strokeWidth={2} opacity={0.7} />
        {/* lápis */}
        <g transform={`translate(${lx} ${ly}) rotate(-38)`}>
          <rect x={0} y={-9} width={190} height={18} fill="#d9a531" stroke="#1e1710" strokeWidth={3} />
          <path d="M0 -9 L -26 0 L 0 9 Z" fill="#edd3a6" stroke="#1e1710" strokeWidth={3} />
          <path d="M-26 0 L -17 -3 L -17 3 Z" fill="#222" />
          <rect x={190} y={-9} width={22} height={18} fill="#c98b8b" stroke="#1e1710" strokeWidth={3} />
        </g>
      </g>
      <rect x={-500} y={-500} width={2400} height={1800} fill="#000" opacity={0.12} />
    </svg>
  );
};
