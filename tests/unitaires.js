// Vérifie les leçons modèles, l’enchaînement des parties, la double vérification, les courbes et la lecture des formules.
import { AI, modelParts, opening, tidy, cleanStep, plainLesson } from '../src/ai.js';
import { MODELS } from '../src/models.js';
import { PROPS } from '../src/props.js';
import fs from 'fs';
import { compile } from '../src/board.js';
import { speakable, breaths, soundKey, withoutName } from '../src/speech.js';
let faux = 0; const ok = (n, c) => { if (!c) faux += 1; console.log(c ? 'ok  ' : 'FAUX', n); };
process.on('exit', () => { if (faux) { console.log(faux + ' test(s) en échec'); process.exitCode = 1; } });

const P=JSON.parse(fs.readFileSync('public/programme.json'));
for(const [k,m] of Object.entries(MODELS)){const ch=P.find(c=>[c.m,c.n,c.t].join('/')===k);ok('chapitre trouvé '+k,ch);let mots=0,n=0,qz=0;for(const p of m.parts)for(const s of p.steps){n++;const c=cleanStep(s);ok2(c&&c.say===s.say&&(!s.quiz||c.quiz)&&(c.act===s.act),s.say);mots+=s.say.split(/\s+/).length;if(s.quiz)qz++}ok('objets',m.props.every(p=>PROPS[p]));console.log('   ',m.parts.length,'parties,',n,'étapes,',qz,'questions, environ',(mots/150+qz*.35).toFixed(1),'min')}
function ok2(c,n){if(!c)ok('étape : '+n,false)}
const ch=P.find(c=>c.t==='Suites numériques');const me={teacher:'Léo',name:'M',level:'',misses:'',first:true};const ai=new AI();const prompts=[];
ai.sample=async(p,o)=>{const i=+/UNIQUEMENT la partie (\d)/.exec(p)[1]-1;prompts.push(p);const L=[0,1,2,3].map(j=>JSON.stringify({say:`p${i}e${j}`,act:'point',env:'space',clear:true,prop:j?'volcano':undefined,board:[{k:'title',t:'x'},{k:'text',t:'t'+j}],...(j===3?{quiz:{q:'Q'+i,o:['a','b','c'],a:1,why:'w',n:'n'}}:{})}));return{text:L.join('\n')}};
ai.sample.json=async p=>p.includes('Construis le plan')?{question:'Q ?',hook:'Une situation.',fil:'un escalier',rappel:'Tu sais additionner.',props:['bars','xx'],env:'campus',parts:['A','B','C','D'].map(t=>({t,idee:'i',regle:'r'}))}:[];
(async()=>{let plan;const got=[];await ai.lesson(ch,me,{onPlan:p=>{plan=p},onPart:(i,S)=>got.push([i,S])});ok('plan puis 4 parties dans l’ordre',plan.parts.length===4&&got.map(g=>g[0]).join('')==='0123');ok('chaque partie connaît tout ce qui a été dit',prompts[3].includes('p0e0')&&prompts[3].includes('p2e2')&&prompts[3].includes('Une situation.'));ok('le fil rouge est rappelé partout',prompts.every(p=>p.includes('un escalier')));
const S=got[1][1];ok('un titre par partie, tableau conservé ensuite',S[0].clear&&S[0].board[0].t==='B'&&!S[1].clear&&S[1].board.every(b=>b.k!=='title'));ok('pas de décor ni d’objet étranger',S.every(s=>!s.env&&(!s.prop||s.prop==='bars')));console.log(opening(ch,me,plan).map(s=>s.say).join(' | '));ok('résumé sans IA : pas de rappel d’un autre chapitre',plainLesson(ch).filter(s=>s.quiz).length===1)})();

{
const ch={t:'Test',m:'Maths',n:'Première',c:'A. B. C.',s:'x',q:'q',r:['1','2','3'],o:['ball','bars']};const me={teacher:'L',name:'M',level:'',misses:''};
const Q=[0,1,2,3,4,5,6].map(i=>({q:'q'+i,o:['a','b','c','d'],a:i===2?3:1,why:'w',n:'n'}));
let seen='';const ai=new AI();ai.sample=async(p,o)=>{let t='';for(let i=0;i<12;i++){const l=JSON.stringify({say:'s'+i,act:'point',board:[{k:'text',t:i===3?'2+2=5':'x'}]})+'\n';o.onText({delta:l,text:t+=l});await 0}return{text:t}};
ai.sample.json=async(p)=>{if(p.startsWith('Tu corriges')){seen=p;return Q.map((q,i)=>({i,a:i===5?-1:1,why:'ok'+i}))}if(p.startsWith("Tu es l'inspecteur")){const first=p.includes('"say":"s0"');await new Promise(r=>setTimeout(r,first?60:5));if(p.includes('"say":"s10"'))throw{code:'rate_limited'};return first?[{i:3,step:{say:'s3 corrigé',act:'point',board:[{k:'text',t:'2+2=4'}]}},{i:4,step:null}]:[]}return Q};
(async()=>{const q=await ai.quiz(ch,me);ok('réponse fausse et question ambiguë écartées',q.length===5&&!q.some(x=>['q2','q5'].includes(x.q)));ok('le correcteur ne voit pas la réponse',!seen.includes('"a":1')&&!seen.includes('"a":3'));ok('explication du correcteur gardée',q[0].why==='ok0');
})();
}

for (const [f,x,w] of [['2^x',3,8],['-x^2+4x',1,3],['exp(x)',0,1],['e^(2x)',1,Math.E**2],['x*exp(-x)',1,1/Math.E],['2sin(x)',Math.PI/2,2],['3x²−2x',2,8],['ln(x)',1,0],['√(x)',9,3],['(x-1)(x+2)',3,10],['y = cos(π x)',1,-1],['xe^x',1,Math.E]]) { let v; try { v = compile(f)(x); } catch (e) { v = NaN; } ok('courbe ' + f, Math.abs(v - w) < 1e-9); }

ok('x² se lit', speakable('x² + 1') === 'x au carré plus 1'); ok('1/x se lit', speakable('1/x') === '1 sur x');

// Voix enregistrées
ok('découpage en phrases',JSON.stringify(breaths('Exact, bien joué ! 5! = 120. En 27 av. J.-C. Auguste règne.'))===JSON.stringify(['Exact, bien joué !','5! = 120.','En 27 av. J.-C.','Auguste règne.'])||breaths('Exact, bien joué ! 5! = 120.').length===2);
ok('clé stable',soundKey("l’aire")===soundKey("l'aire")&&soundKey('a')!==soundKey('b'));
ok('sans le prénom',withoutName('On y va, Awa !','Awa')==='On y va !'&&withoutName('Bravo Awa !','Awa')==='Bravo !');
const M0=fs.readFileSync('src/main.js','utf8');for(const x of ['Exact, bien joué !','Oui, c’est ça !','Parfait !','Bravo, tu as compris !','Pas tout à fait, on regarde ensemble. La bonne réponse est : ','On vérifie avec un petit QCM ?','Sans faute !','Bien, tu tiens le bon bout.','On va reprendre ça ensemble.','et je vais t’aider toute l’année. Choisis une matière.','Est-ce que ma voix te plaît ?'])ok('phrase enregistrable : '+x,M0.includes(x)&&fs.readFileSync('outils/phrases.js','utf8').includes(x));
ok('formule en français',cleanStep({say:'a',board:[{k:'formule',t:'x=1'}]}).board[0].k==='formula');
