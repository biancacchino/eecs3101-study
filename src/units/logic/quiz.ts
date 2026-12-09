import type { QuizQuestion } from '../types'

export const quiz: QuizQuestion[] = [
  {
    q: 'When you prove a statement that starts with $\\forall x$, who picks $x$?',
    choices: ['You, the prover', 'The oracle', 'Nobody, you check every $x$ one by one', 'The adversary'],
    answer: 3,
    why: 'For $\\forall$, the adversary picks the worst $x$ he can, and you must win for it. You write "Let $x$ be arbitrary". Checking values one by one is not a proof when there are infinitely many.',
  },
  {
    q: 'When you prove a statement that starts with $\\exists y$, what do you do?',
    choices: ['Let $y$ be arbitrary', 'Assume $y$ exists and name it', 'Construct a specific $y$ and show it works', 'Prove it for every $y$'],
    answer: 2,
    why: 'Proving $\\exists$ is proof by construction: you pick $y$. "Assume it exists and name it" is how you use an $\\exists$ the oracle gave you, not how you prove one.',
  },
  {
    q: 'Over the integers, which statement is true?',
    choices: ['$\\forall x\\ \\exists y:\\ y > x$', '$\\exists y\\ \\forall x:\\ y > x$', 'Both', 'Neither'],
    answer: 0,
    why: 'In $\\forall x\\ \\exists y$ you see $x$ first and pick $y = x + 1$. In $\\exists y\\ \\forall x$ you must commit to $y$ first, and the adversary picks $x = y$.',
  },
  {
    q: 'Let $x$ range over inputs and $J$ over Java programs. Which statement says problem $P$ has an algorithm?',
    choices: [
      '$\\forall x\\ \\exists J:\\ J(x) = P(x)$',
      '$\\exists J\\ \\forall x:\\ J(x) = P(x)$',
      'They mean the same thing',
      '$\\exists x\\ \\exists J:\\ J(x) = P(x)$',
    ],
    answer: 1,
    why: 'One program must work for every input, so the program comes first. With $\\forall x\\ \\exists J$, each input gets its own program (like `return(9)`), which is always true and useless.',
  },
  {
    q: 'In $\\forall b\\ \\exists g:\\ \\text{Loves}(b, g)$, the prover\'s $g$ is best thought of as:',
    choices: ['A function $g(b)$ of $b$', 'One fixed value for all $b$', 'Picked by the adversary', 'Picked before $b$'],
    answer: 0,
    why: 'The prover moves after seeing $b$, so each $b$ can get a different $g$. One fixed $g$ for all $b$ would be $\\exists g\\ \\forall b$.',
  },
  {
    q: 'What is $\\neg\\, \\forall x\\ \\exists y\\ \\alpha(x, y)$?',
    choices: ['$\\forall x\\ \\exists y\\ \\neg\\alpha(x, y)$', '$\\exists x\\ \\forall y\\ \\neg\\alpha(x, y)$', '$\\exists x\\ \\exists y\\ \\neg\\alpha(x, y)$', '$\\exists y\\ \\forall x\\ \\neg\\alpha(x, y)$'],
    answer: 1,
    why: 'Push $\\neg$ inward and flip every quantifier it passes, keeping their order. Swapping the order of $x$ and $y$ is a different statement.',
  },
  {
    q: 'What is the negation of $\\alpha \\Rightarrow \\beta$?',
    choices: ['$\\neg\\alpha \\Rightarrow \\neg\\beta$', '$\\beta \\Rightarrow \\alpha$', '$\\alpha \\wedge \\neg\\beta$', '$\\neg\\alpha \\wedge \\beta$'],
    answer: 2,
    why: 'An implication is false only when the "if" part holds and the "then" part fails. $\\neg\\alpha \\Rightarrow \\neg\\beta$ is the inverse, which is a different implication, not a negation.',
  },
  {
    q: 'Which is equivalent to $\\alpha \\Rightarrow \\beta$?',
    choices: ['$\\beta \\Rightarrow \\alpha$', '$\\neg\\alpha \\Rightarrow \\neg\\beta$', '$\\neg\\beta \\Rightarrow \\neg\\alpha$', '$\\alpha \\wedge \\beta$'],
    answer: 2,
    why: 'That is the contrapositive. $\\beta \\Rightarrow \\alpha$ is the converse, which can be false when the original is true.',
  },
  {
    q: 'You know $\\alpha \\vee \\beta$, $\\alpha \\Rightarrow \\gamma$, and $\\beta \\Rightarrow \\gamma$. What rule lets you conclude $\\gamma$?',
    choices: ['Modus ponens', 'Transitivity', 'Contrapositive', 'Cases'],
    answer: 3,
    why: 'Proof by cases: whichever of $\\alpha$ or $\\beta$ holds, $\\gamma$ follows. Modus ponens needs $\\alpha$ itself, not $\\alpha \\vee \\beta$.',
  },
  {
    q: 'The oracle assures you $\\exists$ an optimal solution. How do you use it in a proof?',
    choices: [
      'Construct the optimal solution yourself',
      '"Let $S_{opt}$ denote the optimal solution assumed to exist."',
      '"Let $S_{opt}$ be arbitrary."',
      'You cannot use it until you find it',
    ],
    answer: 1,
    why: 'When you assume an $\\exists$, the oracle hands you the object, so you just name it. You do not need to know how to build it, which is why greedy proofs can use $S_{opt}$ without finding it.',
  },
  {
    q: 'In $f(n) \\in O(g(n)) \\iff \\exists c > 0\\ \\exists n_0\\ \\forall n \\ge n_0:\\ f(n) \\le c \\cdot g(n)$, who picks $n$?',
    choices: ['The prover, after $c$ and $n_0$', 'The adversary, before $c$', 'The prover, before $c$', 'The adversary, after $c$ and $n_0$'],
    answer: 3,
    why: '$n$ is under $\\forall$, so the adversary picks it, and he sees $c$ and $n_0$ first. That is why your $c$ and $n_0$ cannot depend on $n$.',
  },
  {
    q: 'Which $c$ and $n_0$ prove $3n^2 + 5n \\in O(n^2)$?',
    choices: ['$c = 3$, $n_0 = 1$', '$c = 8$, $n_0 = 1$', '$c = 3$, $n_0 = 1000$', 'No constants work'],
    answer: 1,
    why: 'For $n \\ge 1$, $5n \\le 5n^2$, so $3n^2 + 5n \\le 8n^2$. With $c = 3$ the adversary always wins, since $3n^2 + 5n > 3n^2$ for every $n \\ge 1$, no matter how big $n_0$ is.',
  },
  {
    q: 'What is the statement "$f(n) \\notin O(g(n))$" written out?',
    choices: [
      '$\\exists c > 0\\ \\exists n_0\\ \\forall n \\ge n_0:\\ f(n) > c \\cdot g(n)$',
      '$\\forall c > 0\\ \\forall n_0\\ \\exists n \\ge n_0:\\ f(n) > c \\cdot g(n)$',
      '$\\forall c > 0\\ \\forall n_0\\ \\forall n \\ge n_0:\\ f(n) > c \\cdot g(n)$',
      '$\\forall c > 0\\ \\exists n_0\\ \\exists n \\ge n_0:\\ f(n) \\ge c \\cdot g(n)$',
    ],
    answer: 1,
    why: 'Flip every quantifier and negate $\\le$ to $>$. The first choice is just $\\Omega$ with a strict inequality, which is a stronger and different claim.',
  },
  {
    q: 'To prove $n^2 \\notin O(n)$, the adversary gives you $c$ and $n_0$. Which $n$ do you pick?',
    choices: ['$n = n_0$', '$n = c$', '$n = \\max(n_0, \\lceil c \\rceil + 1)$', '$n = 1$'],
    answer: 2,
    why: 'You need $n \\ge n_0$ and $n > c$, so that $n^2 = n \\cdot n > c \\cdot n$. $n = n_0$ fails when $n_0 \\le c$, and $n = c$ gives only $n^2 = c \\cdot n$, not $>$.',
  },
  {
    q: 'Which is true?',
    choices: ['$n \\in O(n^2)$', '$n^2 \\in O(n)$', '$2^n \\in O(n^3)$', '$n \\log n \\in O(n)$'],
    answer: 0,
    why: '$O$ means "at most", so a smaller function is in $O$ of a bigger one. The others go the wrong way: $n^2$, $2^n$ and $n \\log n$ each grow faster than the right side.',
  },
  {
    q: '$f(n) \\in \\Theta(g(n))$ means:',
    choices: [
      '$f(n) \\in O(g(n))$ and $f(n) \\in \\Omega(g(n))$',
      '$f(n) = g(n)$ for all large $n$',
      '$f(n) \\in O(g(n))$ or $f(n) \\in \\Omega(g(n))$',
      '$f(n) \\le g(n)$ for all $n$',
    ],
    answer: 0,
    why: '$\\Theta$ is a tight bound: both at most and at least $g$, up to constants. Equality is not required: $100n \\in \\Theta(n)$.',
  },
  {
    q: 'A student proves $\\forall n \\ge 1:\\ n^2 \\ge n$ by checking $n = 1, 2, 3$. What is wrong?',
    choices: [
      'Nothing, three cases are enough',
      'The statement is false',
      'A $\\forall$ needs an argument for an arbitrary $n$, not a few examples',
      'They should have used the contrapositive',
    ],
    answer: 2,
    why: 'The adversary could pick any $n$, so you must handle an arbitrary one: $n \\ge 1$ gives $n \\cdot n \\ge 1 \\cdot n$. Examples only prove $\\exists$ statements or disprove $\\forall$ ones.',
  },
  {
    q: 'You must prove $A \\Rightarrow B$ where $B = \\forall x\\ \\exists y\\ \\beta(x, y)$. What is your first line after "Assume $A$"?',
    choices: ['"Let $y$ be ..."', '"Let $x$ be arbitrary."', '"Let $x$ denote the object assumed to exist."', '"Suppose $\\neg B$."'],
    answer: 1,
    why: 'After the oracle assures $A$, you play the game for $B$ left to right, and its first move is the adversary\'s $\\forall x$. You cannot construct $y$ before you know $x$.',
  },
]
