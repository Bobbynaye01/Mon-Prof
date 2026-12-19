// English version of the hand-written lessons (see models.js). Same keys, same steps, same gestures.
const T = (t) => ({ k: 'title', t }); const F = (t) => ({ k: 'formula', t }); const X = (t) => ({ k: 'text', t }); const A = (t) => ({ k: 'accent', t }); const L = (...items) => ({ k: 'list', items });
const q = (say, question, o, a, why, n, extra = {}) => ({ say, act: 'think', quiz: { q: question, o, a, why, n }, ...extra });

export const MODELS_EN = {
  'Maths/Première/Second degré': {
    question: 'I throw a ball from a balcony. Where will it hit the ground?', env: 'campus', props: ['ball'],
    hook: 'I am on a balcony, three metres up, and I throw a ball. Just one question today: how far from the wall will it hit the ground?',
    parts: [
      { t: 'From the ball to the equation', steps: [
        { say: 'Watch its path. It rises a little, then it comes back down. This curve is called a parabola.', act: 'point', prop: 'ball', board: [{ k: 'plot', f: '-x^2+2x+3', min: 0, max: 3, label: 'height of the ball' }] },
        { say: 'This curve has a formula. When the ball is x metres from the wall, its height is minus x squared, plus 2 x, plus 3.', act: 'explain', clear: true, board: [T('From the ball to the equation'), F('height = −x² + 2x + 3')] },
        { say: 'Let us check the start. Against the wall, x is zero. Only 3 is left, and that is indeed the height of the balcony.', act: 'point', board: [X('x = 0: height = 3')] },
        q('Your turn. When the ball is 2 metres from the wall, how high is it?', 'Height = −x² + 2x + 3. What is it when x = 2?', ['3 metres', '11 metres', '7 metres'], 0, 'Replace x with 2: −4 + 4 + 3 = 3. Careful, −x² means −(2²), so −4.', 'replacing x'),
        { say: 'Now let us translate our question. Hitting the ground means having a height of zero. So we are looking for the x that makes the formula equal zero.', act: 'explain', board: [X('On the ground, the height is 0:'), F('−x² + 2x + 3 = 0')] },
      ] },
      { t: 'Finding a, b and c', steps: [
        { say: 'To solve this equation, let us first look at what it is made of. There is an x squared, an x, and a number on its own.', act: 'point', board: [F('−x² + 2x + 3 = 0')] },
        { say: 'Every equation in this family is written the same way: a x squared, plus b x, plus c, equals zero. We call them quadratic equations.', act: 'explain', board: [F('ax² + bx + c = 0')] },
        { say: 'In ours, a is minus 1, b is 2 and c is 3. The sign is part of the number: minus x squared is minus 1 times x squared.', act: 'point', board: [A('a = −1 ; b = 2 ; c = 3')] },
        { say: 'And a already tells us something. If it is negative, the curve goes up and then down, like our ball. If it is positive, it is the opposite: it makes a valley.', act: 'show' },
        q('Practise reading a, b and c, because we will need them right away.', 'In 2x² − 5x + 1 = 0, what is b?', ['−5', '5', '2'], 0, 'b is the number in front of x, with its sign: −5.', 'reading a, b and c'),
      ] },
      { t: 'The discriminant', steps: [
        { say: 'Back to the ball. We could try distances at random. At 1 metre, it is 4 metres high. At 2 metres, it is 3 metres high. That could take a while. We need a reliable method.', act: 'think', board: [X('1 m from the wall: 4 m high'), X('2 m from the wall: 3 m high')] },
        { say: 'This method starts with a single number, made from a, b and c. It is called the discriminant, and we write it delta.', act: 'explain', board: [F('Δ = b² − 4ac')] },
        { say: 'Let us calculate ours, piece by piece. First, b squared: 2 squared is 4.', act: 'point', board: [X('b² = 2² = 4')] },
        { say: 'Next, 4 times a times c: 4 times minus 1 times 3 is minus 12.', act: 'point', board: [X('4ac = 4 × (−1) × 3 = −12')] },
        { say: 'Now we subtract. 4 minus minus 12 is 4 plus 12. Delta is 16.', act: 'cheer', board: [F('Δ = 4 − (−12) = 16')] },
        { say: 'But what is this 16 for? Delta tells us how many solutions the equation has. If it is positive, there are two. If it is zero, just one. If it is negative, none.', act: 'explain', clear: true, board: [T('The discriminant'), L('Δ > 0: two solutions', 'Δ = 0: one solution', 'Δ < 0: no solution'), A('Here Δ = 16, so two solutions')] },
        q('Let us make sure that is clear, with another equation.', 'For x² + 2x + 5 = 0, we find Δ = 4 − 20 = −16. How many solutions are there?', ['None', 'One', 'Two'], 0, 'Δ is negative, so the equation has no real solution.', 'role of the discriminant'),
      ] },
      { t: 'Finding where it lands', steps: [
        { say: 'We now know that our equation has two solutions. All that is left is to calculate them, and delta helps us one more time.', act: 'explain', board: [F('x = (−b ± √Δ) / 2a')] },
        { say: 'Let us prepare the pieces. Minus b is minus 2. The square root of 16 is 4. And 2 times a is minus 2.', act: 'point', board: [X('−b = −2 ; √16 = 4 ; 2a = −2')] },
        { say: 'First solution, with the plus sign: minus 2 plus 4 is 2. Divided by minus 2, we get minus 1.', act: 'point', board: [X('(−2 + 4) / (−2) = −1')] },
        { say: 'Second solution, with the minus sign: minus 2 minus 4 is minus 6. Divided by minus 2, we get 3.', act: 'point', board: [X('(−2 − 4) / (−2) = 3')] },
        { say: 'Two solutions, but only one ball! Minus 1 would be behind the wall, which is impossible. So the ball hits the ground 3 metres from the wall.', act: 'jump', board: [A('The ball lands at 3 metres')] },
        { say: 'And we can check it. Replace x with 3: minus 9, plus 6, plus 3, and that does make zero.', act: 'explain', board: [F('−9 + 6 + 3 = 0')] },
        q('Now it is your turn to do it all, from start to finish. Take a sheet of paper and follow the same steps.', 'What are the solutions of x² − 5x + 6 = 0?', ['2 and 3', '−2 and −3', '1 and 6'], 0, 'a = 1, b = −5, c = 6. Δ = 25 − 24 = 1. So x = (5 − 1)/2 = 2 and x = (5 + 1)/2 = 3.', 'solving with Δ'),
      ] },
      { t: 'What to remember', steps: [
        { say: 'Let us retrace our steps. We started with a ball, we wrote an equation, and three moves were enough to solve it.', act: 'explain', board: [L('1. Read a, b and c with their signs', '2. Calculate Δ = b² − 4ac', '3. If Δ ≥ 0: x = (−b ± √Δ) / 2a')] },
        { say: 'The most common mistake is to forget the sign of b. If b is minus 5, then minus b is plus 5. Always write down a, b and c before you start.', act: 'shock', board: [A('If b = −5, then −b = 5')] },
        { say: 'Next time you see a ball in the air, you will be able to calculate where it lands. Well done!', act: 'cheer' },
      ] },
    ] },

  'Maths/Première/Fonction exponentielle': {
    question: 'Is there a curve whose slope is always equal to its height?', env: 'campus', props: ['plane', 'bars'],
    hook: 'In the plane, you felt something: the higher we were, the faster we climbed. Today, we are going to understand exactly why.',
    parts: [
      { t: 'The slope follows the height', steps: [
        { say: 'Here is our path, 2 to the power of x. At every step, the height doubles. Look at the curve: almost flat at the start, very steep at the end.', act: 'fly', prop: 'plane', board: [{ k: 'plot', f: '2^x', min: 0, max: 4, label: 'y = 2ˣ' }] },
        { say: 'Let us measure the slope, which is how fast we are climbing. When the height is 1, the slope is about 0.69. When the height is 2, it is about 1.39.', act: 'point', clear: true, board: [T('The slope follows the height'), X('height 1: slope 0.69'), X('height 2: slope 1.39')] },
        { say: 'The height doubled, and so did the slope! Higher still, at 4, the slope doubles again. The slope is always 0.69 times the height.', act: 'explain', board: [X('height 4: slope 2.77'), F('slope ≈ 0.69 × height')] },
        q('Let us use this rule.', 'With 2ˣ, the slope is about 0.69 times the height. At height 10, it is about…', ['6.9', '0.69', '10'], 0, '0.69 × 10 = 6.9.', 'slope proportional to height'),
      ] },
      { t: 'The number e', steps: [
        { say: 'This 0.69 is not very convenient. What happens if, instead of doubling, we triple at every step? The slope is then about 1.10 times the height.', act: 'think', prop: 'bars', board: [{ k: 'bars', items: [['2ˣ', 0.69], ['3ˣ', 1.1]] }] },
        { say: 'With 2, we are below 1. With 3, we are above it. So between 2 and 3, there is a number that gives exactly 1.', act: 'explain', board: [X('So there is a perfect number between 2 and 3')] },
        { say: 'This number is called e. It is about 2.718. With it, the slope is exactly equal to the height.', act: 'cheer', clear: true, board: [T('The number e'), F('e ≈ 2.718'), A('slope of eˣ = height of eˣ')] },
        q('Let us check the idea.', 'On the curve of eˣ, at a place where the height is 7, the slope is…', ['7', '2.718', '7e'], 0, 'With e, the slope is equal to the height: 7.', 'property of e'),
      ] },
      { t: 'The definition', steps: [
        { say: 'We can now write this discovery in the language of maths. The slope of a function is its derivative. The height is the function itself.', act: 'explain', board: [X('slope = f′(x) ; height = f(x)')] },
        { say: 'So our function is equal to its own derivative. And at the start, when x is zero, its height is 1. There is only one function like that: the exponential function.', act: 'point', board: [F('f′ = f   and   f(0) = 1'), A('This is the exponential function, eˣ')] },
        { say: 'A height that starts at 1 and keeps multiplying never becomes negative. So e to the power of x is always positive. So is its slope: the function is always increasing.', act: 'show', board: [L('eˣ > 0 for every x', 'eˣ is strictly increasing')] },
        q('Here is a question that often comes up in tests.', 'How many solutions does the equation eˣ = −3 have?', ['None', 'One', 'Two'], 0, 'eˣ is always strictly positive: it cannot be −3.', 'sign of eˣ'),
      ] },
      { t: 'Calculating with eˣ', steps: [
        { say: 'Back to the steps. If we take 2 steps, then 3 steps, we have taken 5 steps. At each step, we multiply by e.', act: 'explain', board: [X('2 steps then 3 steps = 5 steps')] },
        { say: 'So e to the power of 2 times e to the power of 3 gives e to the power of 5. When we multiply, the exponents add up.', act: 'point', board: [F('eᵃ × eᵇ = eᵃ⁺ᵇ')] },
        { say: 'And what if we go three times faster, with e to the power of 3x? Everything climbs three times faster, so the derivative is multiplied by 3.', act: 'run', board: [F('(e³ˣ)′ = 3 e³ˣ')] },
        q('Your turn, with another number.', 'What is the derivative of e⁵ˣ?', ['5 e⁵ˣ', 'e⁵ˣ', '5x e⁵ˣ'], 0, 'Keep e⁵ˣ and multiply by 5, the number in front of x.', 'derivative of e to the power ax'),
        q('And now a full calculation, in two moves: simplify first, then conclude.', 'e² × e³ ÷ e⁴ is equal to…', ['e', 'e⁹', '1'], 0, 'e² × e³ = e⁵, then e⁵ ÷ e⁴ = e¹ = e.', 'rules of exponents'),
      ] },
      { t: 'What to remember', steps: [
        { say: 'Let us look back on the journey. The higher we are, the faster we climb. With e, the two are equal. And everything else follows from that.', act: 'explain', board: [L('eˣ is its own derivative, and e⁰ = 1', 'eˣ is always positive and increasing', 'eᵃ × eᵇ = eᵃ⁺ᵇ')] },
        { say: 'The classic trap is to mix up multiplying and adding. e to the a plus e to the b cannot be simplified. Only the product can.', act: 'shock', board: [A('eᵃ + eᵇ cannot be simplified')] },
        { say: 'Now you know why the plane took off. Well done!', act: 'cheer' },
      ] },
    ] },

  "Histoire-Géo/Première/1914 : l'embrasement": {
    question: 'How could a single assassination set off a world war?', env: 'past', props: ['dominoes', 'cannon'],
    hook: 'On 28 June 1914, a man is murdered in Sarajevo. Less than six weeks later, the great powers of Europe are at war. How could a single assassination cause that?',
    parts: [
      { t: 'A Europe split in two', steps: [
        { say: 'To understand, we need to look at Europe before the assassination. The great powers do not trust each other, so they look for allies.', act: 'explain', board: [X('Before 1914: everyone looks for allies')] },
        { say: 'On one side, Germany, Austria-Hungary and Italy. This is the Triple Alliance. On the other, France, Russia and the United Kingdom. This is the Triple Entente.', act: 'point', board: [L('Triple Alliance: Germany, Austria-Hungary, Italy', 'Triple Entente: France, Russia, United Kingdom')] },
        { say: 'Imagine these countries as dominoes, standing very close together. As long as nobody moves, everything stays up. But if just one falls, it takes its neighbours with it.', act: 'show', prop: 'dominoes', board: [A('A local conflict can drag everyone in')] },
        q('Let us check the two sides, because we are going to need them.', 'Which side is Russia on in 1914?', ['The Triple Entente, with France', 'The Triple Alliance, with Germany', 'Neither side'], 0, 'Russia is allied with France and close to the United Kingdom: this is the Triple Entente.', 'the alliances'),
      ] },
      { t: 'The spark in Sarajevo', steps: [
        { say: 'The weakest point is the Balkans. Serbia dreams of uniting the South Slavs. But many of them live in Austria-Hungary, which feels threatened.', act: 'explain', board: [X('Balkans: tension between Serbia and Austria-Hungary')] },
        { say: 'On 28 June 1914, Archduke Franz Ferdinand, heir to Austria-Hungary, visits Sarajevo. A young Bosnian Serb nationalist, Gavrilo Princip, kills him.', act: 'shock', board: [{ k: 'timeline', items: [['28 June', 'Sarajevo assassination']] }] },
        { say: 'Austria-Hungary blames Serbia. Backed by Germany, it declares war on Serbia one month later, on 28 July. The first domino has just fallen.', act: 'point', clear: true, board: [T('The spark in Sarajevo'), { k: 'timeline', items: [['28 June', 'assassination'], ['28 July', 'war on Serbia']] }] },
        q('Before we follow the falling dominoes, a quick check.', 'Who declares war on Serbia on 28 July 1914?', ['Austria-Hungary', 'Russia', 'France'], 0, 'Austria-Hungary holds Serbia responsible for the assassination.', 'from the assassination to war'),
      ] },
      { t: 'The dominoes fall', steps: [
        { say: 'What does Russia do? It supports Serbia. On 30 July, it mobilises its army.', act: 'explain', prop: 'dominoes', board: [X('30 July: Russia mobilises')] },
        { say: 'Germany, the ally of Austria-Hungary, reacts. It declares war on Russia on 1 August, then on France, the ally of Russia, on 3 August.', act: 'point', board: [X('1 August: Germany against Russia'), X('3 August: Germany against France')] },
        { say: 'To attack France, the German army crosses Belgium, a neutral country. So, on 4 August, the United Kingdom enters the war in turn.', act: 'run', board: [X('4 August: the United Kingdom enters the war')] },
        { say: 'You can see the chain reaction: each decision leads to the next. Only one domino is missing, Italy. It stays neutral in 1914, and will join the Entente in 1915.', act: 'explain', board: [A('Italy: neutral in 1914')] },
        q('Put the chain back together.', 'Why does the United Kingdom enter the war on 4 August?', ['Germany invaded neutral Belgium', 'It was attacked by Russia', 'The archduke was British'], 0, 'The invasion of neutral Belgium decides the United Kingdom, already close to France and Russia.', 'the chain reaction of August'),
      ] },
      { t: 'A war that gets stuck', steps: [
        { say: 'Many believe that the war will be short. At first, the armies advance quickly. In September, the French and the British stop the Germans on the Marne.', act: 'explain', prop: 'cannon', board: [X('September 1914: Battle of the Marne')] },
        { say: 'Since nobody can break through, the soldiers dig in. By the end of 1914, trenches run from the North Sea to Switzerland. The war of movement becomes a war of position.', act: 'point', board: [{ k: 'flow', items: ['War of movement', 'Trenches', 'War of position'] }] },
        { say: 'In 1916, at Verdun and then on the Somme, hundreds of thousands of men are killed or wounded for a few kilometres.', act: 'sad', board: [X('1916: Verdun and the Somme')] },
        { say: 'And the war spreads beyond Europe. The colonies send soldiers and workers, the Ottoman Empire joins the conflict in 1914, the United States in 1917. It has become a world war.', act: 'explain', board: [A('The war becomes a world war')] },
        q('Let us check the most important change in this part.', 'What does “war of position” mean?', ['The armies stay face to face in the trenches', 'The armies advance very quickly', 'The countries negotiate peace'], 0, 'After the Marne, the front stops moving and the soldiers live in the trenches.', 'war of position'),
      ] },
      { t: 'Answering the question', steps: [
        { say: 'Back to our question: how could a single assassination be enough? Because the dominoes were already in place.', act: 'explain', board: [L('Deep cause: rivalries and alliances', 'Trigger: the assassination of 28 June 1914', 'Chain reaction: the alliances, in one week')] },
        { say: 'It is also your method for an essay: always separate the deep causes from the trigger. The assassination is the spark, not the only cause.', act: 'point', board: [A('Do not say: “the assassination caused the war”')] },
        q('Last question, like in a test.', 'Which sentence best explains how the war began?', ['The assassination starts a crisis that the alliances spread across Europe', 'The assassination alone is enough to explain the war', 'France wanted to punish Serbia'], 0, 'We separate the trigger, the assassination, from the deep cause, the tensions and the alliances.', 'causes and trigger'),
        { say: 'You can now tell the whole story, from the first domino to the last. Well done!', act: 'cheer' },
      ] },
    ] },
};
