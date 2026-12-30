import { dlmf, fnc, lapack, stationarySolvers } from './sources.js';

const math = String.raw;

export const linearLessons = [
  {
    id: 'direct-linear-solvers',
    title: 'Direct linear solves and residuals',
    relevance: 'Before this unit, review [Matrices and coupled equations](#course/applied-engineering-mathematics/matrix-models) if row-by-column multiplication and reading simultaneous equations are unfamiliar.',
    summary: 'Solve a coupled system by factorisation and interpret its residual in light of conditioning.',
    outcome: 'Choose a factorisation and explain why an accurate residual may coexist with a large solution error.',
    minutes: 16,
    prerequisites: ['conditioning-and-stability'],
    intuition: 'Two nearly identical sensor equations appear to agree. Do they pin down both readings?',
    lab: 'linear-convergence',
    labOptions: { initialCoupling: 0.9, direct: true },
    labPrompt: 'Raise Coupling from 0.90 to 0.95, then 1.00. Watch the residual fall while the candidate stays the same distance from (1, 1).',
    labModelNote: 'Both diagonal entries are 1. The coupling is the other entry in each row. Both right-hand sides equal one plus the coupling, so (1, 1) remains a solution. The comparison uses the largest absolute entries to measure size.',
    mainFigure: 'vanishing-pivot',
    figureAfter: 'Eliminate and substitute',
    conceptFigures: {
      'Choose a usable pivot': 'pivot-swap',
      'Residual and forward error measure different quantities': 'solution-distance',
    },
    concepts: [
      { title: 'Eliminate and substitute', text: math`Two sensors give $x_1+0.99x_2=1.99$ and $0.99x_1+x_2=1.99$. Use the first coefficient, 1, as the **pivot** to remove the first unknown from the second equation.

Multiply the first equation by 0.99 to get $0.99x_1+0.9801x_2=1.9701$.

Subtract this from the second equation. The first unknown drops out and $(1-0.9801)x_2=1.99-1.9701$.

That leaves $0.0199x_2=0.0199$. Divide by the second pivot, 0.0199, to get $x_2=1$. Put that back into the first equation to get $x_1=1$. This last step is **back substitution**.` },
      { title: 'Choose a usable pivot', text: math`What if the first coefficient is zero? Try $0x_1+x_2=1$ and $x_1+x_2=2$. You cannot divide by zero. Swap the rows, including their right-hand sides. The first pivot is now 1. The second row already gives $x_2=1$, so the first gives $x_1=1$.

**Partial pivoting** chooses the largest available absolute entry in the current column as the pivot. It avoids division by zero when a usable pivot exists and usually limits growth in the numbers. It cannot repair an ill-conditioned problem.

A square linear system $Ax=b$ collects coefficients in $A$, unknowns in $x$ and right-hand sides in $b$. The permutation matrix $P$ records any row swaps. Elimination produces an upper triangular matrix $U$ with zeros below the diagonal. The multipliers form a lower triangular matrix $L$ with ones on its diagonal. Together they give $PA=LU$. Solve $Ly=Pb$ by forward substitution, then $Ux=y$ by back substitution. Forward substitution starts at the top row, while back substitution starts at the bottom.` },
      { title: 'Use matrix structure and reuse work', text: math`Dense LU costs $O(n^3)$ operations and $O(n^2)$ storage for $n$ unknowns. Once factored, each additional right-hand side costs $O(n^2)$ operations to solve. Here $O$ describes growth with size. Solve using the factors instead of forming an inverse. For symmetric positive definite matrices, Cholesky uses $A=LL^T$. Positive definite means $v^TAv>0$ for every nonzero $v$. A banded or sparse factorisation can save work, though elimination can create entries where the original matrix had zeros, called fill-in.` },
      { title: 'Residual and forward error measure different quantities', text: math`For approximate $\hat x$, let $r=b-A\hat x$. The **residual** tells how far the proposed solution falls short of satisfying the equations. The forward error $x-\hat x=A^{-1}r$ lives in solution space if $A$ is nonsingular. A norm measures magnitude. For a vector, the infinity norm is the largest absolute entry. Its compatible matrix norm is the largest absolute row sum, because that row gives the largest possible output when input entries have magnitudes at most one. For example, rows $(1,-2)$ and $(0,4)$ have absolute row sums 3 and 4, so the matrix infinity norm is 4. In a compatible vector and induced matrix norm, $\|x-\hat x\|/\|x\|\le\kappa(A)\|r\|/\|b\|$ for $b\ne0$, where $\kappa(A)=\|A\|\|A^{-1}\|$. The bound can be loose.

In the sensor system call the off-diagonal entry in each row the **coupling** $c$. With 1 on the diagonal, eliminating the first unknown leaves a second pivot of $1-c^2$. Set both right-hand sides to $1+c$. At $c=1$, the equations both say $x_1+x_2=2$. The second pivot vanishes. The matrix is **singular**, so there is no inverse and the bound no longer applies. Measure distance from the benchmark $(1,1)$ even though many pairs now solve the equations.`,
        derivation: math`Use $\|A^{-1}r\|\le\|A^{-1}\|\|r\|$ and $\|b\|=\|Ax\|\le\|A\|\|x\|$. Also, $\hat x$ is the exact solution for right-hand side $b-r$, so $r$ gives one backward perturbation with $A$ fixed.` },
    ],
    examples: [
      { title: 'Check nearly dependent station balances', text: math`Use $A=\begin{bmatrix}1&c\\c&1\end{bmatrix}$, $c=0.99$, $b=(1.99,1.99)^T$. Eliminate row 2 using 0.99 times row 1. The final pivot and updated right-hand side are both 0.0199, giving $x_2=1$ and then $x_1=1$. The guess $\hat x=(0.5,1.5)^T$ gives $r=(0.005,-0.005)^T$. The relative infinity-norm residual is $0.005/1.99\approx0.00251$, about 0.25%, while the relative forward error is 50%. The condition number 199 accounts for this amplification.` },
    ],
    questions: [
      { prompt: 'A well-scaled nonsingular system has estimated condition number 200 and relative residual 0.00001. What upper bound would that condition number imply if exact?', answer: math`The bound is $200\times0.00001=0.002$, or 0.2% relative forward error. Treat a condition estimate as diagnostic evidence unless its accuracy is certified.` },
      { prompt: 'If the same matrix serves 30 different load cases, which work can be reused?', answer: 'Factor the matrix once. Apply its row permutation and triangular solves to each new right-hand side. Recompute the factorisation if the coefficients change.' },
    ],
    takeaways: 'Choose a solver that exploits structure. Report residual scaling and consider the condition number before making a solution-accuracy claim.',
    sources: [lapack, dlmf(2, 'Linear algebra, linear systems'), fnc('2.8', 'Conditioning of linear systems', 'condition-number')],
  },
  {
    id: 'iterative-linear-solvers',
    title: 'Iterative solves for sparse systems',
    summary: 'Trace Jacobi convergence and choose stopping evidence for a large sparse solve.',
    outcome: 'Predict convergence in a two-equation example and compare sparse iteration with direct factorisation.',
    minutes: 15,
    prerequisites: ['direct-linear-solvers'],
    intuition: 'Two teams revise each other’s estimates overnight. Each team must use the figures from yesterday, even if one finishes first.',
    lab: 'linear-convergence',
    labPrompt: 'Compare Coupling 0.60 with 0.95 at eight sweeps, then set it to 1.10. Watch the error history and read the predicted per-sweep factor.',
    labModelNote: 'This lab starts from (0.5, 1.5). At c = 1 the system is singular and any pair summing to 2 solves it. A zero residual cannot identify the benchmark. The chart marks exact zeros at its stated display floor.',
    mainFigure: 'old-row',
    figureAfter: 'Use the previous round for every Jacobi update',
    conceptFigures: {
      'Examine the propagation of errors': 'shrinking-mode',
    },
    concepts: [
      { title: 'Use the previous round for every Jacobi update', text: math`A sweep updates both entries once. Keep the old row until the new row is complete. The **Jacobi method** makes a fresh estimate for each unknown using only the estimates from the previous round. Finish the whole round before using any of the new values. Let $D$ keep the diagonal entries of $A$ and set all other entries to zero. Each diagonal entry must be non-zero so we can divide by it. Write $x^{(k+1)}=D^{-1}[b-(A-D)x^{(k)}]$. Gauss–Seidel instead reuses entries as soon as the current sweep computes them, changing the update and its parallelism. Initial guesses and the matrix determine the observed history.` },
      { title: 'Examine the propagation of errors', text: math`Subtract the exact fixed point to obtain $e^{(k+1)}=G e^{(k)}$, where $G=-D^{-1}(A-D)$. Convergence for every starting vector requires spectral radius $\rho(G)<1$, meaning every eigenvalue has modulus below 1. An eigenvalue is a scalar multiplier for a direction preserved by the update. Strict row diagonal dominance, with each diagonal magnitude greater than its off-diagonal row sum, is a convenient sufficient test for Jacobi.` },
      { title: 'Spend work where it reduces error', text: math`One sparse sweep costs about $O(\mathrm{nnz})$ for stored nonzeros, but the number of sweeps can dominate. Krylov solvers combine repeated matrix–vector products to improve the search. Conjugate gradients is suited to symmetric positive definite systems and GMRES handles general nonsymmetric systems. A preconditioner cheaply approximates useful parts of an inverse to improve convergence without changing the intended solution. Set a scaled residual target and work budget, and check sensitivity or known error where possible.` },
    ],
    examples: [
      { title: 'Count a sweep', text: math`Take the previous $2\times2$ model with $c=0.6$ and $b=(1.6,1.6)^T$. From $(0.5,1.5)^T$ the first sweep returns $(0.7,1.3)^T$, the second $(0.82,1.18)^T$. Infinity-norm error goes $0.5,0.3,0.18$ because the error direction $(1,-1)^T$ is an eigenvector of $G$ with multiplier 0.6. Both variables use the previous sweep.` },
    ],
    questions: [
      { prompt: 'With c = 0.8 and an initial infinity-norm error of 1 in the benchmark direction, estimate error after three Jacobi sweeps.', answer: math`Each sweep multiplies this error by 0.8. The third error is $0.8^3=0.512$ in normalised units.` },
      { prompt: 'A large sparse solver takes fewer iterations after preconditioning but takes longer overall. How can both results hold?', answer: 'Each iteration now includes applying the preconditioner, and setup has its own cost. Compare total elapsed time and memory at the same accuracy, with setup reported separately for repeated solves.' },
    ],
    takeaways: 'Iteration count measures only part of the work. Tie stopping to a scaled residual, a budget and evidence about solution error.',
    sources: [stationarySolvers, fnc('8.8', 'Preconditioning', 'precond')],
  },
];
