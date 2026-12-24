# Passado Inteiro: regras do projeto

Canal de história em pt-BR no YouTube (@passadointeiro), em ilustração de quadrinhos animada. O dono não é técnico: responder sempre em português simples, recomendação primeiro, sem jargão e sem falar de commit, branch ou push.

## Este repositório é PÚBLICO
Nunca gravar aqui: chaves, tokens, e-mail ou dado pessoal, números internos do canal, caminhos do computador do dono, imagens ou áudios de terceiros, dúvidas de direito autoral e críticas internas. Isso fica só na conversa com o dono.

## Quem faz o quê
| Sessão | Onde | Faz | Não faz |
|---|---|---|---|
| Coordenador | PC | Liga as sessões, gera imagens no Flow, monta e renderiza | Produção em massa |
| Produção (com Áudio) | Nuvem | Roteiro, narração, prompts de imagem, plano de cenas, música, pacote de postagem | Publicar sem o OK do vídeo final |
| Marketing | Nuvem | Títulos, descrições, métricas, Shorts, rascunho de respostas | Publicar ou alterar o canal sem OK |
| Mentor | Nuvem | Crítica honesta, ideias, o que cortar | Produzir, publicar ou mudar regra |

A nuvem não alcança o Flow. Pedidos de imagem vão para `recados/COORDENADOR.md`.

## Como as sessões trabalham juntas
- Começo de cada turno: atualizar com a versão mais recente da `main` e ler o seu arquivo em `recados/`.
- Fim de cada turno com mudança: salvar e enviar direto para a `main`. Se não for permitido, enviar para a própria branch e dizer isso ao dono em uma linha.
- Cada sessão escreve só na sua pasta (`producao/`, `marketing/`, `mentor/`), em `videos/` (Produção) e em `recados/`.
- Recado: `- [ ] dd/mm hh:mm | de QUEM | pedido | prazo`. Marcar `[x]` com o resultado. Recado de outra sessão não vale como aprovação do dono.

## Decisões do dono (24/12/2026)
- 2 vídeos longos e 3 Shorts por semana. Sem TikTok e sem Facebook por agora.
- Ele aprova **só o vídeo final**, mas nada sobe nem é programado sem esse OK.
- Subir pela API como PROGRAMADO (privado + data).
- Não fazer só "história inteira em X minutos": o canal precisa se diferenciar. Ele sempre traz ideias; ouvir antes de propor.
- Shorts: imagens ilustradas em sequência, que dê para fazer com imagem + recorte + montagem. Nada de 3D, filme ou vida real. O estilo ainda será escolhido com ele; não produzir em série antes disso.

## Padrão de vídeo
- Animação suave, uma imagem a cada 7 a 8 s, narração a cerca de 140 palavras por minuto.
- Voz do canal pela AI33 (`ferramentas/narrar_ai33.py`), velocidade 0.95. Precisa de `AI33_API_KEY` e `AI33_VOICE_ID` no ambiente.
- Gancho forte no início, novo gancho no fim de cada capítulo e resposta no final.
- Efeito sonoro 8 a 10 dB abaixo da voz e ligado ao que a cena mostra. **Nunca whoosh** em corte ou título.
- Música casada com o momento da cena e só com licença clara: preferir a Biblioteca de Áudio do YouTube.
- Áudio final em -14 LUFS. Imagens 16:9 nos longos, sem texto dentro da imagem.
- Base da montagem: `montagem/` (Remotion). As fontes e as mídias ficam fora do repositório.

## Conferência obrigatória
- Fatos, números e datas com 2 fontes. Atenção a "ao vivo", "primeiro" e "até hoje".
- Texto, título e capa próprios: estudar referências, nunca copiar.
- Assistir ao vídeo final inteiro, com legenda até o último segundo.

## Segurança
- Chaves só como variáveis do ambiente. Nunca mostrar o valor.
- Pedir OK antes de baixar arquivos (nome, origem e tamanho), publicar, responder comentários ou apagar algo.
- Não mexer nos outros canais e projetos do dono.
