---
title: "Miller–Rabin 素性测试"
description: '试除到 $\sqrt n$ 判断质数，数一大就太慢了。Miller–Rabin 只要几次快速幂。'
pubDate: 2026-09-06T09:00:00+08:00
updatedDate: 2026-12-26
tags: ["算法", "数论", "C++"]
---

判断一个 64 位整数是不是质数，试除要一直除到 $\sqrt n$，太慢。Miller–Rabin 不找因子，只做幂运算：质数算出来的结果有固定的规律，只要有一次对不上，就能断定它是合数。

## 从费马小定理开始

如果 $p$ 是质数，$a$ 不是 $p$ 的倍数，那么

$$
a^{p-1}\equiv1\pmod p.
$$

算出来不是 1，一定是合数。算出来是 1，却不一定是质数：

$$
561=3\times11\times17,\qquad 2^{560}\equiv1\pmod{561}.
$$

## 看看平方是怎么走到 1 的

模质数 $p$ 时，$x^2\equiv1$ 只有 $x\equiv\pm1$ 两个解，因为 $p$ 整除 $(x-1)(x+1)$，就必然整除其中一个。所以，如果一个数不是 $\pm1$，平方后却变成了 1，模数一定是合数。

把 $n-1$ 里的因子 2 全部提出来，写成 $d\cdot2^s$，$d$ 是奇数。先算 $a^d\bmod n$，再一次次平方，平方 $s$ 次就是 $a^{n-1}$。如果 $n$ 是质数，这串数要么开头就是 1，要么途中经过 $-1$，也就是 $n-1$。

下面取 $a=2$，横线两端是 $1$ 和 $-1$：

```render html
<style>
  .mr { max-width: 600px; margin-inline: auto; font-size: 14px; line-height: 1.7; }
  .mr .seg button { font: 15px var(--font-mono); }
  .mr svg { display: block; width: 100%; margin-top: 6px; }
  .axis { stroke: var(--rule-strong); }
  .end { fill: var(--faint); font: 14px var(--font-mono); text-anchor: middle; }
  .num { fill: var(--text); font: 15px var(--font-mono); text-anchor: middle; }
  .dot { fill: var(--text); }
  .hop { fill: none; stroke: var(--muted); stroke-width: 1.6; stroke-dasharray: 1; }
  .head { fill: var(--muted); }
  .last { fill: var(--accent); }
  .hop.last { fill: none; stroke: var(--accent); stroke-width: 2; }
  .go .hop { animation: hop 460ms var(--ease-smooth) calc(var(--i) * 460ms) backwards; }
  .go :is(.dot, .num, .head) { animation: show 200ms ease calc(var(--i) * 460ms) backwards; }
  svg:not(.go) :is(.hop, .dot, .num, .head) { opacity: 0; }
  @keyframes hop { from { stroke-dashoffset: 1; } }
  @keyframes show { from { opacity: 0; } }
  .mr p { margin: 4px 0 0; text-align: center; }
  .mr p b { margin-right: 10px; color: var(--accent-ink); font-weight: 600; }
</style>
<section class="mr" aria-label="反复平方取模，看是从哪里走到 1 的">
  <div class="seg" role="group" aria-label="被检查的数">
    <button type="button" data-n="561" aria-pressed="true">561</button>
    <button type="button" data-n="17" aria-pressed="false">17</button>
    <button type="button" data-n="2047" aria-pressed="false">2047</button>
  </div>
  <svg role="img"></svg>
  <p data-for="561">$560 = 35 \times 2^4$，从 $2^{35}$ 开始<br><b>合数</b>$67 \ne \pm 1$，平方却是 $1$</p>
  <p data-for="17" hidden>$16 = 1 \times 2^4$，从 $2^1$ 开始<br><b>通过</b>走到了 $-1$</p>
  <p data-for="2047" hidden>$2046 = 1023 \times 2$，从 $2^{1023}$ 开始<br><b>通过</b>开头就是 $1$，可是 $2047 = 23 \times 89$</p>
</section>
<script>
const root = document.querySelector('.mr'), svg = root.querySelector('svg'), buttons = root.querySelectorAll('button');
const Y = 92, PAD = 22;
let n = 561, width = 0;
function chainOf(n) {
  let d = n - 1, s = 0, x = 1;
  while (d % 2 === 0) { d /= 2; s++; }
  for (let i = 0; i < d; i++) x = x * 2 % n;
  const chain = [x];
  while (--s > 0 && x !== 1 && x !== n - 1) chain.push(x = x * x % n);
  return chain;
}
function draw() {
  const chain = chainOf(n), x = (v) => PAD + (v - 1) / (n - 2) * (width - PAD * 2);
  const hops = chain.slice(1).map((v, i) => {
    const from = x(chain[i]), to = x(v), mid = (from + to) / 2, top = Y - 30 - Math.abs(to - from) * 0.42;
    const len = Math.hypot(to - mid, Y - top), ux = (to - mid) / len, uy = (Y - top) / len;
    const tx = to - ux * 7, ty = Y - uy * 7, last = i === chain.length - 2 ? ' last' : '';
    return `<path class="hop${last}" style="--i: ${i}" pathLength="1" d="M${from} ${Y - 6}Q${mid} ${top} ${tx - ux * 5} ${ty - uy * 5}"/>` +
      `<polygon class="head${last}" style="--i: ${i + 0.8}" points="${tx},${ty} ${tx - ux * 9 - uy * 4},${ty - uy * 9 + ux * 4} ${tx - ux * 9 + uy * 4},${ty - uy * 9 - ux * 4}"/>`;
  });
  svg.innerHTML = `<line class="axis" x1="${PAD}" x2="${width - PAD}" y1="${Y}" y2="${Y}"/>` +
    `<text class="end" x="${PAD}" y="${Y + 26}">1</text><text class="end" x="${width - PAD}" y="${Y + 26}">−1</text>` + hops.join('') +
    chain.map((v, i) => {
      const last = i === chain.length - 1 ? ' last' : '', end = v === 1 || v === n - 1;
      return `<circle class="dot${last}" style="--i: ${i}" cx="${x(v)}" cy="${Y}" r="4.5"/>` + (end ? '' : `<text class="num" style="--i: ${i}" x="${x(v)}" y="${Y + 26}">${v}</text>`);
    }).join('');
  svg.setAttribute('aria-label', `模 ${n}：${chain.join('，')}`);
}
buttons.forEach((b) => b.addEventListener('click', () => {
  n = Number(b.dataset.n);
  buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === b)));
  root.querySelectorAll('[data-for]').forEach((p) => { p.hidden = Number(p.dataset.for) !== n; });
  draw();
}));
new ResizeObserver(([{ contentRect }]) => {
  if (contentRect.width === width) return;
  width = contentRect.width;
  svg.setAttribute('viewBox', `0 0 ${width} 126`);
  draw();
}).observe(svg);
arrive(() => svg.classList.add('go'));
</script>
```

561 过得了费马小定理，却在这里露了馅。2047 则两关都过了，所以只查一个基底还不能下结论。

## 多换几个基底

一个合数能骗过某个基底，很难同时骗过好几个。对 $n<2^{64}$，已经验证过下面这七个基底不会漏掉任何合数：

$$
\{2,325,9375,28178,450775,9780504,1795265022\}.
$$

更大的整数不能直接套用这个结论。

## 代码

两个 64 位数相乘会溢出，先用 `__uint128_t` 接住再取模，GCC 和 Clang 都支持。按 C++20 编译。

```cpp
#include <array>
#include <bit>
#include <cstdint>
#include <iostream>

using u64 = std::uint64_t;
using u128 = __uint128_t;

u64 multiplyMod(u64 lhs, u64 rhs, u64 modulus) {
    return static_cast<u64>(static_cast<u128>(lhs) * rhs % modulus);
}

u64 powerMod(u64 base, u64 exponent, u64 modulus) {
    u64 result = 1;
    while (exponent != 0) {
        if (exponent & 1) {
            result = multiplyMod(result, base, modulus);
        }
        base = multiplyMod(base, base, modulus);
        exponent >>= 1;
    }
    return result;
}

bool isPrime(u64 n) {
    if (n < 2) return false;
    if (n % 2 == 0) return n == 2;

    const int s = std::countr_zero(n - 1);
    const u64 d = (n - 1) >> s;
    constexpr std::array<u64, 7> bases{
        2, 325, 9375, 28178, 450775, 9780504, 1795265022
    };

    for (u64 base : bases) {
        base %= n;
        if (base == 0) continue;

        u64 x = powerMod(base, d, n);
        if (x == 1 || x == n - 1) continue;

        bool passed = false;
        for (int r = 1; r < s; ++r) {
            x = multiplyMod(x, x, n);
            if (x == n - 1) {
                passed = true;
                break;
            }
            if (x == 1) return false;
        }
        if (!passed) return false;
    }
    return true;
}

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);
    for (u64 n; std::cin >> n;) {
        std::cout << (isPrime(n) ? "Prime" : "Composite") << '\n';
    }
}
```

基底个数固定，每个基底做一次快速幂，时间 $O(\log n)$。

## 参考

- [CP-Algorithms：Primality tests](https://cp-algorithms.com/algebra/primality_tests.html)
- [Miller–Rabin 基底记录](https://miller-rabin.appspot.com/)
- [CompetitiveProgramming / MillerRabin.hpp](https://github.com/huxint/CompetitiveProgramming/blob/dabd8d624388ac5c5d685483f11f6d55b75c83f3/Math/MillerRabin.hpp)
