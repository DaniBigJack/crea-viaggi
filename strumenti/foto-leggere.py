# Fa le copie leggere delle foto del catalogo, in foto/<destinazione>/: <foto>.avif, grande uguale ma con poco piu' di un terzo del peso, e <foto>-p.avif, larga 320, per le miniature.
# Le foto del catalogo non si toccano: l'app le usa quando manca la copia leggera.
# Da lanciare quando nel catalogo c'e' una foto nuova o cambiata (lo dice build.ps1), prima di build.ps1:
#   pip install "pillow>=11.3"     python strumenti/foto-leggere.py
# foto/fonti.json tiene l'impronta della foto da cui viene ogni copia: cosi' si rifanno solo quelle cambiate, e build.ps1 toglie quelle vecchie.
import hashlib, json, os, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

RADICE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CATALOGO, FOTO = os.path.join(RADICE, 'catalogo'), os.path.join(RADICE, 'foto')

def copie(nome):
    return [os.path.join(FOTO, *(nome + coda).split('/')) for coda in ('.avif', '-p.avif')]

def fai(nome):
    dest, k = nome.split('/')
    im = Image.open(os.path.join(CATALOGO, dest, 'img', k + '.jpg')).convert('RGB')
    grande, piccola = copie(nome)
    os.makedirs(os.path.dirname(grande), exist_ok=True)
    im.save(grande, 'AVIF', quality=50, speed=6)
    im.resize((320, round(im.height * 320 / im.width)), Image.LANCZOS).save(piccola, 'AVIF', quality=52, speed=6)
    return nome

def main():
    indice = os.path.join(FOTO, 'fonti.json')
    prima = json.load(open(indice, encoding='utf-8')) if os.path.exists(indice) else {}
    ora = {}
    for dest in json.load(open(os.path.join(CATALOGO, 'indice.json'), encoding='utf-8-sig'))['destinations']:
        img = os.path.join(CATALOGO, dest, 'img')
        for f in sorted(os.listdir(img)):
            k, coda = os.path.splitext(f)
            if coda != '.jpg': continue
            if k.endswith('-p'): sys.exit(f'{dest}/{f}: un nome non puo\' finire con "-p", e\' quello delle miniature')
            ora[f'{dest}/{k}'] = hashlib.sha256(open(os.path.join(img, f), 'rb').read()).hexdigest()
    nuove = [n for n in ora if prima.get(n) != ora[n] or not all(map(os.path.exists, copie(n)))]
    with ProcessPoolExecutor() as p: list(p.map(fai, nuove))
    buone = {c for n in ora for c in copie(n)}
    vecchie = [os.path.join(d, f) for d, _, F in os.walk(FOTO) for f in F if f.endswith('.avif') and os.path.join(d, f) not in buone]
    for f in vecchie: os.remove(f)
    with open(indice, 'w', encoding='utf-8', newline='\n') as f: json.dump(dict(sorted(ora.items())), f, indent=0); f.write('\n')
    peso = lambda L: sum(map(os.path.getsize, L)) / 1e6
    grandi, mini = [copie(n)[0] for n in ora], [copie(n)[1] for n in ora]
    originali = [os.path.join(CATALOGO, n.split('/')[0], 'img', n.split('/')[1] + '.jpg') for n in ora]
    print(f'{len(nuove)} foto rifatte, {len(vecchie)} copie tolte. {len(ora)} foto: {peso(originali):.1f} MB nel catalogo, {peso(grandi):.1f} MB leggere, {peso(mini):.1f} MB le miniature')

if __name__ == '__main__': main()
