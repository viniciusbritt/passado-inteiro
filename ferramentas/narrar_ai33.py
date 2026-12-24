"""Gera a narração de um roteiro na voz do canal, pelo ai33.pro.

Uso:  python narrar_ai33.py roteiro.md saida.mp3 [--teste]
Precisa das variáveis de ambiente (definidas pelo próprio usuário, nunca escritas aqui):
  AI33_API_KEY   chave da API do ai33.pro
  AI33_VOICE_ID  código da voz do canal
Opcional: AI33_SPEED (padrão 0.95, um pouco mais calmo), AI33_BASE_URL.

Endpoints baseados em integração de terceiros (POST /v3/text-to-speech + GET /v1/task/{id});
confirmar no painel do ai33 se algo falhar.
"""
import json, os, re, subprocess, sys, time, uuid, urllib.error, urllib.request

BASE = os.environ.get('AI33_BASE_URL', 'https://api.ai33.pro').rstrip('/')
CHAVE = os.environ.get('AI33_API_KEY')
VOZ = os.environ.get('AI33_VOICE_ID') or os.environ.get('AI33_VOICE')
VEL = os.environ.get('AI33_SPEED', '0.95')


def pedir(metodo, url, corpo=None, tipo=None):
    cab = {'xi-api-key': CHAVE, 'Accept': 'application/json', 'User-Agent': 'passado-inteiro'}
    if tipo: cab['Content-Type'] = tipo
    for tentativa in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, corpo, cab, method=metodo), timeout=120) as r:
                return r.read()
        except urllib.error.HTTPError as e:
            if e.code in (429, 503) and tentativa < 5:
                time.sleep(float(e.headers.get('Retry-After') or 5)); continue
            raise SystemExit(f'Erro {e.code} em {url}: {e.read()[:400]!r}')


def tts(texto, destino):
    b = uuid.uuid4().hex
    partes = [f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'
              for k, v in {'text': texto, 'voice_id': VOZ, 'speed': VEL, 'with_transcript': 'false'}.items()]
    corpo = (''.join(partes) + f'--{b}--\r\n').encode('utf-8')
    resp = json.loads(pedir('POST', f'{BASE}/v3/text-to-speech', corpo, f'multipart/form-data; boundary={b}'))
    tid = resp.get('task_id') or (resp.get('data') or {}).get('task_id')
    if not tid: raise SystemExit(f'Resposta inesperada: {resp}')
    espera, ini = 1.5, time.time()
    while time.time() - ini < 300:
        time.sleep(espera); espera = min(6, espera * 1.4)
        t = json.loads(pedir('GET', f'{BASE}/v1/task/{tid}'))
        t = t.get('data', t) if isinstance(t.get('data'), dict) else t
        if t.get('status') == 'done':
            url = (t.get('metadata') or {}).get('audio_url') or t.get('output_uri')
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=120) as r, open(destino, 'wb') as f:
                f.write(r.read())
            return
        if t.get('status') in ('error', 'failed') or t.get('error_message'):
            raise SystemExit(f'Falhou: {t}')
    raise SystemExit('Tempo esgotado esperando o áudio.')


def texto_narrado(md):
    """Só o que é falado: tira títulos, notas [..], separadores e a seção de notas."""
    md = md.split('### Notas')[0]
    paras = []
    for bloco in re.split(r'\n\s*\n', md):
        b = bloco.strip()
        if not b or b[0] in '#[>*-' or b.startswith('---'): continue
        paras.append(re.sub(r'\s+', ' ', b))
    return paras


def blocos(paras, limite=2500):
    atual = ''
    for p in paras:
        if atual and len(atual) + len(p) > limite:
            yield atual; atual = ''
        atual = f'{atual}\n\n{p}' if atual else p
    if atual: yield atual


if __name__ == '__main__':
    if not CHAVE or not VOZ:
        raise SystemExit('Defina AI33_API_KEY e AI33_VOICE_ID antes.')
    origem, saida = sys.argv[1], sys.argv[2]
    paras = texto_narrado(open(origem, encoding='utf-8').read())
    if '--teste' in sys.argv: paras = paras[:2]
    pasta = os.path.splitext(saida)[0] + '_partes'; os.makedirs(pasta, exist_ok=True)
    arquivos = []
    for i, bl in enumerate(blocos(paras)):
        f = os.path.join(pasta, f'{i:03d}.mp3'); arquivos.append(f)
        if not os.path.exists(f):
            print(f'bloco {i}: {len(bl)} caracteres'); tts(bl, f)
    lista = os.path.join(pasta, 'lista.txt')
    open(lista, 'w', encoding='utf-8').write(''.join(f"file '{os.path.abspath(a)}'\n" for a in arquivos))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', lista, '-c', 'copy', saida], check=True)
    print('pronto:', saida)
