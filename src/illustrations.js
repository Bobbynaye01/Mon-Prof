// Une illustration par matière, pour la carte « Continuer ». Dessins faits ici, chaînes fixes.
const T = 'fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"';
const J = 'fill="none" stroke="#ffc62e" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"';
const D = {
  Maths: `<g opacity=".18" stroke="#fff" stroke-width="1">${[40, 70, 100, 130, 160, 190].map((x) => `<path d="M${x} 0V120"/>`).join('')}${[20, 50, 80, 110].map((y) => `<path d="M20 ${y}H200"/>`).join('')}</g>
    <path ${T} opacity=".8" d="M40 92H196M118 112V10"/><path ${J} d="M70 22Q118 158 166 22"/><circle cx="118" cy="90" r="5" fill="#ffc62e"/>
    <text x="150" y="58" fill="#fff" font-size="22" font-family="Grandstander,sans-serif" font-weight="700" font-style="italic">x²</text><text x="52" y="62" fill="#fff" opacity=".7" font-size="26" font-family="Grandstander,sans-serif" font-weight="700">π</text>`,
  'Physique-Chimie': `<path ${T} d="M112 18h28M118 18v30l-26 52a8 8 0 0 0 7 12h54a8 8 0 0 0 7-12l-26-52V18"/><path d="M104 80h44l14 26a5 5 0 0 1-4 7H94a5 5 0 0 1-4-7z" fill="#ffc62e" opacity=".85"/>
    <circle cx="116" cy="96" r="4" fill="#fff"/><circle cx="132" cy="88" r="3" fill="#fff"/><circle cx="126" cy="66" r="3" fill="#fff" opacity=".8"/>
    <g ${T} opacity=".75"><ellipse cx="178" cy="40" rx="20" ry="8"/><ellipse cx="178" cy="40" rx="20" ry="8" transform="rotate(60 178 40)"/><ellipse cx="178" cy="40" rx="20" ry="8" transform="rotate(-60 178 40)"/></g><circle cx="178" cy="40" r="4" fill="#ffc62e"/>`,
  SVT: `<path d="M86 104C80 60 112 22 168 16c4 52-26 88-82 88z" fill="#ffffff22" ${T}/><path ${T} d="M86 104C108 80 128 58 160 26M112 74l-4-20M128 58l16 2"/>
    <g opacity=".85"><path ${J} d="M176 30c18 14-18 30 0 44s-18 30 0 44"/><path fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" d="M196 30c-18 14 18 30 0 44s18 30 0 44"/><path stroke="#fff" stroke-width="2" opacity=".7" d="M180 40h12M180 62h12M180 86h12M180 108h12"/></g>`,
  Informatique: `<rect x="82" y="16" width="104" height="70" rx="8" ${T}/><path ${T} d="M70 100h128l-8-14H78z"/><path ${J} d="M114 38l-12 13 12 13M154 38l12 13-12 13M140 34l-12 34"/>
    <g stroke="#fff" stroke-width="2" opacity=".5"><path d="M40 30h26M46 44h20M40 58h24M48 72h18"/></g>`,
  'Histoire-Géo': `<path ${T} d="M76 44h84L118 18zM80 104h76M76 112h84M84 52v44M100 52v44M118 52v44M136 52v44M152 52v44M80 48h76"/>
    <circle cx="182" cy="66" r="20" ${T}/><path ${T} opacity=".8" d="M162 66h40M182 46c-10 12-10 28 0 40M182 46c10 12 10 28 0 40"/><path ${J} d="M172 26l10 12 14-24"/>`,
};
const NS = 'http://www.w3.org/2000/svg';
export function illustration(matiere) {
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 210 120'); s.setAttribute('preserveAspectRatio', 'xMaxYMid meet'); s.setAttribute('class', 'illu'); s.setAttribute('aria-hidden', 'true');
  s.innerHTML = D[matiere] || D.Maths; return s;
}
