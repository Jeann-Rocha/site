# Problem Set 4 — Topology

**Reference:** Problem Set 4  
**Topics:** metrics, complete spaces, compactness, continuity, separability  

---

## Exercises

- **1.** Let $a,b\in\mathbb{R}$, $a<b$, and let $R([a,b])$ be the set of Riemann integrable functions from $[a,b]$ to $\mathbb{R}$. Defining
  $$
  d_1:R([a,b])\times R([a,b])\to\mathbb{R}_+,\quad
  (f,g)\mapsto \int_a^b |f(x)-g(x)|\,dx,
  $$
  show that $d_1$ is a pseudometric.

- **2.** Consider $(C([a,b];\mathbb{R}))\subset B([a,b];\mathbb{R})$ with the sup norm.
  - i) Show that $\operatorname{int}(C([a,b]))=\varnothing$.
  - ii) Show that $\overline{C([a,b])}=C([a,b])$.
  - iii) The set $D$ of functions that are discontinuous on $[a,b]$ is dense in $B([a,b])$.

- **3.** Let $K_1$ and $K_2$ be disjoint compact subsets of a Hausdorff space $X$. Prove that there exist disjoint open sets $Q_1,Q_2$ such that $K_1\subset Q_1$ and $K_2\subset Q_2$.

- **4.** Let $A\subset X$, where $X$ is a topological space. A set $\mathcal{J}$ of neighborhoods of $A$ is a fundamental system of neighborhoods of $A$ if every neighborhood of $A$ contains some $V\in\mathcal{J}$. Prove that, in a metric space, every compact subset has a countable fundamental system of neighborhoods.

- **5.** Let $M$ be a complete metric space and
  $$
  A_1\supset A_2\supset \cdots \supset A_n\supset A_{n+1}\supset\cdots
  $$
  a sequence of nonempty closed subsets of $M$ with
  $$
  \lim_{n\to\infty}\operatorname{diam} A_n=0.
  $$
  Show that $\bigcap_n A_n$ is a single point $x_0$.

- **6.** A topological space is called separable if it contains a countable dense subset. A topological space $X$ is said to satisfy the first axiom of countability if every point $x\in X$ has a countable fundamental system of neighborhoods. Let $X$ be a topological space with a countable base $\mathcal{B}$. Show that $X$ is separable and satisfies the first axiom of countability.

- **7.** A metric space is separable if and only if it has a countable base of open sets.

- **8.** Let $(M,d)$ be a metric space. Prove that
  $$
  d^*(x,y)=\min\{d(x,y),1\}
  $$
  is bounded on $M$ and is uniformly equivalent to the distance $d$.

- **9.** Let $F$ be a Hausdorff space. A subset $A\subset F$ is called relatively compact if its closure $\overline{A}$ is compact. Let $A\subset M$ be relatively compact, where $M$ is a metric space. Show that $A$ is bounded.

- **10.** Prove that every continuous bijection from a compact space onto a Hausdorff space is a homeomorphism.

- **11.** Let $M$ be a metric space. Consider $M\times M$ with the product topology and
  $$
  f:M\times M\to\mathbb{R},\quad f(x,y)=d(x,y).
  $$
  Show that $f$ is continuous.

- **12.** The map $x\in\mathbb{R}\mapsto |x|$ is uniformly continuous. Verify it!

- **13.** Let $F:\mathcal{C}([a,b])\to\mathbb{R}$,
  $$
  F(f)=\int_a^b f(x)\,dx.
  $$
  Show that $F$ is continuous.

- **14.** Prove that the map $F:\mathcal{C}([a,b])\to\mathcal{C}([a,b])$ given by
  $$
  F(x)(t)=\int_a^t x(s)\,ds,\quad a\le t\le b,
  $$
  is continuous.

- **15.** There exists a unique function $y\in\mathcal{C}([0,1],[-1,1])$ satisfying
  $$
  4y(t)+\sin y(t)+\int_0^t [1+y^2(s)]\sin s\,ds=0,
  \quad y(0)=0.
  $$
