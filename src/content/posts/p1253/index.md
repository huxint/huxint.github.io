---
title: "P1253 题解：两种懒标记，顺序不能乱"
description: "区间赋值和区间加同时存在时，两种懒标记怎么合并。"
pubDate: 2024-10-25T17:54:00+08:00
updatedDate: 2026-12-26
tags: ["题解", "线段树", "C++"]
---

[题目链接](https://www.luogu.com.cn/problem/P1253)。维护一个数组，支持区间赋值、区间加和区间最大值。

一个节点可能先后收到赋值和加法，下传给孩子时，效果必须和按原来的顺序一次次执行一样。把两种操作都写成 $f(v)=av+b$ 就好处理了：加 $x$ 是 $(1,x)$，赋值为 $x$ 是 $(0,x)$，不修改是 $(1,0)$。

拿 2、4、7 三个数试试，同样两步，先后不同，结果也不同：

```render html
<style>
  .tag { max-width: 560px; margin-inline: auto; font-size: 13px; line-height: 1.5; }
  .tag svg { display: block; width: 100%; margin-top: 16px; }
  .row { stroke: var(--rule); }
  .way { stroke: var(--rule-strong); stroke-width: 1.5; }
  .way.top { stroke: var(--accent); stroke-width: 2; }
  .dot { fill: var(--muted); }
  .dot.top { fill: var(--accent); }
  .num { fill: var(--muted); stroke: var(--bg); stroke-width: 5px; paint-order: stroke; font: 14px var(--font-mono); text-anchor: middle; }
  .num.top { fill: var(--text); font-size: 17px; }
  .op { fill: var(--blue); font: 15px var(--font-mono); }
  .tag output { display: block; margin-top: 8px; color: var(--muted); text-align: center; }
  .tag output b { margin-left: 6px; color: var(--text); font: 14px var(--font-mono); }
</style>
<section class="tag" aria-label="赋值让三个数并到一处，加法让它们一起平移，先后顺序决定最后的值">
  <div class="seg" role="group" aria-label="先后顺序">
    <button type="button" aria-pressed="true">先赋值，再加</button>
    <button type="button" aria-pressed="false">先加，再赋值</button>
  </div>
  <svg role="img"></svg>
  <output aria-live="polite"></output>
</section>
<script>
const start = [2, 4, 7], ROWS = [22, 112, 202];
const orders = [{ p: [5, 5, 5], q: [8, 8, 8], swap: 0, tag: '(0, 8)' }, { p: [5, 7, 10], q: [5, 5, 5], swap: 1, tag: '(0, 5)' }];
const root = document.querySelector('.tag'), svg = root.querySelector('svg'), out = root.querySelector('output');
const buttons = root.querySelectorAll('button');
const flat = ({ p, q, swap }) => ({ p0: p[0], p1: p[1], p2: p[2], q0: q[0], q1: q[1], q2: q[2], swap });
let width = 0;
const move = glide(flat(orders[0]), (s) => {
  if (!width) return;
  const x = (v) => 62 + (v - 1) * (width - 62 - 34) / 9;
  const stages = [start, [s.p0, s.p1, s.p2], [s.q0, s.q1, s.q2]];
  const op = (text, slot) => `<text class="op" x="${Math.sin(Math.PI * s.swap) * (text[0] === '=' ? 0 : 34)}" y="${(ROWS[0] + ROWS[1]) / 2 + slot * (ROWS[1] - ROWS[0]) + 5}">${text}</text>`;
  svg.innerHTML = ROWS.map((y) => `<line class="row" x1="50" x2="${width}" y1="${y}" y2="${y}"/>`).join('') +
    [0, 1].flatMap((k) => start.map((_, i) => `<line class="way${i === 2 ? ' top' : ''}" x1="${x(stages[k][i])}" y1="${ROWS[k]}" x2="${x(stages[k + 1][i])}" y2="${ROWS[k + 1]}"/>`)).join('') +
    stages.flatMap((stage, k) => stage.map((v, i) => {
      const top = i === 2 ? ' top' : '';
      const right = top || k === 1;
      const label = top || stage[2] - v > 0.7 ? `<text class="num${top}" x="${x(v) + (right ? 17 : -14)}" y="${ROWS[k] - (k === 1 ? 6 : -5)}">${Math.round(v)}</text>` : '';
      return `<circle class="dot${top}" cx="${x(v)}" cy="${ROWS[k]}" r="${top ? 5 : 4}"/>${label}`;
    })).join('') + op('= 5', s.swap) + op('+ 3', 1 - s.swap);
});
function pick(i, now) {
  buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
  const [, , top] = orders[i].q;
  out.innerHTML = `两步合起来，(a, b) 是<b>${orders[i].tag}</b>`;
  svg.setAttribute('aria-label', `2、4、7 依次${i ? '加 3、赋值为 5' : '赋值为 5、加 3'}，最后都是 ${top}`);
  move(flat(orders[i]), now);
}
buttons.forEach((b, i) => b.addEventListener('click', () => pick(i)));
new ResizeObserver(([{ contentRect }]) => {
  width = contentRect.width;
  svg.setAttribute('viewBox', `0 0 ${width} 216`);
  move({}, true);
}).observe(svg);
pick(0, true);
</script>
```

赋值把所有数并到一处，之前的差别全丢了；加法只是整体平移。

## 标记合并就是函数复合

设旧标记为 $g(v)=a_gv+b_g$，新操作为 $f(v)=a_fv+b_f$，先旧后新：

$$
f(g(v))=(a_fa_g)v+(a_fb_g+b_f).
$$

新操作是赋值时 $a_f=0$，旧标记整个被抹掉；是加法时 $a_f=1$，只累加偏移。一个节点只需要存一对 $(a,b)$，不用再分两种懒标记去管谁先谁后。

## 为什么只维护最大值就够

$a$ 只会是 0 或 1，变换单调不减，原来最大的数变换后仍然最大，新的最大值就是 $a\cdot\max+b$。要是允许乘负数，还得同时维护最小值。

## 代码

下面是懒标记的部分。`compose(newer, older)` 表示先做 `older`，再做 `newer`。下传时把父节点的标记 `apply` 到两个孩子，再重置为 `(1, 0)`。

```cpp
#include <algorithm>

using i64 = long long;
struct Tag { i64 a = 1, b = 0; };
struct Node { i64 maximum; Tag lazy; };

Tag compose(Tag newer, Tag older) {
    return {newer.a * older.a, newer.a * older.b + newer.b};
}

void apply(Node& node, Tag tag) {
    node.maximum = tag.a * node.maximum + tag.b;
    node.lazy = compose(tag, node.lazy);
}

// 区间加 x：apply(node, {1, x});
// 区间赋值 x：apply(node, {0, x});
// 合并孩子：maximum = std::max(left.maximum, right.maximum);
```

建树 $O(n)$，修改和查询都是 $O(\log n)$。
