import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import tema from '../tema.json';
import {Cena} from './Cena';
import {Legenda} from './Legenda';
import {Sons} from './Sons';
import {PLANOS, clamp, progTransicao, TRANS} from './tempo';

const usarFontes = () => {
  const [h] = useState(() => delayRender('fontes'));
  useEffect(() => {
    Promise.all((tema.fontes as any[]).map((f) => new FontFace(f.familia, `url(${staticFile('fonts/' + f.arquivo)})`, {weight: f.peso}).load()
      .then((ff) => (document.fonts as any).add(ff)))).then(() => continueRender(h)).catch(() => continueRender(h));
  }, [h]);
};

/** Estilo de entrada/saída de cada cena conforme tema.transicao.tipo */
const estiloTransicao = (entra: number, sai: number, W: number): React.CSSProperties => {
  switch (tema.transicao.tipo) {
    case 'slide': return {transform: `translateX(${(1 - entra) * W - sai * W * 0.25}px)`};
    case 'zoom': return {opacity: Math.min(entra, 1 - sai), transform: `scale(${(0.92 + 0.08 * entra) * (1 + 0.25 * sai)})`};
    case 'wipe': return {clipPath: `inset(0 0 0 ${(1 - entra) * 100}%)`};
    case 'corte': return {opacity: entra >= 1 && sai < 1 ? 1 : 0};
    case 'flash': return {opacity: entra >= 0.5 && sai < 0.5 ? 1 : 0};
    default: return {opacity: entra};                // fade (cruzado: a cena de baixo continua visível)
  }
};

export const Video: React.FC = () => {
  usarFontes();
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const t = frame / fps;

  const flash = tema.transicao.tipo === 'flash'
    ? Math.max(0, ...PLANOS.slice(1).map(({ini: c}) => interpolate(t, [c, c + TRANS / 2, c + TRANS], [0, 1, 0], clamp))) : 0;

  return (
    <AbsoluteFill style={{background: tema.cores.fundo}}>
      <Audio src={staticFile('narracao.wav')} />
      <Sons />
      {PLANOS.map(({cena: c, idx, ini, fim}, i) => {
        if (t < ini - 0.05 || t > fim + TRANS + 0.05) return null;
        const entra = i === 0 ? 1 : progTransicao(t, ini);
        const sai = i === PLANOS.length - 1 ? 0 : progTransicao(t, fim);
        const st = estiloTransicao(entra, sai, width);
        return (
          <AbsoluteFill key={i} style={{...st, zIndex: i}}>
            <Cena cena={c} idx={idx} t={t} ini={ini} fim={fim + TRANS} />
          </AbsoluteFill>
        );
      })}
      {tema.vinheta > 0 && <AbsoluteFill style={{zIndex: 50, background: `radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,${tema.vinheta}) 100%)`}} />}
      {tema.grao > 0 && (
        <AbsoluteFill style={{zIndex: 51, opacity: tema.grao, mixBlendMode: 'overlay'}}>
          <svg width="100%" height="100%"><filter id="g"><feTurbulence baseFrequency="0.9" seed={frame % 10} /></filter><rect width="100%" height="100%" filter="url(#g)" /></svg>
        </AbsoluteFill>
      )}
      {flash > 0 && <AbsoluteFill style={{zIndex: 52, background: '#fff', opacity: flash}} />}
      <AbsoluteFill style={{zIndex: 60}}><Legenda t={t} /></AbsoluteFill>
    </AbsoluteFill>
  );
};
