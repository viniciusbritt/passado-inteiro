import React from 'react';
import {Easing, interpolate} from 'remotion';
import tema from '../../tema.json';
import {clamp} from '../tempo';

const C: any = tema.cores;
const MAO = `'${tema.fonteTexto}'`;      // manuscrita (Patrick Hand SC)
const HQ = `'${tema.fonteTitulo}'`;      // título HQ (Luckiest Guy)

/** entrada "pop": fade 0,25 s + escala com leve overshoot */
const pop = (t: number, t0: number) => ({
  opacity: interpolate(t, [t0, t0 + 0.25], [0, 1], clamp),
  escala: interpolate(t, [t0, t0 + 0.3], [0.86, 1], {...clamp, easing: Easing.out(Easing.back(2))}),
});

/** Rótulo manuscrito com halo claro e sublinhado vermelho desenhado da esquerda para a direita. */
export const Etiqueta: React.FC<{t: number; texto: string; x: number; y: number; t0?: number; rot?: number; tam?: number}> = ({t, texto, x, y, t0 = 0.25, rot = -2, tam = 92}) => {
  const {opacity, escala} = pop(t, t0);
  const sub = interpolate(t, [t0 + 0.15, t0 + 0.6], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', left: x, top: y, opacity, transform: `rotate(${rot}deg) scale(${escala})`, transformOrigin: 'left center'}}>
      <div style={{font: `400 ${tam}px ${MAO}`, color: C.tinta, letterSpacing: '0.02em', whiteSpace: 'nowrap',
        WebkitTextStroke: `14px ${C.halo}`, paintOrder: 'stroke fill', filter: 'drop-shadow(0 3px 4px rgba(0,0,0,0.25))'} as any}>{texto}</div>
      <svg width="100%" height="24" style={{position: 'absolute', left: -14, bottom: -6, overflow: 'visible'}} viewBox="0 0 100 10" preserveAspectRatio="none">
        <path d="M0 6 C 25 3, 55 8, 104 4" pathLength={1} stroke={C.vermelho} strokeWidth={1.8} fill="none" strokeLinecap="round"
          strokeDasharray={1} strokeDashoffset={1 - sub} />
      </svg>
    </div>
  );
};

/** Cartão de papel com número grande em vermelho que conta até o valor final. */
export const Contador: React.FC<{t: number; de: number; ate: number; prefixo?: string; legenda: string; t0?: number}> = ({t, de, ate, prefixo = '', legenda, t0 = 0.3}) => {
  const {opacity, escala} = pop(t, t0);
  const v = interpolate(t, [t0 + 0.2, t0 + 1.6], [de, ate], {...clamp, easing: Easing.out(Easing.cubic)});
  const n = ate >= 100000 && ate % 1000 === 0 ? Math.round(v / 1000) * 1000 : Math.round(v);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center', opacity}}>
      <div style={{background: C.papel, padding: '18px 70px 22px', transform: `rotate(-1.5deg) scale(${escala})`, textAlign: 'center',
        boxShadow: '0 14px 30px rgba(0,0,0,0.35)', minWidth: 760}}>
        <div style={{font: `400 150px ${MAO}`, color: C.vermelhoNumero, lineHeight: 1}}>{prefixo}{n.toLocaleString('pt-BR')}</div>
        <div style={{font: `400 52px ${MAO}`, color: C.tinta, marginTop: 6}}>{legenda}</div>
      </div>
    </div>
  );
};

/** Título de capítulo estilo HQ: amarelo, contorno preto grosso, sombra dura. */
export const TituloHQ: React.FC<{t: number; texto: string; t0?: number}> = ({t, texto, t0 = 0.15}) => {
  const {opacity, escala} = pop(t, t0);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 90, textAlign: 'center', opacity, transform: `scale(${escala})`}}>
      <span style={{font: `400 170px ${HQ}`, color: C.destaque, letterSpacing: '0.02em',
        WebkitTextStroke: `16px ${C.tarja}`, paintOrder: 'stroke fill', textShadow: '0 10px 0 rgba(0,0,0,0.35)'} as any}>{texto}</span>
    </div>
  );
};
