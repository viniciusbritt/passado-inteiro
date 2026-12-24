import React from 'react';
import {Img, interpolate, staticFile} from 'remotion';
import tema from '../tema.json';
import {clamp} from './tempo';
import {COMPONENTES} from './estilo';

const C: any = tema.cores;

/** Fundo provisório quando a cena não tem imagem: gradiente da paleta com formas em movimento lento. */
const Provisorio: React.FC<{t: number; idx: number}> = ({t, idx}) => (
  <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse at ${30 + idx * 20}% 40%, ${C.fundo2}, ${C.fundo} 70%)`, overflow: 'hidden'}}>
    {[0, 1, 2].map((k) => (
      <div key={k} style={{position: 'absolute', width: 700 - k * 150, height: 700 - k * 150, borderRadius: '50%',
        left: `${15 + k * 28 + Math.sin(t * 0.3 + k + idx) * 4}%`, top: `${20 + k * 12 + Math.cos(t * 0.25 + k) * 5}%`,
        background: k === 1 ? C.destaque : C.secundaria, opacity: 0.10, filter: 'blur(60px)'}} />
    ))}
  </div>
);

export const Cena: React.FC<{cena: any; idx: number; t: number; ini: number; fim: number}> = ({cena, idx, t, ini, fim}) => {
  const v = cena.visual || {};
  const p = interpolate(t, [ini, fim], [0, 1], clamp);           // progresso dentro da cena
  const mov: any = tema.movimento;
  const escala = mov.tipo === 'zoom_lento' ? 1 + mov.intensidade * p : mov.tipo === 'zoom_out' ? 1 + mov.intensidade * (1 - p) : 1.04;
  const dx = mov.tipo === 'pan' ? interpolate(p, [0, 1], [-1, 1]) * mov.intensidade * 400 * (idx % 2 ? -1 : 1) : 0;
  const Custom = v.tipo === 'componente' ? COMPONENTES[v.nome] : null;

  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: C.fundo}}>
      <div style={{position: 'absolute', inset: 0, transform: `scale(${escala}) translateX(${dx}px)`}}>
        {Custom ? <Custom t={t - ini} p={p} cena={cena} idx={idx} />
          : v.imagem ? <Img src={staticFile(`imagens/${v.imagem}`)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
          : <Provisorio t={t} idx={idx} />}
      </div>
      {v.tipo === 'titulo' && (
        <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          opacity: interpolate(t, [ini + 0.1, ini + 0.6], [0, 1], clamp), transform: `translateY(${interpolate(t, [ini, ini + 0.7], [18, 0], clamp)}px)`}}>
          <div style={{font: `700 120px '${tema.fonteTitulo}'`, color: C.texto, textAlign: 'center', lineHeight: 1}}>{v.titulo}</div>
          {v.subtitulo && <div style={{font: `600 44px '${tema.fonteTexto}'`, color: C.destaque, letterSpacing: '0.2em', marginTop: 24}}>{v.subtitulo}</div>}
        </div>
      )}
      {v.rotulo && (
        <div style={{position: 'absolute', left: 60, top: 60, background: C.painel, borderLeft: `4px solid ${C.destaque}`, borderRadius: 6,
          padding: '12px 22px', font: `600 34px '${tema.fonteTexto}'`, color: C.texto,
          opacity: interpolate(t, [ini + 0.2, ini + 0.5], [0, 1], clamp)}}>{v.rotulo}</div>
      )}
    </div>
  );
};
