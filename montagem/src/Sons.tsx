import React from 'react';
import {Audio, interpolate, Sequence, staticFile, useVideoConfig} from 'remotion';
import roteiro from '../roteiro.json';
import {DUR, FRASES, PLANOS, clamp} from './tempo';

/** Trilha + efeitos sonoros.
 *  - Música épica em loop, abaixa (ducking) quando a narração fala e sobe nas pausas.
 *  - Cada visual pode ter "sfx": [{som, em, vol, dur?, de?}] (em = segundos depois do início do plano; de = começar o arquivo em X s).
 *  - Sons automáticos: whoosh em cada corte, caneta na etiqueta e na rota, tique no contador,
 *    batida no título HQ, máquina/carimbo já vão no sfx do documento. */
type Som = {som: string; em: number; vol: number; dur?: number; de?: number};
const A: any = (roteiro as any).audio || {};

const automaticos = (v: any): Som[] => {
  const s: Som[] = [];
  if (v.etiqueta) s.push({som: 'caneta-escrevendo', em: 0.3, vol: 0.22});
  if (v.rota) s.push({som: 'caneta-escrevendo', em: 0.4, vol: 0.17}, {som: 'caneta-escrevendo', em: 1.4, vol: 0.14});
  if (v.contador) s.push({som: 'contador-tique', em: 0.5, vol: 0.14, dur: 1.4});
  const temVinheta = (v.sfx || []).some((x: Som) => x.som.startsWith('vinheta'));
  if (v.tituloHQ && !temVinheta) s.push({som: 'carimbo-batida', em: 0.15, vol: 0.3});
  return s;
};

const FADE = 0.25;
const Efeito: React.FC<{s: Som; ini: number}> = ({s, ini}) => {
  const {fps} = useVideoConfig();
  const from = Math.max(0, Math.round((ini + s.em) * fps));
  const dur = s.dur ?? 12;
  const frames = Math.max(1, Math.min(Math.round(dur * fps), Math.round(DUR * fps) - from));
  const fo = s.dur ? Math.min(0.6, dur / 3) : 0;
  return (
    <Sequence from={from} durationInFrames={frames} layout="none">
      <Audio src={staticFile(`audio/sfx/${s.som}.mp3`)} trimBefore={Math.round((s.de || 0) * fps)}
        volume={(f) => {
          const t = f / fps;
          const entra = s.de ? interpolate(t, [0, FADE], [0, 1], clamp) : 1;
          const sai = fo ? interpolate(t, [dur - fo, dur], [1, 0], clamp) : 1;
          return s.vol * entra * sai;
        }} />
    </Sequence>
  );
};

/** Intervalos em que a narração está falando (para abaixar a música). */
const FALA: [number, number][] = FRASES.map((f: any) => [f.palavras[0].s - 0.15, f.palavras[f.palavras.length - 1].e + 0.25]);
const falando = (t: number) => {
  let m = 0;
  for (const [a, b] of FALA) m = Math.max(m, interpolate(t, [a - 0.3, a, b, b + 0.4], [0, 1, 1, 0], clamp));
  return m;
};

export const Sons: React.FC = () => {
  const {fps} = useVideoConfig();
  const alto = A.volMusica ?? 0.4, baixo = A.volMusicaFala ?? 0.15;
  return (
    <>
      {A.musica && (
        <Audio loop src={staticFile(`audio/musica/${A.musica}.mp3`)}
          volume={(f) => {
            const t = f / fps;
            const base = baixo + (alto - baixo) * (1 - falando(t));
            return base * interpolate(t, [0, 1.2, DUR - 2.5, DUR], [0, 1, 1, 0], clamp);
          }} />
      )}
      {PLANOS.map(({cena, ini}, i) => (
        <React.Fragment key={i}>
          {i > 0 && A.whooshCorte > 0 && <Efeito s={{som: 'whoosh-corte', em: -0.12, vol: A.whooshCorte}} ini={ini} />}
          {[...(cena.visual.sfx || []), ...automaticos(cena.visual)].map((s: Som, k: number) => <Efeito key={k} s={s} ini={ini} />)}
        </React.Fragment>
      ))}
    </>
  );
};
