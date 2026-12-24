"""Conecta o canal Passado Inteiro à API do YouTube. Uso: python conectar_youtube.py
Chave e acesso ficam só em C:/Users/<usuario>/.passado-inteiro. Nunca imprime segredos."""
import json
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding='utf-8')
PASTA = Path.home() / '.passado-inteiro'
CHAVE, ACESSO = PASTA / 'client_secret.json', PASTA / 'token.json'
CANAL = '@passadointeiro'
ESCOPOS = ['https://www.googleapis.com/auth/youtube.force-ssl',
           'https://www.googleapis.com/auth/yt-analytics.readonly']


def achar_chave():
    if CHAVE.exists():
        return CHAVE
    # aceita o nome original do Google, ou "client_secret.json.json" (extensão oculta do Windows)
    achados = sorted(PASTA.glob('client_secret*.json'))
    if len(achados) == 1:
        return achados[0]
    if achados:
        sys.exit(f'Há mais de um arquivo client_secret em {PASTA}. Deixe só o do Passado Inteiro.')
    sys.exit(f'Falta o arquivo da chave. Coloque o client_secret baixado do Google em: {PASTA}')


def main():
    PASTA.mkdir(exist_ok=True)
    chave = achar_chave()
    try:
        tipo = json.loads(chave.read_text(encoding='utf-8'))
    except ValueError:
        sys.exit('O arquivo da chave não é um JSON válido. Baixe de novo no Google Cloud.')
    if 'installed' not in tipo:
        sys.exit('Essa chave não é do tipo "App para computador" (Desktop app). Crie outra com esse tipo.')

    from google_auth_oauthlib.flow import InstalledAppFlow
    from googleapiclient.discovery import build
    fluxo = InstalledAppFlow.from_client_secrets_file(str(chave), ESCOPOS)
    cred = fluxo.run_local_server(port=0, prompt='consent select_account', access_type='offline',
                                  authorization_prompt_message='Abri o navegador. Escolha a conta e o canal Passado Inteiro.',
                                  success_message='Pronto! Pode fechar esta aba e voltar para o Claude.')
    if not cred.has_scopes(ESCOPOS) or not cred.refresh_token:
        sys.exit('Faltou marcar alguma permissão. Rode de novo e marque todas as caixas.')
    itens = build('youtube', 'v3', credentials=cred).channels().list(part='snippet', mine=True).execute().get('items', [])
    if not itens:
        sys.exit('Essa conta não tem canal no YouTube. Rode de novo e escolha o Passado Inteiro.')
    canal = itens[0]['snippet']
    if canal.get('customUrl', '').lower() != CANAL:
        sys.exit(f'Você escolheu o canal "{canal["title"]}". Nada foi salvo. Rode de novo e escolha o Passado Inteiro.')
    ACESSO.write_text(cred.to_json(), encoding='utf-8')
    print(f'Conectado ao canal: {canal["title"]}. Nada foi publicado nem alterado.')


if __name__ == '__main__':
    main()
