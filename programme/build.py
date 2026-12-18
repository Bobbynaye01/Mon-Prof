import re,json,hashlib
from collections import Counter
out=[]
for f in ['maths-physique.txt','svt-info.txt','histoire-geo.txt']:
    for l in open(f):
        l=l.rstrip('\n')
        l=re.sub(r'\|\|([uv])\|\|',r'‖\1‖',l); l=l.replace('|q₁q₂|','∣q₁q₂∣'); l=re.sub(r'\|(x(?: − [a3])?)\|(?=[ ])',r'∣\1∣',l)
        if not l: continue
        if l[:2]=='# ': cur=l[2:].split(' > '); continue
        p=l.split('|'); assert len(p)==7,(len(p),l)
        assert len(set(p[4:]))==3,l
        out.append(dict(m=cur[0],n=cur[1],t=p[0],c=p[1].strip(),s=p[2],q=p[3],r=p[4:]))
obj={}
for l in open('objets.txt'):
    m,n,v=l.strip().split('|'); obj[m,n]=v.split()
from itertools import groupby
js=open('../src/props.js').read()
for (m,n),grp in groupby(out,lambda x:(x['m'],x['n'])):
    grp=list(grp); v=obj[m,n.split(' ')[0]]; assert len(v)==len(grp),(m,n,len(v),len(grp))
    for c,o in zip(grp,v):
        c['o']=o.split('/'); assert len(c['o'])==2 and all(f'  {k}() ' in js for k in c['o']),(c['t'],o)
assert len({(x['m'],x['n'],x['t']) for x in out})==len(out)
open('../public/programme.json','w').write('[\n'+',\n'.join(json.dumps(x,ensure_ascii=False) for x in out)+'\n]')
print(len(out),Counter(x['m'] for x in out))
