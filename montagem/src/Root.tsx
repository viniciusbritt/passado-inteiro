import {Composition} from 'remotion';
import {Video} from './Video';
import tema from '../tema.json';
import roteiro from '../roteiro.json';
export const RemotionRoot = () => (
  <Composition id="Teste" component={Video} fps={tema.fps} width={tema.largura} height={tema.altura}
    durationInFrames={Math.round((roteiro as any).duracao_s * tema.fps)} />
);
