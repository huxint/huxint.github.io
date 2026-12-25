---
title: "Pollard–Rho 质因数分解"
description: "大数分解质因数，试除太慢。Pollard–Rho 用随机序列的碰撞找因子，判素数交给 Miller–Rabin。"
pubDate: 2024-08-28T18:36:00+08:00
updatedDate: 2026-12-26
tags: ["算法", "数论", "模板", "C++"]
---

分解一个 64 位整数，试除到 $\sqrt n$ 太慢。Pollard–Rho 先找出任意一个因子，把数拆成两半，再对两半继续拆，直到剩下的都是质数。

## 不知道因子，怎么找到它

从某个数出发，反复平方再加上常数 $c$，得到一串看起来随机的数：

$$
x_{i+1}=(x_i^2+c)\bmod n.
$$

设 $p$ 是 $n$ 的一个质因子。如果其中两个数模 $p$ 相等，它们的差就是 $p$ 的倍数，和 $n$ 求一次 GCD 就能把因子取出来：

$$
g=\gcd(|x_i-x_j|,n).
$$

比如 $n=91$，$c=1$，从 2 出发得到 2、5、26。后两个的差是 21，$\gcd(21,91)=7$，因子就有了，而我们并不需要提前知道 7。

模 $p$ 只有 $p$ 种余数，按生日悖论估计，大约 $\sqrt p$ 步就会撞上一次，比整串数模 $n$ 重复要早得多。

## 为什么用快慢指针

每来一个新数都和前面所有数比一遍，又太慢了。好在下一个数只由当前的数决定，模 $p$ 的余数一旦重复，后面就会一直绕圈，画出来像字母 ρ。慢指针每轮走一步，快指针走两步，进了圈迟早会相遇：

```render html title="$n=2911=41\times71$，$c=3$。圆圈里是模 41 的余数，算法自己看不到"
<style>
  .rho { max-width: 560px; margin-inline: auto; font-size: 13px; line-height: 1.5; }
  .rho svg { display: block; width: 100%; }
  .path { fill: none; stroke: var(--rule-strong); stroke-width: 1.5; }
  .node { fill: var(--bg); stroke: var(--rule-strong); stroke-width: 1.5; }
  .num { fill: var(--text); font: 13px var(--font-mono); text-anchor: middle; dominant-baseline: central; }
  .slow, .fast { fill: none; stroke-width: 3; }
  .slow { stroke: var(--blue); } .fast { stroke: var(--accent); }
  .now { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 2px 20px; margin-top: 12px; min-height: 22px; font: 14px var(--font-mono); }
  .now .x { color: var(--blue); } .now .y { color: var(--accent-ink); }
  .now .found { font-weight: 600; }
  .now small { color: var(--muted); font: 13px var(--font-sans); }
</style>
<section class="rho" aria-label="慢指针走一步，快指针走两步，第 8 轮在圈里相遇，GCD 得到因子 41">
  <svg role="img" aria-label="模 41 的余数先走 4 步，再进入长度为 8 的圈"></svg>
  <div class="now"><output></output><small></small></div>
  <div class="timeline" data-ms="7200" data-auto>
    <button type="button" class="play" aria-label="播放"></button>
    <input type="range" min="0" max="8" step="any" value="8" aria-label="走了几轮" />
  </div>
</section>
<script>
const N = 2911, P = 41, TAIL = 4, LOOP = 8, R = 13;
const next = (v) => (v * v + 3) % N, gcd = (a, b) => (b ? gcd(b, a % b) : a);
const seq = [2];
while (seq.length <= 16) seq.push(next(seq.at(-1)));
const root = document.querySelector('.rho'), svg = root.querySelector('svg'), range = root.querySelector('input');
const out = root.querySelector('output'), round = root.querySelector('small');
let width = 0, rings = [];

let cx, cy, big;
const onLoop = (s) => { const a = (145 + s * 360 / LOOP) * Math.PI / 180; return [cx + big * Math.cos(a), cy + big * Math.sin(a)]; };
function place(s) {
  if (s >= TAIL) return onLoop(s - TAIL);
  const [x, y] = onLoop(0), t = s / TAIL;
  return [22 + (x - 22) * t, cy + big + (y - cy - big) * t * t];
}
function build() {
  big = Math.min(104, width * 0.27);
  cx = width - big - 24;
  cy = big + 24;
  const tail = Array.from({ length: 41 }, (_, i) => place(i / 10).join(' '));
  svg.setAttribute('viewBox', `0 0 ${width} ${2 * big + 48}`);
  svg.innerHTML = `<circle class="path" cx="${cx}" cy="${cy}" r="${big}"/><path class="path" d="M${tail.join('L')}"/>` +
    Array.from({ length: TAIL + LOOP }, (_, i) => { const [x, y] = place(i); return `<circle class="node" cx="${x}" cy="${y}" r="${R}"/><text class="num" x="${x}" y="${y}">${seq[i] % P}</text>`; }).join('') +
    `<circle class="fast" r="${R + 6}"/><circle class="slow" r="${R + 2}"/>`;
  rings = [svg.querySelector('.slow'), svg.querySelector('.fast')];
  draw();
}
function draw() {
  const t = Number(range.value), k = Math.floor(t + 1e-6);
  // 每轮先停一会儿，再走
  const hop = Math.max(0, (t - k - 0.4) / 0.6), at = k + hop * hop * (3 - 2 * hop);
  rings.forEach((ring, i) => { const [x, y] = place(at * (i + 1)); ring.setAttribute('cx', x); ring.setAttribute('cy', y); });
  const x = seq[k], y = seq[2 * k], g = gcd(Math.abs(x - y), N);
  round.textContent = k ? `第 ${k} 轮` : '出发';
  out.innerHTML = k ? `gcd(|<span class="x">${x}</span> − <span class="y">${y}</span>|, ${N}) = <span class="${g > 1 ? 'found' : ''}">${g}</span>` : `<span class="x">${x}</span> <span class="y">${y}</span>`;
}
range.addEventListener('input', draw);
new ResizeObserver(([{ contentRect }]) => {
  if (contentRect.width !== width) { width = contentRect.width; build(); }
}).observe(svg);
</script>
```

GCD 有三种结果：

- $g=1$，还没撞上，继续走。
- $1<g<n$，找到了一个因子。
- $g=n$，所有质因子同时撞上了，没能拆开。换个起点和 $c$ 重来。

## 拼成完整的质因数分解

是质数就记下来，不是就用 Rho 拆成两半分别处理，最后排个序。质数用 Miller–Rabin 判断，对 64 位整数取固定的七个基底就不会误判。

`next` 里的乘法和加法要一起放在 128 位里算。如果先把乘积取模再加 `c`，接近上界时 64 位还是会溢出。按 C++20 编译。

```cpp
#include <array>
#include <bit>
#include <cstdint>
#include <algorithm>
#include <iostream>
#include <numeric>
#include <random>
#include <vector>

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

std::mt19937_64 rng(std::random_device{}());

u64 rho(u64 n) { // n 是合数
    if (n % 2 == 0) return 2;
    std::uniform_int_distribution<u64> pick(1, n - 1);
    while (true) {
        u64 c = pick(rng), x = pick(rng), y = x, g = 1;
        auto next = [&](u64 v) -> u64 {
            return (static_cast<u128>(v) * v + c) % n;
        };
        while (g == 1) {
            x = next(x);
            y = next(next(y));
            g = std::gcd(x > y ? x - y : y - x, n);
        }
        if (g != n) return g;
    }
}

void split(u64 n, std::vector<u64>& factors) {
    if (n == 1) return;
    if (isPrime(n)) {
        factors.push_back(n);
        return;
    }
    u64 g = rho(n);
    split(g, factors);
    split(n / g, factors);
}

int main() {
    for (u64 n; std::cin >> n;) {
        std::vector<u64> factors;
        split(n, factors);
        std::sort(factors.begin(), factors.end());
        for (u64 p : factors) std::cout << p << ' ';
        std::cout << '\n';
    }
}
```

输入 `360`，输出 `2 2 2 3 3 5`。

## 参考

- [CP-Algorithms：Integer factorization](https://cp-algorithms.com/algebra/factorization.html#pollards-rho-algorithm)
