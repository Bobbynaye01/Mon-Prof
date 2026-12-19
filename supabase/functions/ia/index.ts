// Relais vers le modèle d'IA. La clé reste ici (secret IA_CLE), jamais dans le navigateur.
// Compatible avec toute API au format OpenAI. Secrets facultatifs : IA_URL, IA_MODELES (séparés par des virgules).
import { createClient } from 'npm:@supabase/supabase-js@2';

const URL_IA = Deno.env.get('IA_URL') ?? 'https://api.groq.com/openai/v1/chat/completions';
const MODELES = (Deno.env.get('IA_MODELES') ?? 'openai/gpt-oss-120b,openai/gpt-oss-20b').split(',').map((m) => m.trim());
const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS' };
const dire = (code: number, corps: unknown) => new Response(JSON.stringify(corps), { status: code, headers: { ...CORS, 'Content-Type': 'application/json' } });
const REGLE = 'Tu travailles uniquement pour une application de révision destinée à des lycéens, parfois mineurs. Réponds seulement à ce qui concerne les cours, la méthode de travail ou l\'orientation scolaire ; pour le reste, refuse gentiment en une phrase et propose de revenir au cours. Reste adapté à un public mineur. Ne demande aucune information personnelle. Si un élève parle d\'un danger ou d\'une grande détresse, réponds avec douceur et invite-le à en parler tout de suite à un adulte de confiance ou aux urgences. N\'écris jamais de LaTeX ni de Markdown : écris les formules avec des caractères simples, par exemple Δ = b² − 4ac, √x, 3 × 10⁸.';
// Secret IA_CLE, ou à défaut une clé Groq enregistrée sous un autre nom.
const trouverCle = () => (Deno.env.get('IA_CLE') ?? Object.values(Deno.env.toObject()).find((v) => v.trim().startsWith('gsk_')) ?? '').trim();
// Si du LaTeX passe quand même : les délimiteurs et les exposants simples deviennent du texte.
const EXP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', 'n': 'ⁿ' };
const propre = (t: string) => t.replace(/\\{1,2}[()[\]]/g, '').replace(/(^|[\s"(«])\*\*([^*\n]+)\*\*/g, '$1$2').replace(/\^\{?([-0-9n]+)\}?/g, (_, x) => [...x].map((c) => EXP[c] ?? c).join(''));

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  const cle = trouverCle();
  if (req.method === 'GET') return dire(200, { pret: !!cle });
  if (req.method !== 'POST') return dire(405, { code: 'methode' });
  if (!cle) return dire(503, { code: 'non_configure' });

  const jeton = (req.headers.get('authorization') ?? '').replace(/^Bearer /i, '');
  let qui = ''; let max = 25;
  if (jeton.split('.').length === 3) { const { data } = await admin.auth.getUser(jeton); if (data?.user) { qui = `u:${data.user.id}`; max = 60; } }
  if (!qui) qui = `ip:${await empreinte((req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim())}`;

  let corps; try { const t = await req.text(); if (t.length > 60000) return dire(413, { code: 'trop_long' }); corps = JSON.parse(t); } catch { return dire(400, { code: 'illisible' }); }
  const messages = (Array.isArray(corps?.messages) ? corps.messages : []).slice(-14).map((m: { role?: string; content?: unknown }) => ({ role: m?.role === 'assistant' ? 'assistant' : 'user', content: String(m?.content ?? '').slice(0, 24000) })).filter((m: { content: string }) => m.content);
  if (!messages.length) return dire(400, { code: 'vide' });

  const { data: permis, error } = await admin.rpc('compter', { p_qui: qui, p_max: max });
  if (error) { console.error(error.message); return dire(500, { code: 'serveur' }); }
  if (!permis) return dire(429, { code: 'rate_limited' });

  let dernier = 502;
  for (const model of MODELES) {
    const r = await fetch(URL_IA, { method: 'POST', headers: { Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(60000), body: JSON.stringify({ model, messages: [{ role: 'system', content: REGLE }, ...messages], temperature: 0.4, max_tokens: 3000, ...(model.includes('gpt-oss') ? { reasoning_effort: 'low' } : {}) }) }).catch((e) => { console.error(model, String(e)); return null; });
    if (r?.ok) { const j = await r.json(); const texte = j?.choices?.[0]?.message?.content; if (texte) return dire(200, { texte: propre(texte) }); } else if (r) { dernier = r.status; console.error(model, r.status, (await r.text()).slice(0, 300)); }
  }
  return dire(dernier === 429 ? 429 : 502, { code: dernier === 429 ? 'rate_limited' : 'modele' });
});

// L'adresse IP n'est jamais enregistrée telle quelle.
async function empreinte(ip: string) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip + Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'))); return [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join(''); }
