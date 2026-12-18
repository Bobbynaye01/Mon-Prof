# Recalcule les réponses chiffrées du programme, sans regarder la réponse écrite.
import json
from sympy import *
from math import comb, log10
x,n,h=symbols('x n h',real=True)
P={(c['m'],c['n'],c['t']):c for c in json.load(open('../public/programme.json'))}
def g(m,n,t): return next(c for k,c in P.items() if k[0]==m and k[1].startswith(n) and k[2].startswith(t))
def num(s):
    s=s.replace('−','-').replace(',','.').replace('%','').replace('€','').strip(); s=s.split(' ')[0]; return float(Rational(s)) if '/' in s else float(s)
M,F,S,I='Maths','Physique-Chimie','SVT','Informatique'
T=[(M,'Seconde','Droites',Rational(5-1,2-0)),(M,'Seconde','Fonctions : im',3**2+1),(M,'Seconde','Proportions',(1.2*.8-1)*100),(M,'Seconde','Tableaux',Rational(3,12)),(M,'Seconde','Probab',1-.3),(M,'Seconde','Arith',[q for q in (29,27,51) if isprime(q)][0]),(M,'Seconde','Algo',len(range(3))),
(M,'Première','Suites',2+10*3),(M,'Première','Second',discriminant(x**2-5*x+6)),(M,'Première','Dérivation',diff(x**2).subs(x,3)),(M,'Première','Fonctions trig',cos(pi/3)),(M,'Première','Produit',2*-3+3*2),(M,'Première','Géom',sqrt(25)),(M,'Première','Probabilités cond',.5*.4),(M,'Première','Variables',10*.1),
(M,'Terminale','Dénomb',comb(5,2)),(M,'Terminale','Limites de suites',limit(Rational(1,2)**n,n,oo)),(M,'Terminale','Limites de fonctions',limit(1/x,x,oo)),(M,'Terminale','Calcul int',integrate(x,(x,0,2))),(M,'Terminale','Loi bin',20*.25),(M,'Terminale','Produit scalaire',1*3+2*0-1*3),(M,'Terminale','Listes',len([2,5]+[9])),
(F,'Seconde','Corps',60/20),(F,'Seconde','Solutions',10/.5),(F,'Seconde','Modèle',14-6),(F,'Seconde','Transformations chim',2),(F,'Seconde','Émission',1/.002),(F,'Seconde','Circuits',5/10),
(F,'Première','Synthèse',3/4*100),(F,'Première','Avancement',min(3,4//2)),(F,'Première','Énergie élec',1000*2/1000),(F,'Première','Ondes',5*2),(F,'Première','Fluides',2),
(F,'Terminale','Acides',-log10(1e-3)),(F,'Terminale','Radio',100*.5**2),(F,'Terminale','Deux',10/2),(F,'Terminale','Premier',4180),(F,'Terminale','Son',round(10*log10(2))),(F,'Terminale','Lunette',100/2),(F,'Terminale','Circuit RC',1000*1e-3),
(S,'Première','Mitose',46/2),(S,'Première','Maladies',Rational(1,4)),(I,'Première','Entiers en',int('1010',2)),(I,'Première','Tuples',[4,7,9][1])]
bad=0
for m,niv,t,v in T:
    c=g(m,niv,t); r=num(c['r'][0]); ok=abs(r-float(v))<1e-6; bad+=not ok
    if not ok: print('FAUX',c['t'],c['r'][0],v)
    for d in c['r'][1:]:
        try:
            if abs(num(d)-float(v))<1e-6: print('DISTRACTEUR JUSTE',c['t'],d)
        except Exception: pass
E=[(expand((x+3)**2)-(x**2+6*x+9)),diff(x**3-2*x)-(3*x**2-2),simplify(diff(exp(2*x))-2*exp(2*x)),simplify(log(8)-3*log(2)),diff(x**3)-3*x**2,diff(cos(x))+sin(x)]
print(len(T),'calculs,',bad,'faux ; formules',[simplify(e)==0 for e in E],'; 0.1+0.2==0.3',.1+.2==.3)
