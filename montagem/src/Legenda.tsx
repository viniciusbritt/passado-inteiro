import React from 'react';
import {interpolate} from 'remotion';
import tema from '../tema.json';
import {clamp, FRASES, fraseEm} from './tempo';

const L: any = tema.legenda;
const C: any = tema.cores;

/** Legenda sincronizada palavra por palavra.
 *  modos: "karaoke" (bloco de até maxPalavras, palavra atual destacada) · "palavra" (uma palavra por vez, grande) · "frase" (frase inteira) */
export const Legenda: React.FC<{t: number}> = ({t}) => {
  const k = fraseEm(t);
  if (k < 0) return null;
  const f = FRASES[k];
  const fimFrase = (FRASES[k + 1]?.ini ?? 1e9) - 0.15;
  if (t > fimFrase && !FRASES[k + 1]) { /* última frase continua na tela */ }
  const o = Math.min(interpolate(t, [f.ini - 0.15, f.ini], [0, 1], clamp), interpolate(t, [fimFrase - 0.12, fimFrase], [1, 0], clamp));
  const ws = f.palavras;
  let atual = -1;
  ws.forEach((w, i) => { if (t >= w.s) atual = i; });

  let mostrar = ws.map((w, i) => ({...w, i}));
  if (L.modo === 'karaoke') {
    // páginas equilibradas: evita sobrar 1-2 palavras sozinhas no fim
    const nPag = Math.ceil(ws.length / L.maxPalavras);
    const tam = Math.ceil(ws.length / nPag);
    const pg = Math.floor(Math.max(0, atual) / tam);
    mostrar = mostrar.slice(pg * tam, (pg + 1) * tam);
  } else if (L.modo === 'palavra') {
    mostrar = atual >= 0 && t <= ws[atual].e + 0.25 ? [mostrar[atual]] : [];
  }

  const card = L.posicao === 'card-esquerda';
  const pos: React.CSSProperties =
    L.posicao === 'centro' ? {top: '50%', left: 0, right: 0, transform: 'translateY(-50%)', justifyContent: 'center'}
    : L.posicao === 'superior' ? {top: 80, left: 0, right: 0, justifyContent: 'center'}
    : card ? {bottom: L.margemInferior, left: 40, justifyContent: 'flex-start'}
    : {bottom: L.margemInferior, left: 0, right: 0, justifyContent: 'center'};
  const contorno = L.contorno > 0 ? {WebkitTextStroke: `${L.contorno}px ${L.corContorno}`, paintOrder: 'stroke fill'} : {};

  return (
    <div style={{position: 'absolute', display: 'flex', opacity: o, ...pos}}>
      <div style={{maxWidth: card ? 1100 : '80%', background: L.fundo, borderRadius: L.raio, padding: L.fundo === 'transparent' ? 0 : '14px 26px',
        textAlign: card ? 'left' : 'center', font: `${L.peso} ${L.tamanho * (L.modo === 'palavra' ? 1.6 : 1)}px '${tema.fonteTexto}'`,
        lineHeight: 1.25, boxShadow: L.sombra || 'none', transform: L.rotacao ? `rotate(${L.rotacao}deg)` : undefined, textTransform: L.maiusculas ? 'uppercase' : 'none', ...contorno} as any}>
        {mostrar.map((w) => {
          const st = w.i === atual && t <= w.e + 0.05 ? 'atual' : w.i <= atual ? 'falada' : 'futura';
          const cor = L.modo === 'frase' ? C.texto : st === 'atual' ? L.corAtual : st === 'falada' ? L.corFalada : L.corFutura;
          const esc = st === 'atual' ? L.escalaPalavraAtual : 1;
          return <span key={w.i} style={{color: cor, display: 'inline-block', transform: `scale(${esc})`, marginRight: '0.25em'}}>{w.w}</span>;
        })}
      </div>
    </div>
  );
};
