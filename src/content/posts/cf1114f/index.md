---
title: "CF1114F 题解：把欧拉函数拆成两半来维护"
description: '区间乘，求区间乘积的欧拉函数。$\varphi$ 不能直接合并，得把公式拆开。'
pubDate: 2024-10-28T20:30:00+08:00
updatedDate: 2026-12-26
tags: ["题解", "线段树", "数论", "C++"]
---

[题目链接](https://www.luogu.com.cn/problem/CF1114F)。数组支持区间乘 $x$，查询一段乘积的欧拉函数，答案对 $M=10^9+7$ 取模。

$\varphi(ab)$ 一般不等于 $\varphi(a)\varphi(b)$，两个节点的答案没法直接合并，得先把公式拆开。

## 乘积记数值，质因子只记有没有

设区间乘积为 $P$，它的不同质因子组成集合 $S$：

$$
\varphi(P)=P\prod_{p\in S}\frac{p-1}{p}.
$$

于是节点存两样东西，$P\bmod M$ 和集合 $S$。同一个质数出现再多次，也只修正一次：

```render html
<style>
  .mask { max-width: 460px; margin-inline: auto; font-size: 14px; }
  .mask svg { display: block; width: 100%; margin-top: 14px; }
  .p { fill: var(--muted); font: 13px var(--font-mono); text-anchor: middle; }
  .name { fill: var(--text); font: 16px var(--font-mono); }
  .off { fill: none; stroke: var(--rule-strong); }
  .on { fill: color-mix(in srgb, var(--blue) 34%, var(--bg)); }
  .fall { fill: var(--blue); }
  .rule { stroke: var(--rule-strong); }
  .mask p { margin: 12px 0 0; text-align: center; }
</style>
<section class="mask" aria-label="两个数的质因子集合按位或，重复的质数只留一份">
  <div class="seg" role="group" aria-label="哪两个数">
    <button type="button" aria-pressed="true">$12 \times 18$</button>
    <button type="button" aria-pressed="false">$12 \times 35$</button>
  </div>
  <svg role="img"></svg>
  <p>$\varphi(216) = 216 \times \frac12 \times \frac23 = 72$</p>
  <p hidden>$\varphi(420) = 420 \times \frac12 \times \frac23 \times \frac45 \times \frac67 = 96$</p>
</section>
<script>
const primes = [2, 3, 5, 7], ROWS = [48, 88, 140];
const root = document.querySelector('.mask'), svg = root.querySelector('svg');
const buttons = root.querySelectorAll('button'), sums = root.querySelectorAll('p');
let width = 0, second = 18;
const fall = glide({ t: 0 }, ({ t }) => {
  if (!width) return;
  const x = (i) => 74 + (i + 0.5) * (width - 74) / 4;
  const spots = [12, second].flatMap((n, row) => primes.map((p, i) => ({ i, row, on: n % p === 0 })));
  svg.innerHTML = primes.map((p, i) => `<text class="p" x="${x(i)}" y="14">${p}</text><circle class="off" cx="${x(i)}" cy="${ROWS[2]}" r="9"/>`).join('') +
    [12, second, '合并'].map((n, row) => `<text class="name" x="0" y="${ROWS[row] + 5}"${row === 2 ? ' style="font-family: var(--font-sans)"' : ''}>${n}</text>`).join('') +
    `<line class="rule" x1="0" x2="${width}" y1="114" y2="114"/>` +
    spots.map(({ i, row, on }) => `<circle class="${on ? 'on' : 'off'}" cx="${x(i)}" cy="${ROWS[row]}" r="9"/>`).join('') +
    spots.filter((s) => s.on).map(({ i, row }) => `<circle class="fall" cx="${x(i)}" cy="${ROWS[row] + (ROWS[2] - ROWS[row]) * t}" r="9"/>`).join('');
}, 7);
buttons.forEach((b, k) => b.addEventListener('click', () => {
  buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === b)));
  sums.forEach((p, j) => { p.hidden = j !== k; });
  second = [18, 35][k];
  fall({ t: 0 }, true);
  fall({ t: 1 });
}));
new ResizeObserver(([{ contentRect }]) => {
  width = contentRect.width;
  svg.setAttribute('viewBox', `0 0 ${width} 154`);
  fall({}, true);
}).observe(svg);
arrive(() => fall({ t: 1 }));
</script>
```

题目里的数都不超过 300，这个范围内只有 62 个质数，一个 `uint64_t` 就能存下集合。合并两个节点时，乘积相乘，集合按位或。集合要从原来的数得出，取模之后的乘积已经分解不出真正的质因子了。

## 整段乘 x 时，两个部分分别怎样变

区间长度为 $L$，每个数都乘 $x$，乘积就要乘 $x^L$，集合并入 $x$ 的质因子。懒标记也是一对（乘数，集合），合并时乘数相乘、集合取或，先后顺序不影响结果。

查询拿到节点后，对集合里的每个质数补乘 $(p-1)\cdot p^{-1}\bmod M$。

## 代码

只列出节点上的操作。`power` 是模快速幂；62 个质数、每个 $x$ 的掩码和每个质数的修正系数都要预处理好。

```cpp
#include <cstdint>

using u64 = std::uint64_t;
const long long MOD = 1'000'000'007;
long long power(long long x, int e); // 模 MOD 的快速幂

struct Info {
    long long product = 1;
    u64 mask = 0;
    int length = 0;
};
struct Tag { long long multiplier = 1; u64 mask = 0; };

Info merge(Info a, Info b) {
    return {a.product * b.product % MOD,
            a.mask | b.mask, a.length + b.length};
}

void apply(Info& node, Tag tag) {
    node.product = node.product * power(tag.multiplier, node.length) % MOD;
    node.mask |= tag.mask;
}

Tag compose(Tag a, Tag b) {
    return {a.multiplier * b.multiplier % MOD, a.mask | b.mask};
}
```

叶子是 `(a_i, mask[a_i], 1)`，空查询返回 `(1, 0, 0)`，没有修改的标记是 `(1, 0)`。

每更新一个节点都要算一次 $x^L$，所以区间修改是 $O(\log^2 n)$。查询是 $O(\log n)$，再加上最多 62 次修正。
