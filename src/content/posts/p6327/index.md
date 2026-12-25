---
title: "P6327 题解：区间加，其实是在转圈"
description: '区间加，求区间 $\sin$ 和。只存 $\sin$ 不够，还得带上 $\cos$。'
pubDate: 2024-10-25T17:34:00+08:00
updatedDate: 2026-12-26
tags: ["题解", "线段树", "C++"]
---

[题目链接](https://www.luogu.com.cn/problem/P6327)。每次给一段数都加上 $d$，或者查询这一段的 $\sum\sin a_i$，角度用弧度。

只存 $\sum\sin a_i$ 没法更新，因为 $\sin(a+d)$ 展开后还要用到 $\cos a$。

## 把区间加法看成旋转

把 $a$ 看成单位圆上的向量 $(\cos a,\sin a)$，加上 $d$ 就是让它转过 $d$。一段数的向量首尾相接，得到合向量 $(C,S)$，其中 $C=\sum\cos a_i$，$S=\sum\sin a_i$。每个数都转过 $d$，合向量也跟着转过 $d$：

```render html
<style>
  .turn { max-width: 340px; margin-inline: auto; }
  .stage { position: relative; }
  .stage svg { display: block; width: 100%; }
  .axis { stroke: var(--rule-strong); }
  .orbit { fill: none; stroke: var(--rule); }
  .was { stroke: var(--faint); stroke-dasharray: 3 4; }
  .link { stroke: var(--muted); stroke-width: 1.6; stroke-linecap: round; }
  .joint { fill: var(--muted); }
  .sum { stroke: var(--accent); stroke-width: 2.6; stroke-linecap: round; }
  .drop { stroke: var(--rule-strong); stroke-dasharray: 2 4; }
  .c { stroke: var(--blue); } .s { stroke: var(--green); }
  .c, .s { stroke-width: 4; stroke-linecap: round; }
  .arc { fill: none; stroke: var(--accent); stroke-width: 1.4; }
  .sym { font: italic 17px KaTeX_Math, var(--font-serif); text-anchor: middle; dominant-baseline: central; }
  .turn .knob { color: var(--accent); }
  .read { display: flex; justify-content: center; gap: 24px; font: 14px var(--font-mono); }
  .read i { margin-right: 6px; font: italic 17px KaTeX_Math, var(--font-serif); }
  .read span:nth-child(2) { color: var(--green); } .read span:nth-child(3) { color: var(--blue); }
  .read span:first-child { color: var(--accent-ink); }
</style>
<section class="turn" aria-label="三个数对应的单位向量首尾相接，合向量整体旋转 d，它在两根轴上的投影就是 C 和 S">
  <div class="stage"><svg role="img"></svg><button type="button" class="knob" aria-label="旋转合向量"></button></div>
  <div class="read"><span><i>d</i><output></output></span><span><i>S</i><output></output></span><span><i>C</i><output></output></span></div>
</section>
<script>
const angles = [0.2, 1.1, -0.5];
const root = document.querySelector('.turn'), svg = root.querySelector('svg'), knob = root.querySelector('.knob');
const outs = root.querySelectorAll('output');
const total = angles.reduce(([x, y], a) => [x + Math.cos(a), y + Math.sin(a)], [0, 0]);
const base = Math.atan2(total[1], total[0]), length = Math.hypot(...total);
let size = 0, d = 0;
const fixed = (v) => v.toFixed(2).replace('-', '−').replace('−0.00', '0.00');
const move = glide({ d }, ({ d }) => {
  if (!size) return;
  const o = size / 2, u = size / 2 / 2.8, P = ([x, y]) => [o + x * u, o - y * u];
  const at = (a, r) => P([Math.cos(a) * r, Math.sin(a) * r]);
  const line = (name, [x1, y1], [x2, y2]) => `<line class="${name}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  const chain = [[0, 0]];
  for (const a of angles) chain.push([chain.at(-1)[0] + Math.cos(a + d), chain.at(-1)[1] + Math.sin(a + d)]);
  const [c, s] = chain.at(-1), tip = P([c, s]);
  // 转过一整圈后，弧线往外绕
  const steps = Math.ceil(Math.abs(d) / 0.12), arc = Array.from({ length: steps + 1 }, (_, i) => at(base + d * i / Math.max(1, steps), 0.62 + Math.abs(d * i / Math.max(1, steps)) / 24).join(' '));
  const mid = at(base + d / 2, 0.92 + Math.abs(d) / 24);
  svg.innerHTML = `<circle class="orbit" cx="${o}" cy="${o}" r="${length * u}"/>` +
    line('axis', [8, o], [size - 8, o]) + line('axis', [o, 8], [o, size - 8]) +
    line('was', [o, o], P(total)) + line('drop', tip, P([c, 0])) + line('drop', tip, P([0, s])) +
    line('c', [o, o], P([c, 0])) + line('s', [o, o], P([0, s])) +
    `<path class="arc" d="M${arc.join('L')}"/>` +
    angles.map((_, i) => line('link', P(chain[i]), P(chain[i + 1]))).join('') +
    chain.slice(1, -1).map((p) => `<circle class="joint" cx="${P(p)[0]}" cy="${P(p)[1]}" r="2.6"/>`).join('') +
    line('sum', [o, o], tip) +
    `<text class="sym" fill="var(--blue)" x="${P([c / 2, 0])[0]}" y="${o + (s < 0 ? -14 : 14)}">C</text>` +
    `<text class="sym" fill="var(--green)" x="${o + (c < 0 ? 14 : -14)}" y="${P([0, s / 2])[1]}">S</text>` +
    (Math.abs(d) > 0.3 ? `<text class="sym" fill="var(--accent-ink)" x="${mid[0]}" y="${mid[1]}">d</text>` : '');
  svg.setAttribute('aria-label', `转过 ${fixed(d)} 弧度，S 是 ${fixed(s)}，C 是 ${fixed(c)}`);
  knob.style.translate = `${tip[0]}px ${tip[1]}px`;
  [d, s, c].forEach((v, i) => { outs[i].textContent = fixed(v); });
}, 5);
const turn = (next, now) => { d = Math.max(-12.5, Math.min(12.5, next)); move({ d }, now); };
drag(knob, (x, y) => {
  const to = Math.atan2(size / 2 - y, x - size / 2) - base;
  turn(d + Math.atan2(Math.sin(to - d), Math.cos(to - d)), true);
}, (dx, dy) => turn(d + (dy - dx) * Math.PI / 36, true));
new ResizeObserver(([{ contentRect }]) => {
  size = contentRect.width;
  svg.setAttribute('viewBox', `0 0 ${size} ${size}`);
  move({}, true);
}).observe(svg);
arrive(() => turn(1.05));
</script>
```

写成式子就是：

$$
\begin{aligned}
S'&=S\cos d+C\sin d,\\
C'&=C\cos d-S\sin d.
\end{aligned}
$$

所以节点同时存 $S$ 和 $C$ 就够了，合并两个孩子时分别相加，连区间长度都不用管。

## 懒标记只记角度增量

转过 $d_1$ 再转过 $d_2$，等于一次转过 $d_1+d_2$，标记直接相加。

## 代码

```cpp
#include <cmath>

struct Node {
    double s = 0, c = 0;
    long long lazy = 0;
};

void apply(Node& node, long long d) {
    double sn = std::sin(d), cs = std::cos(d);
    double s = node.s, c = node.c;
    node.s = s * cs + c * sn;
    node.c = c * cs - s * sn;
    node.lazy += d;
}

Node merge(Node left, Node right) {
    return {left.s + right.s, left.c + right.c, 0};
}
```

算新的 `c` 时要用更新前的 $S$，所以先把两个旧值都存下来。累计的角度用 `long long`。

建树 $O(n)$，修改和查询都是 $O(\log n)$。

本文原发表于[洛谷专栏](https://www.luogu.com.cn/article/e0a4pppn)。
