// Hand-written lessons. They are played as they are, and one part of them shows
// the AI what a well-built explanation looks like.
// One question, one running example, parts that follow from each other.
const T = (t) => ({ k: 'title', t }); const F = (t) => ({ k: 'formula', t }); const X = (t) => ({ k: 'text', t }); const A = (t) => ({ k: 'accent', t }); const L = (...items) => ({ k: 'list', items });
const q = (say, question, o, a, why, n, extra = {}) => ({ say, act: 'think', quiz: { q: question, o, a, why, n }, ...extra });

export const MODELS = {
  'Maths/Première/Second degré': {
    question: 'Je lance un ballon depuis un balcon. Où va-t-il toucher le sol ?', env: 'campus', props: ['ball'],
    hook: 'Je suis sur un balcon, à trois mètres de haut, et je lance un ballon. Une seule question aujourd’hui : à quelle distance du mur va-t-il toucher le sol ?',
    parts: [
      { t: 'Du ballon à l’équation', steps: [
        { say: 'Regarde sa trajectoire. Il monte un peu, puis il redescend. Cette courbe s’appelle une parabole.', act: 'point', prop: 'ball', board: [{ k: 'plot', f: '-x^2+2x+3', min: 0, max: 3, label: 'hauteur du ballon' }] },
        { say: 'Cette courbe a une formule. Quand le ballon est à x mètres du mur, sa hauteur vaut moins x au carré, plus 2 x, plus 3.', act: 'explain', clear: true, board: [T('Du ballon à l’équation'), F('hauteur = −x² + 2x + 3')] },
        { say: 'Vérifions au départ. Contre le mur, x vaut zéro. Il reste 3 : c’est bien la hauteur du balcon.', act: 'point', board: [X('x = 0 : hauteur = 3')] },
        q('À toi. Quand le ballon est à 2 mètres du mur, quelle est sa hauteur ?', 'Hauteur = −x² + 2x + 3. Que vaut-elle pour x = 2 ?', ['3 mètres', '11 mètres', '7 mètres'], 0, 'On remplace x par 2 : −4 + 4 + 3 = 3. Attention, −x² veut dire −(2²), donc −4.', 'remplacer x'),
        { say: 'Maintenant, traduisons notre question. Toucher le sol, c’est avoir une hauteur égale à zéro. Donc on cherche x pour que la formule donne zéro.', act: 'explain', board: [X('Au sol, la hauteur vaut 0 :'), F('−x² + 2x + 3 = 0')] },
      ] },
      { t: 'Reconnaître a, b et c', steps: [
        { say: 'Pour résoudre cette équation, regardons d’abord de quoi elle est faite. Il y a un x au carré, un x, et un nombre seul.', act: 'point', board: [F('−x² + 2x + 3 = 0')] },
        { say: 'Toutes les équations de cette famille s’écrivent pareil : a x carré, plus b x, plus c, égale zéro. On les appelle équations du second degré.', act: 'explain', board: [F('ax² + bx + c = 0')] },
        { say: 'Dans la nôtre, a vaut moins 1, b vaut 2 et c vaut 3. Le signe fait partie du nombre : moins x au carré, c’est moins 1 fois x au carré.', act: 'point', board: [A('a = −1 ; b = 2 ; c = 3')] },
        { say: 'Et a nous apprend déjà quelque chose. S’il est négatif, la courbe monte puis descend, comme notre ballon. S’il est positif, c’est l’inverse : elle forme un creux.', act: 'show' },
        q('Entraîne-toi à lire a, b et c, on va en avoir besoin tout de suite.', 'Dans 2x² − 5x + 1 = 0, que vaut b ?', ['−5', '5', '2'], 0, 'b est le nombre devant x, avec son signe : −5.', 'lire a, b et c'),
      ] },
      { t: 'Le discriminant', steps: [
        { say: 'Revenons au ballon. On pourrait essayer des distances au hasard. À 1 mètre, il est à 4 mètres de haut. À 2 mètres, il est à 3. Ça peut être long. Il nous faut une méthode sûre.', act: 'think', board: [X('À 1 m du mur : 4 m de haut'), X('À 2 m du mur : 3 m de haut')] },
        { say: 'Cette méthode commence par calculer un seul nombre, avec a, b et c. Il s’appelle le discriminant, et on le note delta.', act: 'explain', board: [F('Δ = b² − 4ac')] },
        { say: 'Calculons le nôtre, morceau par morceau. D’abord b au carré : 2 au carré, ça fait 4.', act: 'point', board: [X('b² = 2² = 4')] },
        { say: 'Ensuite 4 fois a fois c : 4 fois moins 1 fois 3, ça fait moins 12.', act: 'point', board: [X('4ac = 4 × (−1) × 3 = −12')] },
        { say: 'On soustrait. 4 moins moins 12, c’est 4 plus 12. Delta vaut 16.', act: 'cheer', board: [F('Δ = 4 − (−12) = 16')] },
        { say: 'Mais à quoi sert ce 16 ? Delta dit combien l’équation a de solutions. S’il est positif, il y en a deux. S’il est nul, une seule. S’il est négatif, aucune.', act: 'explain', clear: true, board: [T('Le discriminant'), L('Δ > 0 : deux solutions', 'Δ = 0 : une solution', 'Δ < 0 : aucune solution'), A('Ici Δ = 16, donc deux solutions')] },
        q('Vérifions que c’est clair, avec une autre équation.', 'Pour x² + 2x + 5 = 0, on trouve Δ = 4 − 20 = −16. Combien de solutions ?', ['Aucune', 'Une', 'Deux'], 0, 'Δ est négatif, donc l’équation n’a aucune solution réelle.', 'rôle du discriminant'),
      ] },
      { t: 'Trouver où il tombe', steps: [
        { say: 'On sait maintenant que notre équation a deux solutions. Il reste à les calculer, et delta nous sert encore une fois.', act: 'explain', board: [F('x = (−b ± √Δ) / 2a')] },
        { say: 'Préparons les morceaux. Moins b, c’est moins 2. La racine de 16, c’est 4. Et 2 fois a, c’est moins 2.', act: 'point', board: [X('−b = −2 ; √16 = 4 ; 2a = −2')] },
        { say: 'Première solution, avec le plus : moins 2 plus 4, ça fait 2. Divisé par moins 2, on trouve moins 1.', act: 'point', board: [X('(−2 + 4) / (−2) = −1')] },
        { say: 'Deuxième solution, avec le moins : moins 2 moins 4, ça fait moins 6. Divisé par moins 2, on trouve 3.', act: 'point', board: [X('(−2 − 4) / (−2) = 3')] },
        { say: 'Deux solutions, mais un seul ballon ! Moins 1, ce serait derrière le mur, c’est impossible. Donc le ballon touche le sol à 3 mètres du mur.', act: 'jump', board: [A('Le ballon tombe à 3 mètres')] },
        { say: 'Et on peut le vérifier. On remplace x par 3 : moins 9, plus 6, plus 3, ça fait bien zéro.', act: 'explain', board: [F('−9 + 6 + 3 = 0')] },
        q('À ton tour de tout faire, du début à la fin. Prends une feuille, et suis les mêmes étapes.', 'Quelles sont les solutions de x² − 5x + 6 = 0 ?', ['2 et 3', '−2 et −3', '1 et 6'], 0, 'a = 1, b = −5, c = 6. Δ = 25 − 24 = 1. Donc x = (5 − 1)/2 = 2 et x = (5 + 1)/2 = 3.', 'résoudre avec Δ'),
      ] },
      { t: 'Ce qu’il faut retenir', steps: [
        { say: 'Refaisons le chemin. On est partis d’un ballon, on a écrit une équation, et trois gestes ont suffi pour la résoudre.', act: 'explain', board: [L('1. Lire a, b et c avec leur signe', '2. Calculer Δ = b² − 4ac', '3. Si Δ ≥ 0 : x = (−b ± √Δ) / 2a')] },
        { say: 'L’erreur la plus fréquente, c’est d’oublier le signe de b. Si b vaut moins 5, alors moins b vaut plus 5. Écris toujours a, b et c avant de commencer.', act: 'shock', board: [A('Si b = −5, alors −b = 5')] },
        { say: 'La prochaine fois que tu verras un ballon en l’air, tu sauras calculer où il tombe. Bravo !', act: 'cheer' },
      ] },
    ] },

  'Maths/Première/Fonction exponentielle': {
    question: 'Existe-t-il une courbe dont la pente est toujours égale à sa hauteur ?', env: 'campus', props: ['plane', 'bars'],
    hook: 'Dans l’avion, tu as senti une chose : plus on était haut, plus ça grimpait vite. Aujourd’hui, on va comprendre exactement pourquoi.',
    parts: [
      { t: 'La pente suit la hauteur', steps: [
        { say: 'Voici notre trajectoire, 2 puissance x. À chaque pas, la hauteur double. Regarde la courbe : presque plate au début, très raide à la fin.', act: 'fly', prop: 'plane', board: [{ k: 'plot', f: '2^x', min: 0, max: 4, label: 'y = 2ˣ' }] },
        { say: 'Mesurons la pente, c’est-à-dire la vitesse à laquelle ça grimpe. Quand la hauteur vaut 1, la pente vaut environ 0,69. Quand la hauteur vaut 2, elle vaut environ 1,39.', act: 'point', clear: true, board: [T('La pente suit la hauteur'), X('hauteur 1 : pente 0,69'), X('hauteur 2 : pente 1,39')] },
        { say: 'La hauteur a doublé, et la pente aussi ! Plus haut encore, à 4, la pente double de nouveau. La pente est toujours égale à 0,69 fois la hauteur.', act: 'explain', board: [X('hauteur 4 : pente 2,77'), F('pente ≈ 0,69 × hauteur')] },
        q('Servons-nous de cette règle.', 'Avec 2ˣ, la pente vaut environ 0,69 fois la hauteur. À la hauteur 10, elle vaut environ…', ['6,9', '0,69', '10'], 0, '0,69 × 10 = 6,9.', 'pente proportionnelle à la hauteur'),
      ] },
      { t: 'Le nombre e', steps: [
        { say: 'Ce 0,69 n’est pas très pratique. Que se passe-t-il si, au lieu de doubler, on triple à chaque pas ? La pente vaut alors environ 1,10 fois la hauteur.', act: 'think', prop: 'bars', board: [{ k: 'bars', items: [['2ˣ', 0.69], ['3ˣ', 1.1]] }] },
        { say: 'Avec 2, on est en dessous de 1. Avec 3, on est au-dessus. Donc entre 2 et 3, il existe un nombre pour lequel on tombe exactement sur 1.', act: 'explain', board: [X('Entre 2 et 3, il y a donc un nombre parfait')] },
        { say: 'Ce nombre s’appelle e. Il vaut environ 2,718. Avec lui, la pente est exactement égale à la hauteur.', act: 'cheer', clear: true, board: [T('Le nombre e'), F('e ≈ 2,718'), A('pente de eˣ = hauteur de eˣ')] },
        q('Vérifions l’idée.', 'Sur la courbe de eˣ, à un endroit où la hauteur vaut 7, la pente vaut…', ['7', '2,718', '7e'], 0, 'Avec e, la pente est égale à la hauteur : 7.', 'propriété de e'),
      ] },
      { t: 'La définition', steps: [
        { say: 'On peut maintenant écrire cette découverte en langage mathématique. La pente d’une fonction, c’est sa dérivée. La hauteur, c’est la fonction elle-même.', act: 'explain', board: [X('pente = f′(x) ; hauteur = f(x)')] },
        { say: 'Donc notre fonction est égale à sa propre dérivée. Et au départ, pour x égal zéro, sa hauteur est 1. Il n’existe qu’une seule fonction comme ça : la fonction exponentielle.', act: 'point', board: [F('f′ = f   et   f(0) = 1'), A('C’est la fonction exponentielle, eˣ')] },
        { say: 'Une hauteur qui part de 1 et se multiplie ne devient jamais négative. Donc e puissance x est toujours positif. Sa pente aussi : la fonction est toujours croissante.', act: 'show', board: [L('eˣ > 0 pour tout x', 'eˣ est strictement croissante')] },
        q('Une question qui revient souvent au contrôle.', 'Combien de solutions a l’équation eˣ = −3 ?', ['Aucune', 'Une', 'Deux'], 0, 'eˣ est toujours strictement positif : il ne peut pas valoir −3.', 'signe de eˣ'),
      ] },
      { t: 'Calculer avec eˣ', steps: [
        { say: 'Revenons aux pas. Si on avance de 2 pas, puis de 3 pas, on a avancé de 5 pas. À chaque pas, on multiplie par e.', act: 'explain', board: [X('2 pas puis 3 pas = 5 pas')] },
        { say: 'Donc e puissance 2 fois e puissance 3 donne e puissance 5. Quand on multiplie, les exposants s’ajoutent.', act: 'point', board: [F('eᵃ × eᵇ = eᵃ⁺ᵇ')] },
        { say: 'Et si on avance trois fois plus vite, avec e puissance 3x ? Tout grimpe trois fois plus vite, donc la dérivée est multipliée par 3.', act: 'run', board: [F('(e³ˣ)′ = 3 e³ˣ')] },
        q('À toi, avec un autre nombre.', 'Quelle est la dérivée de e⁵ˣ ?', ['5 e⁵ˣ', 'e⁵ˣ', '5x e⁵ˣ'], 0, 'On garde e⁵ˣ et on multiplie par 5, le nombre devant x.', 'dérivée de e puissance ax'),
        q('Et un calcul complet, en deux temps : simplifie d’abord, puis conclus.', 'e² × e³ ÷ e⁴ est égal à…', ['e', 'e⁹', '1'], 0, 'e² × e³ = e⁵, puis e⁵ ÷ e⁴ = e¹ = e.', 'règles de calcul'),
      ] },
      { t: 'Ce qu’il faut retenir', steps: [
        { say: 'Reprenons le voyage. Plus on est haut, plus on grimpe vite. Avec e, les deux sont égaux. Et tout le reste en découle.', act: 'explain', board: [L('eˣ est sa propre dérivée, et e⁰ = 1', 'eˣ est toujours positif et croissant', 'eᵃ × eᵇ = eᵃ⁺ᵇ')] },
        { say: 'Le piège classique, c’est de confondre multiplier et ajouter. e puissance a plus e puissance b, ça ne se simplifie pas. Seul le produit se simplifie.', act: 'shock', board: [A('eᵃ + eᵇ ne se simplifie pas')] },
        { say: 'Tu sais maintenant pourquoi l’avion s’est envolé. Bravo !', act: 'cheer' },
      ] },
    ] },

  "Histoire-Géo/Première/1914 : l'embrasement": {
    question: 'Comment un seul attentat a-t-il pu déclencher une guerre mondiale ?', env: 'past', props: ['dominoes', 'cannon'],
    hook: 'Le 28 juin 1914, un homme est assassiné à Sarajevo. Moins de six semaines plus tard, les grandes puissances d’Europe sont en guerre. Comment un seul attentat a-t-il pu provoquer ça ?',
    parts: [
      { t: 'Une Europe coupée en deux', steps: [
        { say: 'Pour comprendre, il faut regarder l’Europe avant l’attentat. Les grandes puissances se méfient les unes des autres, alors elles se cherchent des alliés.', act: 'explain', board: [X('Avant 1914 : chacun cherche des alliés')] },
        { say: 'D’un côté, l’Allemagne, l’Autriche-Hongrie et l’Italie. C’est la Triple Alliance. De l’autre, la France, la Russie et le Royaume-Uni. C’est la Triple Entente.', act: 'point', board: [L('Triple Alliance : Allemagne, Autriche-Hongrie, Italie', 'Triple Entente : France, Russie, Royaume-Uni')] },
        { say: 'Imagine ces pays comme des dominos, placés tout près les uns des autres. Tant que personne ne bouge, tout tient debout. Mais si un seul tombe, il entraîne ses voisins.', act: 'show', prop: 'dominoes', board: [A('Un conflit local peut entraîner tout le monde')] },
        q('Vérifions les deux camps, on va en avoir besoin.', 'À quel camp appartient la Russie en 1914 ?', ['La Triple Entente, avec la France', 'La Triple Alliance, avec l’Allemagne', 'Aucun des deux'], 0, 'La Russie est alliée à la France et proche du Royaume-Uni : c’est la Triple Entente.', 'les alliances'),
      ] },
      { t: 'L’étincelle de Sarajevo', steps: [
        { say: 'Le point le plus fragile, ce sont les Balkans. La Serbie rêve de réunir les Slaves du Sud. Or beaucoup d’entre eux vivent en Autriche-Hongrie, qui se sent menacée.', act: 'explain', board: [X('Balkans : tension entre la Serbie et l’Autriche-Hongrie')] },
        { say: 'Le 28 juin 1914, l’archiduc François-Ferdinand, héritier d’Autriche-Hongrie, visite Sarajevo. Un jeune nationaliste serbe de Bosnie, Gavrilo Princip, le tue.', act: 'shock', board: [{ k: 'timeline', items: [['28 juin', 'attentat de Sarajevo']] }] },
        { say: 'L’Autriche-Hongrie accuse la Serbie. Soutenue par l’Allemagne, elle lui déclare la guerre un mois plus tard, le 28 juillet. Le premier domino vient de tomber.', act: 'point', clear: true, board: [T('L’étincelle de Sarajevo'), { k: 'timeline', items: [['28 juin', 'attentat'], ['28 juillet', 'guerre à la Serbie']] }] },
        q('Avant de suivre la chute des dominos, une vérification.', 'Qui déclare la guerre à la Serbie le 28 juillet 1914 ?', ['L’Autriche-Hongrie', 'La Russie', 'La France'], 0, 'L’Autriche-Hongrie tient la Serbie pour responsable de l’attentat.', 'de l’attentat à la guerre'),
      ] },
      { t: 'La chute des dominos', steps: [
        { say: 'Que fait la Russie ? Elle soutient la Serbie. Le 30 juillet, elle mobilise son armée.', act: 'explain', prop: 'dominoes', board: [X('30 juillet : la Russie mobilise')] },
        { say: 'L’Allemagne, alliée de l’Autriche-Hongrie, réagit. Elle déclare la guerre à la Russie le 1er août, puis à la France, l’alliée de la Russie, le 3 août.', act: 'point', board: [X('1er août : Allemagne contre Russie'), X('3 août : Allemagne contre France')] },
        { say: 'Pour attaquer la France, l’armée allemande traverse la Belgique, un pays neutre. Alors, le 4 août, le Royaume-Uni entre en guerre à son tour.', act: 'run', board: [X('4 août : le Royaume-Uni entre en guerre')] },
        { say: 'Tu vois l’engrenage : chaque décision entraîne la suivante. Un seul domino manque, l’Italie. Elle reste neutre en 1914, et rejoindra l’Entente en 1915.', act: 'explain', board: [A('Italie : neutre en 1914')] },
        q('Reconstitue l’enchaînement.', 'Pourquoi le Royaume-Uni entre-t-il en guerre le 4 août ?', ['L’Allemagne a envahi la Belgique neutre', 'Il a été attaqué par la Russie', 'L’archiduc était britannique'], 0, 'L’invasion de la Belgique neutre décide le Royaume-Uni, déjà proche de la France et de la Russie.', 'l’engrenage d’août'),
      ] },
      { t: 'Une guerre qui s’enlise', steps: [
        { say: 'Tous pensent que la guerre sera courte. Au début, les armées avancent vite. En septembre, les Français et les Britanniques arrêtent les Allemands sur la Marne.', act: 'explain', prop: 'cannon', board: [X('Septembre 1914 : bataille de la Marne')] },
        { say: 'Comme personne n’arrive à percer, les soldats s’enterrent. À la fin de 1914, des tranchées vont de la mer du Nord à la Suisse. La guerre de mouvement devient une guerre de position.', act: 'point', board: [{ k: 'flow', items: ['Guerre de mouvement', 'Tranchées', 'Guerre de position'] }] },
        { say: 'En 1916, à Verdun puis sur la Somme, des centaines de milliers d’hommes meurent ou sont blessés pour quelques kilomètres.', act: 'sad', board: [X('1916 : Verdun et la Somme')] },
        { say: 'Et la guerre dépasse l’Europe. Les colonies envoient des soldats et des travailleurs, l’Empire ottoman entre dans le conflit dès 1914, les États-Unis en 1917. Elle est devenue mondiale.', act: 'explain', board: [A('La guerre devient mondiale')] },
        q('Vérifions le changement le plus important de cette partie.', 'Que veut dire « guerre de position » ?', ['Les armées restent face à face dans les tranchées', 'Les armées avancent très vite', 'Les pays négocient la paix'], 0, 'Après la Marne, le front se fige et les soldats vivent dans les tranchées.', 'guerre de position'),
      ] },
      { t: 'Répondre à la question', steps: [
        { say: 'Reprenons notre question : comment un seul attentat a-t-il pu suffire ? Parce que les dominos étaient déjà en place.', act: 'explain', board: [L('Cause profonde : rivalités et alliances', 'Déclencheur : l’attentat du 28 juin 1914', 'Engrenage : les alliances, en une semaine')] },
        { say: 'C’est aussi ta méthode pour un devoir : sépare toujours les causes profondes du déclencheur. L’attentat est l’étincelle, pas la seule cause.', act: 'point', board: [A('Ne dis pas : « la guerre vient de l’attentat »')] },
        q('Dernière question, comme dans un devoir.', 'Quelle phrase explique le mieux l’entrée en guerre ?', ['L’attentat déclenche une crise que les alliances étendent à l’Europe', 'L’attentat suffit à lui seul à expliquer la guerre', 'La France voulait punir la Serbie'], 0, 'On distingue le déclencheur, l’attentat, et la cause profonde, les tensions et les alliances.', 'causes et déclencheur'),
        { say: 'Tu peux maintenant raconter toute l’histoire, du premier domino au dernier. Bravo !', act: 'cheer' },
      ] },
    ] },
};
