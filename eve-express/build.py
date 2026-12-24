from pathlib import Path
import html, re, json, base64, subprocess
ROOT=Path(__file__).resolve().parent
SRC=ROOT/'src'
R=SRC/'rail'
V=ROOT/'vendor'/'three'
def read(p):
    return p.read_text(encoding='utf-8-sig')
def js(v):
    return json.dumps(v,ensure_ascii=False).replace('<','\\u003c')
def build():
    g=json.loads(read(ROOT/'profiles'/'ridge.json'))
    assert isinstance(g["title"],str) and g["title"].strip()
    assert g["wishes"] and all(isinstance(w,str) and w.strip() for w in g["wishes"])
    parts=['rail/fallback','world','pine','jewels','rail/land','rail/train','rail/night','rail/controls','rail/card','rail/dream','rail/main']
    code='\n'.join(read(SRC/(s+'.js')) for s in parts)
    values=dict(title=html.escape(g['title']),gift=js(g),code=code,style=read(R/'station.css'),
        license=read(V/'LICENSE'),core=js(read(V/'build'/'three.core.js')),three=js(read(V/'build'/'three.module.js')),
        sky=base64.b64encode((ROOT/'assets'/'pass.webp').read_bytes()).decode())
    page=re.sub('@([a-z]+)@',lambda m:values[m[1]],read(R/'station.html'))
    assert not re.search(r'@(code|tests|style|gift|sky)@',page)
    subprocess.run(['node','--check'],input=page.split('<script>')[-1].split('</script>')[0].encode(),check=True)
    folder=ROOT/'site'
    folder.mkdir(exist_ok=True)
    target=folder/'index.html'
    target.write_text(page,encoding='utf-8',newline='\n')
    print(target.name,target.stat().st_size)
if __name__=='__main__':
    build()
