import React from 'react';
import {random} from 'remotion';

/** Efeitos animados por cima da ilustração (tudo determinístico pelo tempo t, sem custo de crédito).
 *  Use no roteiro: "efeito": ["fumaca", "brasas"] — opções: fumaca, fogo, brasas, neve, chuva, poeira, confete, luz, explosao, nevoa.
 *  "efeitoPos": [x, y] (0–1) centro do fogo/explosão. */
const W = 1920, H = 1080;

const Fumaca: React.FC<{t: number; x: number; y: number; n?: number; cor?: string}> = ({t, x, y, n = 9, cor = '#2b2a27'}) => (
  <>{Array.from({length: n}).map((_, k) => {
    const f = (t * 0.22 + k / n) % 1;
    const r = 90 + f * 220;
    return <div key={k} style={{position: 'absolute', left: x * W + Math.sin(k * 3.1 + f * 3) * 120 + f * 260 - r, top: y * H - f * 700 - r,
      width: r * 2, height: r * 2, borderRadius: '50%', background: cor, opacity: 0.26 * Math.sin(Math.PI * f), filter: 'blur(40px)'}} />;
  })}</>
);

const Particulas: React.FC<{t: number; n: number; cor: string | string[]; tam: [number, number]; vx: number; vy: number; seed: string; forma?: 'ponto' | 'risco' | 'papel'; brilho?: boolean}> =
  ({t, n, cor, tam, vx, vy, seed, forma = 'ponto', brilho}) => (
  <>{Array.from({length: n}).map((_, k) => {
    const rx = random(seed + 'x' + k), ry = random(seed + 'y' + k), rs = random(seed + 's' + k);
    const vel = 0.6 + rs * 0.8;
    const x = (((rx * W + vx * vel * t + Math.sin(t * 1.3 + k) * 25) % W) + W) % W;
    const y = (((ry * H + vy * vel * t) % H) + H) % H;
    const s = tam[0] + rs * (tam[1] - tam[0]);
    const c = Array.isArray(cor) ? cor[k % cor.length] : cor;
    const pisca = brilho ? 0.5 + 0.5 * Math.sin(t * 9 + k * 1.7) : 1;
    if (forma === 'risco') return <div key={k} style={{position: 'absolute', left: x, top: y, width: 2, height: s, background: c, opacity: 0.45, transform: 'rotate(12deg)'}} />;
    if (forma === 'papel') return <div key={k} style={{position: 'absolute', left: x, top: y, width: s, height: s * 0.6, background: c, transform: `rotate(${t * 200 * (rs - 0.5) + k * 40}deg)`}} />;
    return <div key={k} style={{position: 'absolute', left: x, top: y, width: s, height: s, borderRadius: '50%', background: c, opacity: 0.85 * pisca,
      boxShadow: brilho ? `0 0 ${s * 2}px ${c}` : undefined}} />;
  })}</>
);

export const Efeitos: React.FC<{t: number; lista: string[]; pos?: [number, number]}> = ({t, lista, pos = [0.5, 0.45]}) => {
  const [x, y] = pos;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none'}}>
      {lista.includes('nevoa') && <div style={{position: 'absolute', inset: '-10%', background: 'radial-gradient(ellipse at 30% 70%, rgba(220,225,230,0.35), transparent 60%)',
        transform: `translateX(${Math.sin(t * 0.4) * 60}px)`}} />}
      {lista.includes('fogo') && <div style={{position: 'absolute', inset: 0, mixBlendMode: 'screen',
        background: `radial-gradient(circle at ${x * 100}% ${y * 100}%, rgba(255,140,40,${0.28 + 0.12 * Math.sin(t * 13) + 0.06 * Math.sin(t * 31)}), transparent 45%)`}} />}
      {lista.includes('fumaca') && <Fumaca t={t} x={x} y={y} />}
      {lista.includes('brasas') && <Particulas t={t} n={40} cor={['#ffb347', '#ff7a2a', '#ffd27a']} tam={[3, 7]} vx={30} vy={-160} seed="brasa" brilho />}
      {lista.includes('neve') && <Particulas t={t} n={110} cor="#f4f6f8" tam={[3, 8]} vx={-60} vy={120} seed="neve" />}
      {lista.includes('chuva') && <Particulas t={t} n={140} cor="#c9d6e0" tam={[30, 60]} vx={-200} vy={1500} seed="chuva" forma="risco" />}
      {lista.includes('poeira') && <Particulas t={t} n={45} cor="rgba(255,245,215,0.55)" tam={[2, 5]} vx={25} vy={-12} seed="poeira" />}
      {lista.includes('confete') && <Particulas t={t} n={90} cor={['#2f9e44', '#f7cd24', '#ffffff', '#3b5bdb']} tam={[12, 20]} vx={40} vy={260} seed="confete" forma="papel" />}
      {lista.includes('luz') && <div style={{position: 'absolute', inset: 0, background: '#ffd98a', mixBlendMode: 'soft-light',
        opacity: 0.18 + 0.1 * Math.sin(t * 2.2) + (random('l' + Math.floor(t * 8)) > 0.93 ? 0.15 : 0)}} />}
      {lista.includes('explosao') && [0.35, 1.6].map((t0, k) => {
        const f = (t - t0) / 0.5;
        if (f < 0 || f > 1) return null;
        return <div key={k} style={{position: 'absolute', inset: 0, mixBlendMode: 'screen',
          background: `radial-gradient(circle at ${(x + k * 0.18) * 100}% ${(y - k * 0.1) * 100}%, rgba(255,230,170,${0.9 * (1 - f)}), rgba(255,120,30,${0.4 * (1 - f)}) 20%, transparent ${30 + f * 30}%)`}} />;
      })}
    </div>
  );
};

/** Tremor de câmera (explosões): deslocamento em px que decai após cada impacto. */
export const tremor = (t: number, impactos = [0.35, 1.6]) => {
  let a = 0;
  for (const t0 of impactos) if (t >= t0) a += Math.exp(-(t - t0) * 6) * 14;
  return [Math.sin(t * 61) * a, Math.cos(t * 47) * a];
};
