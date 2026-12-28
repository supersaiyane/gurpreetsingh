from pathlib import Path
import re,base64,sys
d=Path(__file__).resolve().parents[1]
s=(d/'index.html').read_text()
def data(path,mime):
    return 'data:'+mime+';base64,'+base64.b64encode((d/path).read_bytes()).decode()
scripts=re.findall('<script defer src="(.*?)"></script>',s)
assert len(scripts)==4
s=re.sub('<script defer src=".*?"></script>','',s)
s=s.replace('</body>', '\n'.join('<script>\n'+(d/f).read_text()+'\n</script>' for f in scripts)+'\n</body>')
s=re.sub('<link rel="stylesheet" href="(.*?)">',lambda m:'<style>\n'+(d/m[1]).read_text()+'</style>',s)
s=re.sub('src="(assets/img/[^"]+)"',lambda m:'src="'+data(m[1], 'image/webp' if m[1].endswith('webp') else 'image/jpeg')+'"',s)
for path,mime in [('Gurpreet-Singh-Resume.pdf','application/pdf'),('evidence/check_gateway.py','text/plain')]:
    s=s.replace('href="'+path+'" download','href="'+data(path,mime)+'" download="'+Path(path).name+'"')
s=s.replace('href="evidence/gateway.json"','href="https://github.com/supersaiyane/gurpreetsingh/blob/design/portfolio-v4/evidence/gateway.json"')
s=s.replace('href="evidence/keel.json"','href="https://github.com/supersaiyane/gurpreetsingh/blob/design/portfolio-v4/evidence/keel.json"')
Path(sys.argv[1] if len(sys.argv)>1 else 'Gurpreet-Portfolio-V4.html').write_text(s)
