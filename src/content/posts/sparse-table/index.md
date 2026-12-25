---
title: "ST 表：$O(1)$ 查区间最值"
description: "静态数组反复查区间最值，预处理之后，每次只要拿两段一拼。"
pubDate: 2025-02-17T22:29:00+08:00
updatedDate: 2026-12-26
tags: ["数据结构", "模板", "C++"]
---

数组不会修改，只反复查询某一段的最小值。ST 表先算好所有长度为 $1,2,4,8,\ldots$ 的区间，每次查询取其中两段就够了。

## 先把短区间拼成长区间

记 $\text{st}[k][i]$ 为从 $i$ 开始、长度为 $2^k$ 的区间最小值，下标从 0 开始。第 0 层就是原数组，往上每一层由前一层相邻的两段合并得到：

$$
\text{st}[k][i]=\min\bigl(\text{st}[k-1][i],\text{st}[k-1][i+2^{k-1}]\bigr).
$$

一共 $O(\log n)$ 层，预处理的时间和空间都是 $O(n\log n)$。

## 查询为什么可以重叠

查询 $[l,r]$ 时，取 $k=\lfloor\log_2(r-l+1)\rfloor$，$2^k$ 就是不超过区间长度的最大二次幂。两段长度都是 $2^k$，一段贴着左端点，一段贴着右端点：

```render html
<style>
  .st { max-width: 600px; margin-inline: auto; }
  .stage { position: relative; }
  .stage svg { display: block; width: 100%; }
  .span { stroke: var(--text); stroke-width: 2; }
  .v { fill: var(--faint); font: 21px var(--font-mono); text-anchor: middle; transition: fill var(--dur-base); }
  .v.on { fill: var(--text); }
  .n { fill: var(--faint); font: 12px var(--font-mono); text-anchor: middle; }
  rect.a { fill: color-mix(in srgb, var(--blue) 20%, transparent); }
  rect.b { fill: color-mix(in srgb, var(--green) 22%, transparent); }
  text.a, text.b { font: 600 14px var(--font-mono); text-anchor: middle; dominant-baseline: central; }
  text.a { fill: var(--blue); } text.b { fill: var(--green); }
  .st output { display: block; margin-top: 10px; font: 14px/1.6 var(--font-mono); text-align: center; }
  .st output .a { color: var(--blue); } .st output .b { color: var(--green); }
</style>
<section class="st" aria-label="查询区间由两段长度为二次幂的区间盖住，中间可以重叠">
  <div class="stage">
    <svg role="img" aria-label="数组 3 1 4 1 5 9 2 6"></svg>
    <button type="button" class="knob" aria-label="左端点"></button>
    <button type="button" class="knob" aria-label="右端点"></button>
  </div>
  <output aria-live="polite"></output>
</section>
<script>
const values = [3, 1, 4, 1, 5, 9, 2, 6], PAD = 18, LINE = 16;
const root = document.querySelector('.st'), svg = root.querySelector('svg'), out = root.querySelector('output');
const [left, right] = root.querySelectorAll('.knob');
const add = (tag, name, text = '', y = 0) => {
  const el = svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', tag));
  el.setAttribute('class', name);
  el.setAttribute('y', y);
  el.textContent = text;
  return el;
};
const set = (el, attrs) => { for (const name in attrs) el.setAttribute(name, attrs[name]); };
const span = add('line', 'span'), cells = values.map((v, i) => [add('text', 'v', v, 62), add('text', 'n', i, 84)]);
const bars = [add('rect', 'a', '', 100), add('rect', 'b', '', 130)], mins = [add('text', 'a', '', 112), add('text', 'b', '', 142)];
bars.forEach((bar) => set(bar, { height: 24, rx: 4 }));
let l = 1, r = 6, cell = 0;
const x = (at) => PAD + at * cell;

const move = glide({ l, r: r + 1, size: 4 }, ({ l, r, size }) => {
  set(span, { x1: x(l), x2: x(r), y1: LINE, y2: LINE });
  left.style.translate = `${x(l)}px ${LINE}px`;
  right.style.translate = `${x(r)}px ${LINE}px`;
  [l, r - size].forEach((at, i) => {
    set(bars[i], { x: x(at) + 2, width: Math.max(0, size * cell - 4) });
    set(mins[i], { x: x(at + size / 2) });
  });
});
function update(now) {
  const k = Math.floor(Math.log2(r - l + 1)), size = 2 ** k, from = r + 1 - size;
  const least = [l, from].map((at) => Math.min(...values.slice(at, at + size)));
  least.forEach((v, i) => { mins[i].textContent = v; });
  cells.forEach(([v], i) => v.classList.toggle('on', i >= l && i <= r));
  out.innerHTML = `min(<span class="a">st[${k}][${l}]</span>, <span class="b">st[${k}][${from}]</span>) = ${Math.min(...least)}`;
  move({ l, r: r + 1, size }, now);
}
const setL = (at) => { l = Math.max(0, Math.min(r, at)); update(); };
const setR = (at) => { r = Math.max(l, Math.min(values.length - 1, at)); update(); };
drag(left, (px) => setL(Math.round((px - PAD) / cell)), (dx) => setL(l + dx));
drag(right, (px) => setR(Math.round((px - PAD) / cell) - 1), (dx) => setR(r + dx));
new ResizeObserver(([{ contentRect: { width } }]) => {
  cell = (width - PAD * 2) / values.length;
  svg.setAttribute('viewBox', `0 0 ${width} 156`);
  cells.forEach((pair, i) => pair.forEach((el) => set(el, { x: x(i + 0.5) })));
  update(true);
}).observe(svg);
</script>
```

$$
\min\bigl(\text{st}[k][l],\text{st}[k][r-2^k+1]\bigr).
$$

中间重叠的数算了两遍，但对最小值来说，同一个数多算几遍结果都一样。这叫**幂等**，最大值、GCD、按位与、按位或也都满足。求和不行，重叠的部分会加两次。

数组要是还会修改，就该换线段树了。

## 代码

`bit_width(len) - 1` 就是 $\lfloor\log_2\text{len}\rfloor$，不用担心浮点误差，需要 C++20。数组不能为空，查询是闭区间。

```cpp
#include <algorithm>
#include <bit>
#include <vector>

template <class T, class Op>
class SparseTable {
    std::vector<std::vector<T>> st;
    Op op;

public:
    SparseTable(const std::vector<T>& a, Op combine) : op(combine) {
        int n = a.size();
        int levels = std::bit_width(static_cast<unsigned>(n));
        st.resize(levels);
        st[0] = a;
        for (int k = 1; k < levels; ++k) {
            int len = 1 << k, half = len / 2;
            st[k].resize(n - len + 1);
            for (int i = 0; i + len <= n; ++i) {
                st[k][i] = op(st[k - 1][i], st[k - 1][i + half]);
            }
        }
    }

    T query(int l, int r) const {
        unsigned len = r - l + 1;
        int k = std::bit_width(len) - 1;
        return op(st[k][l], st[k][r - (1 << k) + 1]);
    }
};

// 用法：
// std::vector<int> a{3, 1, 4, 1, 5, 9, 2, 6};
// SparseTable st(a, [](int x, int y) { return std::min(x, y); });
// st.query(1, 6) == 1;
```

查询 $O(1)$。
