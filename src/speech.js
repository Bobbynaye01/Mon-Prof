import { EN } from './lang.js';

// Turns written maths and science into words, so the voice reads "x²" as "x au carré".
const SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': ' plus ', '⁻': ' moins ', 'ⁿ': 'n', 'ˣ': 'x', 'ᵃ': 'a', 'ᵇ': 'b', 'ᵏ': 'k', 'ᵗ': 't', 'ᵘ': 'u', 'ᵅ': 'alpha' };
const SUB = { '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4', '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9', 'ₘ': 'm', 'ᵢ': 'i' };
export function speakable(text) {
  if (EN) return speakableEn(text);
  let s = ` ${text} `.replace(/′/g, "'").replace(/’(?=\()/g, "'");
  s = s.replace(/av\. J\.-C\./g, 'avant Jésus-Christ').replace(/H₂O/g, 'H 2 O').replace(/CO₂/g, 'C O 2').replace(/CH₄/g, 'C H 4').replace(/O₂/g, 'O 2').replace(/H₃O⁺/g, 'H 3 O plus').replace(/\bH⁺/g, 'H plus').replace(/(Cu|Zn)²⁺/g, '$1 2 plus').replace(/β⁻/g, 'bêta moins').replace(/β⁺/g, 'bêta plus');
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣᵃᵇᵏᵗᵘ]+/g, (m) => (m === '²' ? ' au carré ' : m === '³' ? ' au cube ' : ` puissance ${[...m].map((c) => SUP[c]).join('')} `)).replace(/[₀₁₂₃₄₅₆₇₈₉ₘᵢ]/g, (c) => ` ${SUB[c]}`);
  s = s.replace(/(\d)\s?km\/h/g, '$1 kilomètres heure').replace(/m\/s au carré/g, 'mètres par seconde au carré').replace(/m\/s/g, 'mètres par seconde').replace(/g\/cm au cube/g, 'grammes par centimètre cube').replace(/g\/L/g, 'grammes par litre').replace(/mol\/L/g, 'moles par litre');
  s = s.replace(/√\(/g, ' racine de (').replace(/√/g, ' racine de ').replace(/∫/g, ' intégrale de ').replace(/Σ/g, ' somme des ').replace(/Δ/g, ' delta ').replace(/Φ/g, ' phi ').replace(/π/g, ' pi ').replace(/λ/g, ' lambda ').replace(/θ/g, ' thêta ').replace(/τ/g, ' tau ').replace(/ρ/g, ' rhô ').replace(/ν/g, ' nu ').replace(/σ/g, ' sigma ').replace(/Ω/g, ' ohms ').replace(/α/g, ' alpha ').replace(/γ/g, ' gamma ');
  s = s.replace(/≤/g, ' inférieur ou égal à ').replace(/≥/g, ' supérieur ou égal à ').replace(/≠/g, ' différent de ').replace(/≈/g, ' environ égal à ').replace(/∈/g, ' appartient à ').replace(/⊂/g, ' inclus dans ').replace(/∪/g, ' union ').replace(/∩/g, ' inter ').replace(/∞/g, ' l’infini ').replace(/[→⇒]/g, ' donne ').replace(/½/g, ' un demi de ').replace(/ℕ/g, 'N').replace(/ℤ/g, 'Z').replace(/𝔻/gu, 'D').replace(/ℚ/g, 'Q').replace(/ℝ/g, 'R');
  s = s.replace(/([A-Za-z)])''/g, '$1 seconde').replace(/\b([a-z0-9])!/gi, '$1 factorielle').replace(/\)!/g, ') factorielle').replace(/±/g, ' plus ou moins ').replace(/°C/g, ' degrés Celsius').replace(/°/g, ' degrés').replace(/€/g, ' euros').replace(/∘/g, ' rond ').replace(/\^/g, ' puissance ');
  s = s.replace(/([A-Za-z0-9)])'(?=[\s(,.;=)])/g, '$1 prime').replace(/ = /g, ' égale ').replace(/ < /g, ' inférieur à ').replace(/ > /g, ' supérieur à ').replace(/ [×·] /g, ' fois ').replace(/ ÷ /g, ' divisé par ').replace(/ \+ /g, ' plus ').replace(/ [−–] /g, ' moins ').replace(/[−](?=[\dA-Za-z(])/g, ' moins ').replace(/([\d)A-Za-zé])\s*\/\s*(?=[\dA-Za-z(])/g, '$1 sur ').replace(/−/g, ' moins ').replace(/%/g, ' pour cent').replace(/[‖∣]/g, ' ').replace(/[«»]/g, '');
  return s.replace(/\s+([.,])/g, '$1').replace(/\s+/g, ' ').trim();
}

// The same for English.
function speakableEn(text) {
  let s = ` ${text} `.replace(/′/g, "'").replace(/’(?=\()/g, "'").replace(/[“”]/g, '');
  s = s.replace(/H₂O/g, 'H 2 O').replace(/CO₂/g, 'C O 2').replace(/CH₄/g, 'C H 4').replace(/O₂/g, 'O 2').replace(/H₃O⁺/g, 'H 3 O plus').replace(/\bH⁺/g, 'H plus').replace(/(Cu|Zn)²⁺/g, '$1 2 plus').replace(/β⁻/g, 'beta minus').replace(/β⁺/g, 'beta plus').replace(/cₘ/g, 'c m').replace(/ · /g, ' dot ').replace(/∫ (?=from)/g, 'the integral ').replace(/t½/g, 't one half').replace(/([A-Za-z])⁻(?![¹²³⁰⁴-⁹ᵏⁿ])/g, '$1 minus ').replace(/1990s/g, 'nineteen nineties');
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿˣᵃᵇᵏᵗᵘ]+/g, (m) => (m === '²' ? ' squared ' : m === '³' ? ' cubed ' : ` to the power of ${[...m].map((c) => SUP[c]).join('').replace(/moins/g, 'minus')} `)).replace(/[₀₁₂₃₄₅₆₇₈₉ₘᵢ]/g, (c) => ` ${SUB[c]}`);
  s = s.replace(/m\/s squared/g, 'metres per second squared').replace(/m\/s/g, 'metres per second').replace(/g\/cm cubed/g, 'grams per cubic centimetre').replace(/g\/L/g, 'grams per litre').replace(/mol\/L/g, 'moles per litre').replace(/cm cubed/g, 'cubic centimetres');
  s = s.replace(/√\(/g, ' the square root of (').replace(/√/g, ' the square root of ').replace(/∫/g, ' the integral of ').replace(/Σ/g, ' the sum of ').replace(/Δ/g, ' delta ').replace(/Φ/g, ' phi ').replace(/π/g, ' pi ').replace(/λ/g, ' lambda ').replace(/θ/g, ' theta ').replace(/τ/g, ' tau ').replace(/ρ/g, ' rho ').replace(/ν/g, ' nu ').replace(/σ/g, ' sigma ').replace(/Ω/g, ' ohms ').replace(/α/g, ' alpha ').replace(/γ/g, ' gamma ');
  s = s.replace(/≤/g, ' less than or equal to ').replace(/≥/g, ' greater than or equal to ').replace(/≠/g, ' not equal to ').replace(/≈/g, ' approximately equal to ').replace(/∈/g, ' belongs to ').replace(/⊂/g, ' included in ').replace(/∪/g, ' union ').replace(/∩/g, ' intersection ').replace(/∞/g, ' infinity ').replace(/[→⇒]/g, ' gives ').replace(/½/g, ' one half of ').replace(/ℕ/g, 'N').replace(/ℤ/g, 'Z').replace(/𝔻/gu, 'D').replace(/ℚ/g, 'Q').replace(/ℝ/g, 'R');
  s = s.replace(/([A-Za-z)])''/g, '$1 double prime').replace(/\b([a-z0-9])!/gi, '$1 factorial').replace(/\)!/g, ') factorial').replace(/±/g, ' plus or minus ').replace(/°C/g, ' degrees Celsius').replace(/°/g, ' degrees').replace(/€/g, ' euros').replace(/∘/g, ' composed with ').replace(/\^/g, ' to the power of ');
  s = s.replace(/([A-Za-z0-9)])'(?=[\s(,.;=)])/g, '$1 prime').replace(/ = /g, ' equals ').replace(/ < /g, ' less than ').replace(/ > /g, ' greater than ').replace(/ [×·] /g, ' times ').replace(/ ÷ /g, ' divided by ').replace(/ \+ /g, ' plus ').replace(/ [−–] /g, ' minus ').replace(/[−](?=[\dA-Za-z(])/g, ' minus ').replace(/([\d)A-Za-z])\s*\/\s*(?=[\dA-Za-z(])/g, '$1 over ').replace(/−/g, ' minus ').replace(/ ?%/g, ' percent').replace(/[‖∣]/g, ' ').replace(/[«»]/g, '');
  return s.replace(/\s+([.,])/g, '$1').replace(/\s+/g, ' ').trim();
}

// Sentences of a course summary, for the board.
export const sentences = (t) => t.replace(/av\. J/g, 'av.\u0000J').split(/(?<=[.!?])\s+(?=[A-ZÀ-ÜŒ«\d∫√])/).map((x) => x.replace('\u0000', ' ').trim()).filter(Boolean);
// What is said in one breath: each one has its own recording, so "Exact !" is recorded once.
export const breaths = (t) => t.replace(/av\. J/g, 'av.\u0000J').replace(/(^|[^\p{L}])([a-z0-9])! /giu, '$1$2!\u0000').split(/(?<=[.!?])\s+(?![=+×·<>−)])/).map((x) => x.replaceAll('\u0000', ' ').trim()).filter(Boolean);
// File name of a recorded sentence. Typography does not change what is heard.
export function soundKey(text) {
  const s = text.normalize('NFC').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim(); let a = 0xdeadbeef; let b = 0x41c6ce57;
  for (const c of s) { const n = c.codePointAt(0); a = Math.imul(a ^ n, 2654435761); b = Math.imul(b ^ n, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909); b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
// "Bravo Awa !" was never recorded, "Bravo !" was.
export const withoutName = (t, name) => (name ? t.split(`, ${name}`).join('').split(` ${name}`).join('') : t);
