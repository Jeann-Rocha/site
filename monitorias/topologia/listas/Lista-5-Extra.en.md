# Problem Set 5 (Extra) — Topology

**Reference:** Problem Set 5 Extra  
**Topics:** interior, boundary, quotients, connectedness, compactness, separability  

---

## Exercises

- **1.** Given a topological space $X$ and $A\subset X$, prove that
  $$
  X=A^\circ\cup \partial A\cup (X\setminus A)^\circ.
  $$
  Conclude that
  $$
  \overline{X\setminus A}=X\setminus A^\circ,\quad
  (X\setminus A)^\circ=X\setminus \overline{A},\quad
  \partial(X\setminus A)=\partial A.
  $$
  Prove that the characteristic function $\chi_A:X\to\mathbb{R}$ is continuous at $x$ if and only if $x\notin\partial A$.

- **2.** Characterize the quotient space $\mathbb{R}^2/\sim$ in each of the following cases:
  - a) $(x_0,y_0)\sim(x_1,y_1)\iff x_0+y_0^2=x_1+y_1^2$
  - b) $(x_0,y_0)\sim(x_1,y_1)\iff x_0^2+y_0^2=x_1^2+y_1^2$
  - c) $(x_0,y_0)\sim(x_1,y_1)\iff x_0-x_1\in\mathbb{Z}\text{ and }y_0=(-1)^{x_0-x_1}y_1$
  - d) $(x_0,y_0)\sim(x_1,y_1)\iff x_0-x_1\in\mathbb{Q}\text{ and }y_0-y_1\in\mathbb{Q}$

- **3.** Let $\{X_i\}_{i\in I}$ be a family of connected topological spaces. Prove that $X=\prod_{i\in I}X_i$, with the product topology, is connected.

- **4.** Prove that the set $A=\{1/n:n\in\mathbb{N}\}\subset\mathbb{R}$ is not compact.

- **5.** Tube lemma: Let $K$ be compact, $x\in X$, and $U\subset K\times X$ open such that $K\times\{x\}\subset U$. Prove that there exists an open $V\subset X$, with $x\in V$, such that $K\times V\subset U$.

- **6.** Let $X$ be a $T_2$ (Hausdorff) space.
  - (a) Prove that if $K$ is compact and $f:K\to X$ is continuous, then $f$ is closed.
  - (b) Prove that if $A,B\subset X$ are disjoint compact sets, then they can be separated by disjoint open sets of $X$.

- **7.** Prove that $X=\prod_i X_i$ is Hausdorff if and only if each $X_i$ is.

- **8.** Prove that if for each $n\in\mathbb{N}$ the space $X_n$ has a countable dense subset, then so does $\prod_n X_n$.

- **9.** Let $(f_n)$ be a Cauchy sequence in $\mathcal{C}[0,1]$ such that $f_n(x)\to f(x)$ for every $x\in[0,1]$. Then $(f_n)$ converges to $f$ uniformly.

- **10.** Prove that $C^*(\mathbb{R},\mathbb{C})$, the set of all bounded continuous functions from $\mathbb{R}$ to $\mathbb{C}$, is not separable.  
  Hint: Consider $e_\alpha(t)=e^{i\alpha t}$ and $d(e_\alpha,e_\mu)=2$, for all $\alpha\ne\mu$.
