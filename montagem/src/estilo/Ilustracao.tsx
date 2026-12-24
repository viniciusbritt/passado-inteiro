import React from 'react';
import {Easing, getInputProps, Img, interpolate, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {Contador, Etiqueta, TituloHQ} from './overlays';
import {Profundidade, movimento} from './Profundidade';
import {Efeitos, tremor} from './Efeitos';

const CICLO = ['aproxima', 'direita', 'aproxima', 'esquerda', 'afasta', 'sobe'];

/** Modo de animação (passe no render: --props='{"animacao":"suave"}'):
 *  - "original": clipes do Flow + câmera 2.5D com mapa de profundidade (pode deformar traços);
 *  - "parada":   imagem fixa, sem clipe, sem câmera e sem partículas (só os textos/contadores);
 *  - "suave":    sem clipes de IA; a imagem inteira se move como um bloco rígido (zoom/pan com easing),
 *                em alta resolução, então os traços nunca deformam; partículas e tremor mantidos. */
const MODO: string = (getInputProps() as any).animacao || 'suave';

const suaviza = Easing.bezier(0.33, 0, 0.67, 1); // começa e termina devagar, sem tranco
const KB: Record<string, {z: [number, number]; x: [number, number]; y: [number, number]}> = {
  aproxima: {z: [1.03, 1.11], x: [0, 0], y: [0, -0.6]},
  afasta: {z: [1.12, 1.03], x: [0, 0], y: [-0.6, 0]},
  direita: {z: [1.08, 1.08], x: [2.2, -2.2], y: [0, 0]},
  esquerda: {z: [1.08, 1.08], x: [-2.2, 2.2], y: [0, 0]},
  sobe: {z: [1.08, 1.08], x: [0, 0], y: [2.0, -2.0]},
  parada: {z: [1.02, 1.02], x: [0, 0], y: [0, 0]},
};

const KenBurns: React.FC<{imagem: string; mov: string; p: number}> = ({imagem, mov, p}) => {
  const k = KB[mov] || KB.aproxima;
  const e = suaviza(Math.min(1, Math.max(0, p)));
  const z = interpolate(e, [0, 1], k.z), x = interpolate(e, [0, 1], k.x), y = interpolate(e, [0, 1], k.y);
  return <Img src={staticFile(`imagens-hd/${imagem}`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover',
    transform: `translate(${x}%, ${y}%) scale(${z})`, willChange: 'transform'}} />;
};

export const Ilustracao: React.FC<{t: number; p: number; cena: any; idx: number}> = ({t, p, cena}) => {
  const v = cena.visual;
  const [x, y] = v.etiquetaPos || [70, 60];
  const efeitos: string[] = MODO === 'parada' ? [] : v.efeito ? [].concat(v.efeito) : [];
  const [sx, sy] = efeitos.includes('explosao') ? tremor(t).map((d: number) => (MODO === 'suave' ? d * 0.5 : d)) : [0, 0];
  const n = parseInt(v.imagem, 10) || 0;
  const mov = v.mov || CICLO[n % CICLO.length];
  const inicio = useCurrentFrame() - Math.round(t * 30);   // quadro absoluto em que o plano começa
  let fundo: React.ReactNode;
  if (MODO === 'original' && v.clipe) fundo = <Sequence from={inicio} layout="none"><OffthreadVideo src={staticFile(`clipes/${v.clipe}`)} muted startFrom={Math.round((v.clipeInicio || 0) * 30)} style={{width: '100%', height: '100%', objectFit: 'cover'}} /></Sequence>;
  else if (MODO === 'original') fundo = <Profundidade imagem={v.imagem} cam={movimento(mov, p)} />;
  else if (MODO === 'parada') fundo = <Img src={staticFile(`imagens-hd/${v.imagem}`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'}} />;
  else fundo = <KenBurns imagem={v.imagem} mov={mov} p={p} />;
  return (
    <div style={{position: 'absolute', inset: 0, background: '#000', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: MODO === 'parada' ? 0 : -20, transform: `translate(${sx}px, ${sy}px)`}}>
        {fundo}
        <Efeitos t={t} lista={efeitos} pos={v.efeitoPos} />
      </div>
      {v.etiqueta && <Etiqueta t={t} texto={v.etiqueta} x={x} y={y} />}
      {v.contador && <Contador t={t} {...v.contador} />}
      {v.tituloHQ && <TituloHQ t={t} texto={v.tituloHQ} />}
    </div>
  );
};
