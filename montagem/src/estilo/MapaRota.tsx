import React, {useMemo} from 'react';
import {Easing, interpolate, random} from 'remotion';
import {geoMercator, geoPath} from 'd3-geo';
import {feature} from 'topojson-client';
import world from 'world-atlas/countries-50m.json';
import tema from '../../tema.json';
import {clamp} from '../tempo';
import {Filtros} from './Mapa';
import {Etiqueta} from './overlays';

const C: any = tema.cores;
const W = tema.largura, H = tema.altura;
const PAISES: any[] = (feature(world as any, (world as any).objects.countries) as any).features;

/** Mapa ilustrado com rota animada entre dois pontos (avião percorrendo um arco tracejado) e aproximação lenta.
 *  "rota": {de: [lon, lat], para: [lon, lat], nomeDe, nomePara, distancia, destaque: "076", centro: [lon, lat], escala} */
export const MapaRota: React.FC<{t: number; p: number; cena: any; idx: number}> = ({t, p, cena}) => {
  const r = cena.visual.rota;
  const escala = (r.escala || 900) * (1 + 0.08 * p);
  const {caminhos, A, B, arco} = useMemo(() => {
    const proj = geoMercator().center(r.centro).scale(escala).translate([W / 2, H / 2]);
    const g = geoPath(proj);
    const caminhos = PAISES.map((f) => ({id: String(f.id), d: g(f) || ''})).filter((c) => c.d);
    const A = proj(r.de)!, B = proj(r.para)!;
    const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2 - Math.hypot(B[0] - A[0], B[1] - A[1]) * 0.28;
    return {caminhos, A, B, arco: [mx, my] as [number, number]};
  }, [escala]);

  const voo = interpolate(t, [0.4, 2.2], [0, 1], {...clamp, easing: Easing.inOut(Easing.cubic)});
  const q = (k: number) => [0, 1].map((j) => (1 - k) ** 2 * A[j] + 2 * (1 - k) * k * arco[j] + k ** 2 * B[j]);
  const [px, py] = q(voo), [qx, qy] = q(Math.min(1, voo + 0.01));
  const ang = (Math.atan2(qy - py, qx - px) * 180) / Math.PI;
  const pulso = 1 + 0.25 * Math.sin(t * 6);

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <svg width={W} height={H} style={{position: 'absolute', inset: 0}}>
        <Filtros />
        <rect width={W} height={H} fill="url(#marLuz)" />
        {Array.from({length: 30}).map((_, i) => (
          <path key={i} d={`M${(random('w' + i) * W + t * 8) % W},${(random('h' + i) * H) | 0} q 14 -8 28 0 q 14 8 28 0`} stroke="#2f4b5d" strokeWidth={3} fill="none" opacity={0.45} />
        ))}
        <g filter="url(#tremido)">
          {caminhos.map((c) => <path key={c.id} d={c.d} fill={c.id === r.destaque ? '#6f8a4e' : '#7d7a55'} stroke={C.contornoMapa} strokeWidth={3.2} strokeLinejoin="round" />)}
        </g>
        <rect width={W} height={H} filter="url(#textura)" style={{mixBlendMode: 'multiply'}} opacity={0.3} />
        <path d={`M${A[0]},${A[1]} Q${arco[0]},${arco[1]} ${B[0]},${B[1]}`} pathLength={1} stroke={C.vermelho} strokeWidth={7}
          strokeDasharray="0.012 0.012" fill="none" strokeLinecap="round"
          style={{clipPath: 'none'}} opacity={voo > 0 ? 1 : 0} mask="url(#revela)" />
        <defs>
          <mask id="revela"><path d={`M${A[0]},${A[1]} Q${arco[0]},${arco[1]} ${B[0]},${B[1]}`} pathLength={1} stroke="#fff" strokeWidth={14} fill="none"
            strokeDasharray={1} strokeDashoffset={1 - voo} /></mask>
        </defs>
        {[A, B].map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r={26 * pulso} fill={C.vermelho} opacity={0.25} />
            <circle cx={x} cy={y} r={12} fill={C.vermelho} stroke={C.tinta} strokeWidth={3} />
          </g>
        ))}
        {voo > 0 && voo < 1 && (
          <g transform={`translate(${px},${py}) rotate(${ang}) scale(1.9)`}>
            <path d="M28,0 L-10,-6 L-18,-26 L-26,-26 L-20,-5 L-34,-4 L-40,-14 L-46,-14 L-42,0 L-46,14 L-40,14 L-34,4 L-20,5 L-26,26 L-18,26 L-10,6 Z"
              fill={C.papel} stroke={C.tinta} strokeWidth={3} />
          </g>
        )}
      </svg>
      <Etiqueta t={t} texto={r.nomeDe} x={A[0] - 300} y={A[1] - 150} t0={0.2} tam={80} />
      <Etiqueta t={t} texto={r.nomePara} x={B[0] + 30} y={B[1] - 60} t0={2.1} tam={80} />
      {r.distancia && <Etiqueta t={t} texto={r.distancia} x={arco[0] - 520} y={arco[1] + 170} t0={1.3} tam={72} rot={-4} />}
    </div>
  );
};
