import {interpolate} from 'remotion';
import narracao from './narracao.json';
import roteiro from '../roteiro.json';
import tema from '../tema.json';

export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const DUR: number = (roteiro as any).duracao_s;
export const CENAS: any[] = (roteiro as any).cenas;
export const FRASES = narracao.frases;
export const TRANS: number = tema.transicao.tipo === 'corte' ? 0 : tema.transicao.duracao_s;

/** Corte de cena ancorado no ponto final do roteiro.
 *  tema.transicao.ancora: "fim_frase" (padrão) = fim da última palavra da frase;
 *  "inicio_proxima" = começo da frase seguinte (depois da pausa), como canais que cortam junto com a nova frase. */
const ANCORA: string = (tema.transicao as any).ancora || 'fim_frase';
export const CORTES: number[] = FRASES.map((f, i) =>
  ANCORA === 'inicio_proxima' && FRASES[i + 1] ? FRASES[i + 1].palavras[0].s - 0.03 : f.palavras[f.palavras.length - 1].e);

/** Cena i vai do corte anterior até o seu próprio corte (a última vai até o fim do vídeo). */
export const intervalo = (i: number): [number, number] => [i === 0 ? 0 : CORTES[i - 1], i === CENAS.length - 1 ? DUR : CORTES[i]];

/** Planos = imagens na tela. Uma cena (frase) pode ter várias imagens: "visuais": [..] + "|" no texto.
 *  Cada plano: {cena (com .visual = a imagem do plano), idx, ini, fim}. */
export const PLANOS: {cena: any; idx: number; ini: number; fim: number}[] = CENAS.flatMap((c, i) => {
  const [ini, fim] = intervalo(i);
  const vs: any[] = c.visuais || [c.visual];
  const sub: number[] = ((FRASES[i] as any)?.subcortes || []).map((x: number) => x - 0.03);
  const marcos = [ini, ...sub.slice(0, vs.length - 1), fim];
  return vs.map((v, k) => ({cena: {...c, visual: v}, idx: i, ini: marcos[k], fim: marcos[k + 1] ?? fim}));
});

/** Progresso da transição que começa no corte c (0 → 1 em TRANS segundos). */
export const progTransicao = (t: number, c: number) => (TRANS === 0 ? (t >= c ? 1 : 0) : interpolate(t, [c, c + TRANS], [0, 1], clamp));

/** Frase sendo legendada no instante t. */
export const fraseEm = (t: number) => {
  for (let k = FRASES.length - 1; k >= 0; k--) if (t >= FRASES[k].ini - 0.15) return k;
  return -1;
};
