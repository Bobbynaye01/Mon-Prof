// Compte de l'élève : identifiant et mot de passe, ou Google / Apple quand ils sont activés dans Supabase.
import { createClient } from '@supabase/supabase-js';
import { URL_SUPABASE, CLE_PUBLIQUE } from './config.js';

const MAIL = (id) => (id.includes('@') ? id : `${id.trim().toLowerCase()}@eleve.invalid`);
export const MESSAGES = {
  identifiant: 'Choisis un identifiant de 3 à 24 caractères : lettres sans accent, chiffres, point ou tiret.', motdepasse: 'Choisis un mot de passe d’au moins 8 caractères.', pris: 'Cet identifiant est déjà pris. Essaie avec un chiffre à la fin.',
  refus: 'Identifiant ou mot de passe incorrect.', rate_limited: 'Trop d’essais. Réessaie dans une heure.', reseau: 'Pas de connexion à Internet. Réessaie quand tu es en ligne.', serveur: 'Le serveur ne répond pas. Réessaie dans un instant.',
};
export class Compte {
  constructor() { this.sb = null; this.user = null; this.avec = []; }
  // Retrouve la session, et le retour de Google ou Apple.
  async start() {
    if (window.claude || window.SANS_COMPTE) return null;
    this.sb = createClient(URL_SUPABASE, CLE_PUBLIQUE, { auth: { flowType: 'pkce', storageKey: 'zerda-session' } });
    const wait = (p, ms) => Promise.race([p, new Promise((r) => { setTimeout(r, ms, null); })]);
    wait(fetch(`${URL_SUPABASE}/auth/v1/settings`, { headers: { apikey: CLE_PUBLIQUE } }).then((r) => r.json()), 5000).then((s) => { this.avec = ['google', 'apple'].filter((x) => s?.external?.[x]); this.onAvec?.(); }).catch(() => {});
    const s = await wait(this.sb.auth.getSession(), 5000).catch(() => null); this.user = s?.data?.session?.user || null; return this.user;
  }
  get nom() { return this.user?.user_metadata?.identifiant || this.user?.user_metadata?.full_name || this.user?.email || ''; }
  get prenom() { return (this.user?.user_metadata?.given_name || this.user?.user_metadata?.full_name || '').split(' ')[0]; }
  async entrer(id, mdp) {
    const { data, error } = await this.sb.auth.signInWithPassword({ email: MAIL(id), password: mdp }).catch(() => ({ error: { status: 0 } }));
    if (error) throw new Error(MESSAGES[!navigator.onLine || error.status === 0 ? 'reseau' : error.status === 429 ? 'rate_limited' : error.status < 500 ? 'refus' : 'serveur']); this.user = data.user; return this.user;
  }
  async creer(identifiant, motdepasse) {
    let r; try { r = await fetch(`${URL_SUPABASE}/functions/v1/inscription`, { method: 'POST', headers: { apikey: CLE_PUBLIQUE, 'Content-Type': 'application/json' }, body: JSON.stringify({ identifiant, motdepasse }) }); } catch { throw new Error(MESSAGES.reseau); }
    if (!r.ok) throw new Error(MESSAGES[(await r.json().catch(() => ({}))).code] || MESSAGES.serveur); return this.entrer(identifiant, motdepasse);
  }
  async via(provider) { const { error } = await this.sb.auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + location.pathname } }); if (error) throw new Error(MESSAGES.serveur); }
  async sortir() { await this.sb?.auth.signOut({ scope: 'local' }).catch(() => {}); this.user = null; }
  async supprimer() { const { error } = await this.sb.rpc('supprimer_mon_compte'); if (error) throw new Error(MESSAGES.serveur); await this.sortir(); }
  async jeton() { const s = await this.sb?.auth.getSession().catch(() => null); return s?.data?.session?.access_token || ''; }
  // Même forme que la base d'un artifact Claude, pour store.js.
  doc() {
    const sb = this.sb; const id = this.user.id;
    return { get: async () => { const { data, error } = await sb.from('progres').select('etat').eq('user_id', id).maybeSingle(); if (error) throw error; return { exists: !!data, data: () => data?.etat }; }, set: async (etat) => { const { error } = await sb.from('progres').upsert({ user_id: id, etat, maj: new Date().toISOString() }); if (error) throw error; } };
  }
}
// L'IA à travers notre fonction serveur, avec la même forme que celle de Claude.
export async function iaServeur(compte) {
  if (window.claude || window.SANS_COMPTE) return null; const url = `${URL_SUPABASE}/functions/v1/ia`;
  try { const r = await fetch(url, { headers: { apikey: CLE_PUBLIQUE } }); if (!r.ok || !(await r.json()).pret) return null; } catch { return null; }
  const sample = async (entree, { signal, onText } = {}) => {
    const messages = typeof entree === 'string' ? [{ role: 'user', content: entree }] : entree; const jeton = await compte.jeton(); let r;
    for (let essai = 0; ; essai += 1) { // l'offre gratuite limite aussi par minute
      try { r = await fetch(url, { method: 'POST', signal, headers: { apikey: CLE_PUBLIQUE, 'Content-Type': 'application/json', ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}) }, body: JSON.stringify({ messages }) }); } catch (e) { throw { code: signal?.aborted ? 'cancelled' : 'reseau', e }; }
      if (r.status !== 502 || essai) break; await new Promise((ok) => { setTimeout(ok, 1500); });
    }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw { code: j.code || 'serveur' }; onText?.({ text: j.texte, delta: j.texte }); return { text: j.texte };
  };
  sample.json = async (p, o) => { const { text } = await sample(p, o); const t = text.replace(/```(?:json)?/g, ''); const a = t.search(/[[{]/); const b = Math.max(t.lastIndexOf(']'), t.lastIndexOf('}')); try { return JSON.parse(t.slice(a, b + 1)); } catch { throw { code: 'invalid_json' }; } };
  return sample;
}
