# Passado Inteiro: regras do projeto

Canal de história em pt-BR no YouTube (@passadointeiro), em ilustração de quadrinhos animada. O dono não é técnico: responder sempre em português simples, recomendação primeiro, sem jargão e sem falar de commit, branch ou push.

## Este repositório é PÚBLICO
Nunca gravar aqui: chaves, tokens, e-mail ou dado pessoal, números internos do canal, caminhos do computador do dono, imagens ou áudios de terceiros, dúvidas de direito autoral e críticas internas. Isso fica só na conversa com o dono.

## Quem faz o quê
| Sessão | Onde | Faz | Não faz |
|---|---|---|---|
| Coordenador | PC | Liga as sessões, gera imagens no Flow, monta e renderiza. **Faz os Shorts inteiros** (decisão do dono, 27/12/2026) | Publicar sem o OK do vídeo final |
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
- Subir pela API como PROGRAMADO (privado + data), com `ferramentas/programar_youtube.py`. Só o Coordenador envia: a conexão do canal fica no computador.
- Longos (decisão de 24/12/2026): NÃO são guerra explicada nem investigação. São vídeos de "como era a vida de...", com o dia a dia de pessoas reais e ritmo calmo. A pegada de gancho rápido fica só nos Shorts. Próximo: "Como era a vida de um soldado brasileiro na Segunda Guerra Mundial" (roteiro em `videos/03-vida-soldado-brasileiro/roteiro.md`).
- Não fazer só "história inteira em X minutos": o canal precisa se diferenciar. Ele sempre traz ideias; ouvir antes de propor.
- Shorts: estilo APROVADO em 24/12/2026, o **mapa animado**. Modelo:
  - Abertura com impacto: narração desde o primeiro instante, imagem nova a cada 1 s, palavras gigantes, tremor, clarão. **Nunca tela preta, nem por meio segundo** (reprovado pelo dono em 24/12/2026): a imagem continua até a próxima entrar.
  - Curiosidade aberta no começo e respondida só no final.
  - Fotos reais com crédito e data, e linha do tempo quando houver movimento de tropas.
  - Texto digitado letra por letra quando houver notícia ou documento.
  - 60 a 70 s. Nada de 3D ou filme.
- Calendário: `marketing/CALENDARIO.md` (longos domingo 10h e quinta 18h; Shorts terça, sexta e sábado 19h).

## Padrão de vídeo
- Animação suave, uma imagem a cada 7 a 8 s, narração a cerca de 140 palavras por minuto.
- Voz pela AI33 (`ferramentas/narrar_ai33.py`): uma para os longos (velocidade 0.95) e outra para os Shorts. Os códigos vieram por mensagem do Coordenador. A chave não está na nuvem: enquanto o dono não cadastrar `AI33_API_KEY`, a narração é gravada no computador. Mandar o texto pronto em `recados/COORDENADOR.md`.
- `ferramentas/encaixar_voz.py` enxuga as pausas e marca o tempo de cada palavra.
- Gancho forte no início, novo gancho no fim de cada capítulo e resposta no final.
- Efeitos sonoros, nos Shorts e nos longos: seguir `producao/SONS.md`. **Nunca whoosh**.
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
