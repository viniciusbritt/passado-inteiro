"""Sobe um vídeo como PROGRAMADO (privado + data) no Passado Inteiro.
Uso: python programar_youtube.py pacote.json            (só confere, não envia)
     python programar_youtube.py pacote.json --enviar   (envia; só com o OK do dono para este vídeo)
pacote.json: video, titulo, descricao (arquivo .txt), tags, quando (AAAA-MM-DDTHH:MM, Brasília), capa (opcional)"""
import json, sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from google.auth.transport.requests import Request
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build
from googleapiclient.http import MediaFileUpload

sys.stdout.reconfigure(encoding='utf-8')
CANAL, BR = '@passadointeiro', timezone(timedelta(hours=-3))
arq = Path(sys.argv[1]).resolve(); p = json.loads(arq.read_text(encoding='utf-8')); pasta = arq.parent
video = pasta / p['video']; desc = (pasta / p['descricao']).read_text(encoding='utf-8').strip()
quando = datetime.fromisoformat(p['quando']).replace(tzinfo=BR)
erros = []
if not video.exists(): erros.append('vídeo não encontrado')
if len(p['titulo']) > 100: erros.append('título passa de 100 caracteres')
if len(desc.encode()) > 5000: erros.append('descrição passa de 5000 bytes')
if any(c in p['titulo'] + desc for c in '<>'): erros.append('sinal de menor/maior não é aceito')
if sum(len(t) + (2 if ' ' in t else 0) + 1 for t in p['tags']) > 500: erros.append('tags passam de 500 caracteres')
if quando < datetime.now(BR) + timedelta(minutes=30): erros.append('data já passou ou está muito perto')
if p.get('enviado'): erros.append(f"já enviado: {p['enviado']}")
if erros: sys.exit('Não enviei: ' + '; '.join(erros))

cred = Credentials.from_authorized_user_file(str(Path.home() / '.passado-inteiro' / 'token.json'))
if not cred.valid: cred.refresh(Request())
yt = build('youtube', 'v3', credentials=cred)
canal = yt.channels().list(part='snippet,contentDetails', mine=True).execute()['items'][0]
if canal['snippet'].get('customUrl', '').lower() != CANAL: sys.exit('Canal errado. Não enviei.')
fila = canal['contentDetails']['relatedPlaylists']['uploads']
for i in yt.playlistItems().list(part='snippet', playlistId=fila, maxResults=50).execute().get('items', []):
    if i['snippet']['title'] == p['titulo']: sys.exit('Já existe um vídeo com esse título no canal. Não enviei.')
print(f"Canal certo. '{p['titulo']}' | {video.stat().st_size / 1e6:.0f} MB | {quando:%d/%m/%Y %H:%M} (Brasília)")
if '--enviar' not in sys.argv: sys.exit('Só conferência: nada foi enviado.')

pedido = yt.videos().insert(part='snippet,status', notifySubscribers=True, media_body=MediaFileUpload(str(video), mimetype='video/mp4', chunksize=8 << 20, resumable=True), body={
    'snippet': {'title': p['titulo'], 'description': desc, 'tags': p['tags'], 'categoryId': '27', 'defaultLanguage': 'pt-BR', 'defaultAudioLanguage': 'pt-BR'},
    'status': {'privacyStatus': 'private', 'publishAt': quando.astimezone(timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'), 'selfDeclaredMadeForKids': False, 'containsSyntheticMedia': False, 'license': 'youtube', 'embeddable': True}})
r = None
while r is None: _, r = pedido.next_chunk(num_retries=5)
p['enviado'] = r['id']; arq.write_text(json.dumps(p, ensure_ascii=False, indent=1), encoding='utf-8')
if p.get('capa'): yt.thumbnails().set(videoId=r['id'], media_body=str(pasta / p['capa'])).execute()
v = yt.videos().list(part='snippet,status', id=r['id']).execute()['items'][0]
print('Enviado:', r['id'], json.dumps(v['status'], ensure_ascii=False))
