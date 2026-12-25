---
title: "美团笔试：两数乘积的最大因子数"
description: "10 道大模型题、1 道算法题、1 道 AI Coding。记录一下那道求两数乘积最大因子数的题。"
pubDate: 2026-10-14
updatedDate: 2026-12-26
tags: ["秋招", "面试复盘", "算法", "数论", "C++"]
---

这次美团笔试有 10 道大模型相关的题，一道算法题，还有一道 AI Coding。

算法题最后过了，但我一直觉得哪里写歪了：合并质数指数的时候多写了一些，居然也没挂。当时没来得及细想，回来补一下。

## 题意

给一个长度为 $n$ 的正整数数组 $a$，$n\le1000$，$a_i\le10^9$。选两个下标 $i,j$（可以相同），求 $a_ia_j$ 的因子个数的最大值。

## 乘积有多少个因子

把一个数分解成 $x=p_1^{e_1}p_2^{e_2}\cdots p_k^{e_k}$，它的因子就是每个质数各选一个指数，$p_t$ 可以选 $0$ 到 $e_t$，所以个数是

$$
d(x)=\prod_{t=1}^{k}(e_t+1).
$$

两个数相乘，相同质数的指数相加。设 $p$ 在两边的指数是 $\alpha_p$ 和 $\beta_p$，没有就算 $0$：

$$
d(a_ia_j)=\prod_{p\mid a_ia_j}(\alpha_p+\beta_p+1).
$$

以 $12\times18$ 为例，格子里是 216 的全部因子，蓝色的步子来自 12，绿色的来自 18：

```render html
<style>
  .dv { max-width: 420px; margin-inline: auto; text-align: center; }
  .dv p { display: flex; flex-wrap: wrap; justify-content: center; gap: 0 28px; margin: 0; font-size: 15px; }
  .a { color: var(--blue); } .b { color: var(--green); }
  .grid { display: grid; grid-template-columns: 52px repeat(4, minmax(0, 1fr)); margin: 10px 0 12px; }
  .grid > * { position: relative; display: grid; place-items: center; height: 46px; }
  .grid i { border-top: 1px solid var(--rule); font: normal 16px var(--font-mono); }
  .h { color: var(--muted); font-size: 14px; }
  .from-a::after, .from-b::after { content: ""; position: absolute; left: calc(50% + 15px); width: calc(100% - 30px); height: 2px; border-radius: 1px; background: var(--blue); }
  .from-b::after { background: var(--green); }
  .v::after { top: calc(50% + 14px); left: auto; width: 2px; height: calc(100% - 28px); }
</style>
<section class="dv" aria-label="216 的 16 个因子排成 4 行 4 列，行是 2 的指数，列是 3 的指数">
  <p><span class="a">$12 = 2^2 \times 3$</span><span class="b">$18 = 2 \times 3^2$</span></p>
  <div class="grid">
    <span></span><span class="h from-a">$3^0$</span><span class="h from-b">$3^1$</span><span class="h from-b">$3^2$</span><span class="h">$3^3$</span>
    <span class="h v from-a">$2^0$</span><i>1</i><i>3</i><i>9</i><i>27</i>
    <span class="h v from-a">$2^1$</span><i>2</i><i>6</i><i>18</i><i>54</i>
    <span class="h v from-b">$2^2$</span><i>4</i><i>12</i><i>36</i><i>108</i>
    <span class="h v">$2^3$</span><i>8</i><i>24</i><i>72</i><i>216</i>
  </div>
  <p>$(\htmlClass{a}{2} + \htmlClass{b}{1} + 1) \times (\htmlClass{a}{1} + \htmlClass{b}{2} + 1) = 16$</p>
</section>
```

## 先把每个数拆开

$n\le1000$，枚举所有数对没有问题，但不能每枚举一对就重新分解一次乘积，它最大有 $10^{18}$。原来的每个数最多 $10^9$，先各自分解好，之后只合并指数。

分解表按质数排序，用双指针合并，质数相同就把指数相加。前 9 个质数乘起来是 $223092870$，再乘 29 就超过 $10^9$ 了，所以一张表最多 9 项，合并一次最多扫 18 项。

## 代码

```cpp
#include <algorithm>
#include <cstdint>
#include <iostream>
#include <utility>
#include <vector>

using Factors = std::vector<std::pair<int, int>>;

Factors factorize(int x) {
    Factors factors;
    for (int p = 2; p * p <= x; ++p) {
        if (x % p != 0) {
            continue;
        }
        int k = 0;
        while (x % p == 0) {
            x /= p;
            ++k;
        }
        factors.emplace_back(p, k);
    }
    if (x > 1) {
        factors.emplace_back(x, 1);
    }
    return factors;
}

int main() {
    int n;
    std::cin >> n;
    std::vector<Factors> factors(n);
    for (int i = 0; i < n; ++i) {
        int x;
        std::cin >> x;
        factors[i] = factorize(x);
    }

    auto merge = [](const Factors &lhs, const Factors &rhs) -> std::int64_t {
        std::size_t i = 0, j = 0;
        std::int64_t count = 1;
        while (i < lhs.size() && j < rhs.size()) {
            if (lhs[i].first == rhs[j].first) {
                count *= lhs[i].second + rhs[j].second + 1;
                ++i;
                ++j;
            } else if (lhs[i].first < rhs[j].first) {
                count *= lhs[i].second + 1;
                ++i;
            } else {
                count *= rhs[j].second + 1;
                ++j;
            }
        }
        while (i < lhs.size()) {
            count *= lhs[i++].second + 1;
        }
        while (j < rhs.size()) {
            count *= rhs[j++].second + 1;
        }
        return count;
    };

    std::int64_t ans = 0;
    for (int i = 0; i < n; ++i) {
        for (int j = i; j < n; ++j) {
            ans = std::max(ans, merge(factors[i], factors[j]));
        }
    }
    std::cout << ans << '\n';
}
```

试除会把小的质因子除干净，循环结束后如果还剩 $x>1$，它一定是质数。$x=1$ 时分解表是空的，计数从 1 开始，正好是 $d(1)=1$。

## 复杂度

设 $A=\max a_i$，每个数最多 $k$ 种质因子。分解是 $O(n\sqrt A)$，枚举并合并是 $O(n^2k)$，空间 $O(nk)$。这里 $\sqrt A\le31623$，$k\le9$，完全够用。
