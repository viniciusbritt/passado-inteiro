import React from 'react';
import {Documento} from './Documento';
import {Mapa} from './Mapa';
import {Ilustracao} from './Ilustracao';
import {MapaRota} from './MapaRota';
/** Componentes visuais específicos do estilo analisado.
 *  Use no roteiro: "visual": {"tipo": "componente", "nome": "Mapa"}
 *  Cada componente recebe t (s desde o início da cena), p (0–1 dentro da cena), cena e idx. */
export const COMPONENTES: Record<string, React.FC<{t: number; p: number; cena: any; idx: number}>> = {Mapa, Documento, Ilustracao, MapaRota};
