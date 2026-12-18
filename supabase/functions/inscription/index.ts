// Crée un compte avec un identifiant et un mot de passe. Aucune adresse e-mail n'est demandée à l'élève.
import { createClient } from 'npm:@supabase/supabase-js@2';

const admin = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } });
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS' };
const dire = (code: number, corps: unknown) => new Response(JSON.stringify(corps), { status: code, headers: { ...CORS, 'Content-Type': 'application/json' } });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return dire(405, { code: 'methode' });
  let c; try { const t = await req.text(); if (t.length > 2000) return dire(413, { code: 'trop_long' }); c = JSON.parse(t); } catch { return dire(400, { code: 'illisible' }); }
  const identifiant = String(c?.identifiant ?? '').trim().toLowerCase(); const motdepasse = String(c?.motdepasse ?? '');
  if (!/^[a-z0-9][a-z0-9._-]{2,23}$/.test(identifiant)) return dire(400, { code: 'identifiant' });
  if (motdepasse.length < 8 || motdepasse.length > 72) return dire(400, { code: 'motdepasse' });
  const ip = (req.headers.get('x-forwarded-for') ?? '').split(',')[0].trim();
  const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip + Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')));
  const { data: permis, error: e1 } = await admin.rpc('compter', { p_qui: `inscription:${[...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, '0')).join('')}`, p_max: 40 });
  if (e1) { console.error(e1.message); return dire(500, { code: 'serveur' }); }
  if (!permis) return dire(429, { code: 'rate_limited' });
  const { error } = await admin.auth.admin.createUser({ email: `${identifiant}@eleve.invalid`, password: motdepasse, email_confirm: true, user_metadata: { identifiant } });
  if (!error) return dire(200, { ok: true });
  if (error.code === 'email_exists') return dire(409, { code: 'pris' });
  if (error.code === 'weak_password') return dire(400, { code: 'motdepasse' });
  console.error(error.code, error.message); return dire(500, { code: 'serveur' });
});
