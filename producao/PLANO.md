# Plano da Produção

Escrito em 24/12/2026. É uma proposta: nada foi gerado, baixado, renderizado ou publicado.

## 1. O caminho de um vídeo longo

| # | Etapa | Quem faz | Situação hoje |
|---|---|---|---|
| 1 | Escolher o tema | **Dono**, com ideias dele, da Produção e do Mentor | Conversa |
| 2 | Pesquisa e roteiro, com datas e números conferidos em 2 fontes | Produção | Feito por mim, sem script |
| 3 | Narração na voz do canal | Automático | `narrar_ai33.py` pronto |
| 4 | Marcar o tempo de cada palavra (legenda e cortes) | Automático | `transcrever.py` pronto |
| 5 | Plano de cenas: imagem, movimento, som e música de cada trecho | Produção | Feito por mim; é a etapa mais trabalhosa |
| 6 | Gerar as imagens no Flow | Semiautomático | Sai em lotes; eu confiro e refaço as ruins |
| 7 | Preparar as imagens em alta | Automático | `imagens.py` funciona, mas está preso às pastas do Vietnã |
| 8 | Montar cenas, legenda e sons | Automático | `montar.py` funciona, mas está preso ao Vietnã |
| 9 | Renderizar | Automático | Pronto |
| 10 | Ajustar o volume para -14 LUFS | Automático | Não achei script salvo; falta criar |
| 11 | Conferir: imagem errada, legenda, som | Produção | Lista de conferência no fim desta seção |
| 12 | Miniatura, título e descrição | Produção e Marketing | `thumb.py` pronto |
| 13 | **Aprovar o vídeo final** | **Dono** | Única parada obrigatória |
| 14 | Subir como programado | Automático | Falta: a conexão está com o Coordenador e o envio ainda não existe |

**Três ajustes antes do próximo vídeo:**
1. Criar um modelo de projeto que sirva para qualquer tema. Hoje os scripts têm o caminho do Vietnã escrito dentro.
2. Permitir várias músicas por vídeo. Hoje a montagem só aceita uma, do começo ao fim.
3. Salvar o ajuste de volume como script.

**Conferência antes de mostrar ao dono:** números e datas batem com as fontes; nenhuma imagem com texto ou deformada; legenda igual à fala; efeito combina com a cena; sem whoosh; só música com licença anotada; volume em -14 LUFS.

**Medido no vídeo do Vietnã:** 13min57, 1.799 palavras, 132 imagens (uma a cada 6,3 s) e cerca de 129 palavras por minuto, contando as pausas. O padrão pede uma imagem a cada 7 a 8 s e cerca de 140 palavras por minuto. Seguir o padrão já economiza imagens.

---

## 2. Como caber 2 longos + 3 Shorts por semana no Flow

**O que os arquivos mostram do dia 22/12:**
- O primeiro modelo parou depois de cerca de 73 imagens.
- O Nano Banana 2.1, que tem limite separado, fez mais 62 no mesmo dia, contando testes e miniatura.
- O ritmo foi de quase 2 minutos por imagem.

O limite exato não está escrito em lugar nenhum. 73 é o que vimos num dia, não uma garantia.

**Conta da semana:**

| Item | Imagens |
|---|---|
| 2 longos de cerca de 13 min, 100 imagens novas cada | 200 |
| 3 Shorts, 6 imagens cada (estimativa, o estilo ainda não foi escolhido) | 18 |
| Miniaturas, 3 opções por longo | 6 |
| Refações, cerca de 10% | 22 |
| **Total** | **cerca de 246** |

**Proposta: cerca de 50 imagens por dia, 5 dias por semana.** Fica abaixo das 73 já observadas e leva perto de 1h40 de Flow por dia.

| Dia | Flow (cerca de 50) | Resto do trabalho |
|---|---|---|
| Seg | Longo A, 1ª metade | Roteiro e voz do longo B |
| Ter | Longo A, 2ª metade | Montagem do A |
| Qua | Longo B, 1ª metade | **Dono aprova o A** |
| Qui | Longo B, 2ª metade | A no ar; montagem do B |
| Sex | Shorts, miniaturas e refações | **Dono aprova o B e os Shorts** |
| Sáb | Folga para atraso | B no ar |
| Dom | Livre | Roteiro e voz do próximo longo A |

**Regras para não estourar:**
- Conferir o Flow antes de cada lote e parar no primeiro aviso de limite.
- Usar o Nano Banana 2.1 como principal e guardar o outro modelo como reserva.
- Voltar a uma mesma imagem com outro enquadramento quando a história volta ao mesmo lugar.
- Fazer mapas, contadores e datas na montagem, sem gastar imagem.
- Tirar os Shorts do assunto do longo da semana e reaproveitar as imagens dele.

**Risco:** o apertado não é só o Flow. Dois roteiros bem pesquisados por semana exigem muito. Recomendo começar com 1 longo de estoque pronto antes de prometer 2 por semana. Se faltar tempo, adiar um longo é melhor que publicar um fraco.

---

## 3. Mapa de música por momento

**O que temos:**

| Arquivo | Duração | Pode usar? |
|---|---|---|
| `epica-film-score` | 2:01 | Sim, Mixkit (licença gratuita) |
| `epica-tambores` | 1:46 | Sim, Mixkit (licença gratuita) |

As duas faixas são épicas. As sugestões abaixo vêm do nome e da origem.

| Momento | Como deve soar | Temos? | O que falta |
|---|---|---|---|
| Gancho e tensão | Grave, pulsação lenta, quase sem melodia | Não | 2 faixas |
| Explicação e mapas | Discreta, de fundo, sem drama | Não | 2 faixas |
| Batalha | Tambores e metais | Sim: `epica-tambores` | 1 faixa para variar |
| Luto e preço da guerra | Piano ou cordas, lenta, com espaço | Não | 2 faixas |
| Virada | Começa baixa e cresce | Talvez: `epica-film-score` | 1 faixa |
| Final e resposta | Solene, com encerramento claro | Não | 1 faixa |

**Total: 9 faixas**, de preferência da Biblioteca de Áudio do YouTube e sem exigência de crédito. Antes de baixar, trago a lista com nome, origem e tamanho para o dono aprovar.

**Regras de uso:**
- Trocar de música na virada de capítulo ou de emoção, nunca no meio de uma frase.
- Usar silêncio de propósito: 1 a 2 segundos antes de uma revelação valem mais que tambor.
- Não pôr música épica em cena de massacre ou de luto.
- Anotar nome, artista, origem e licença de cada faixa.

**Efeitos que também faltam:** helicóptero, motor de tanque e chiado de TV. No Vietnã, as cenas de helicóptero usaram som de avião e a do tanque usou som de metal. Isso foge da regra de o som combinar com a imagem.

---

## 4. Três ideias para o próximo longo

Datas e números abaixo são de memória e serão conferidos na pesquisa, antes do roteiro.

### Ideia 1 (recomendada): "Você é um pracinha": a guerra pelos olhos de um soldado brasileiro
- **Formato:** uma pessoa só, em primeira pessoa. O personagem é fictício, avisado no vídeo, e tudo em volta dele é real.
- **Gancho:** novembro de 1944, Itália. Um rapaz brasileiro que nunca viu neve recebe ordem de subir um morro que já derrubou outros ataques.
- **Pergunta que segura até o fim:** ele desce vivo do Monte Castelo?
- **Caminho:** convocação, navio, frio, ataques fracassados, vitória em fevereiro de 1945 e a volta para um país que logo esqueceu dele.
- **Por que esta:** é a que mais diferencia o canal, fala direto com o brasileiro e aproveita uma vontade antiga do dono. Se funcionar, vira série.
- **Imagens:** cerca de 100 novas. O rosto do personagem precisa ficar igual em todas, e esse é o maior risco. Eu testaria 5 imagens antes do lote.

### Ideia 2: As últimas 24 horas de Saigon
- **Formato:** contagem regressiva, hora a hora, com relógio na tela.
- **Gancho:** o rádio toca uma música de Natal em pleno abril. Para quem conhecia o código, era o aviso para fugir.
- **Pergunta que segura até o fim:** quem conseguiu lugar no último helicóptero, e quem ficou?
- **Por que esta:** continua o vídeo que já está no ar e um puxa audiência para o outro.
- **Imagens:** a mais barata, porque aproveita parte das imagens do Vietnã.
- **Contra:** repete o tema logo no segundo vídeo.

### Ideia 3: A Guerra do Paraguai inteira
- **Formato:** "história inteira", a única das três.
- **Gancho:** março de 1870. Solano López, cercado e quase sem exército, se recusa a se render.
- **Pergunta que segura até o fim:** como um país enfrentou três vizinhos e perdeu grande parte do seu povo?
- **Por que esta:** tema brasileiro e muito estudado na escola, o que tende a render busca por muito tempo.
- **Contra:** não diferencia o canal, e o número de mortos é discutido entre historiadores. O roteiro teria de mostrar essa dúvida.

**Ordem que recomendo:** 1, depois 3, depois 2.

---

## O que espero do dono
Escolher a ideia, ou trazer a dele.

Depois da escolha, preparo o roteiro e a lista de músicas para aprovação.
