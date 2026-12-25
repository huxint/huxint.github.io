---
title: "P3216 题解：数字拼接也能用矩阵快速幂"
description: "把 1 到 $n$ 拼起来再取模。$n$ 太大，就按位数分段用矩阵快速幂。"
pubDate: 2024-11-11T23:47:00+08:00
updatedDate: 2026-12-26
tags: ["题解", "矩阵快速幂", "C++"]
---

[题目链接](https://www.luogu.com.cn/problem/P3216)。把 $1,2,\ldots,n$ 依次拼成一个大数，求它模 $m$ 的余数。

拼上一个 $k$ 位数 $i$，就是原结果乘 $10^k$ 再加 $i$：

$$
a_i=10^k a_{i-1}+i.
$$

$n$ 最大到 $10^{18}$，逐个拼来不及，要用矩阵快速幂一次跳过一大段。

## 状态里为什么还要放当前数字

每次加上的 $i$ 自己也在变，只有 $a_i$ 推不出下一步。把当前数字和常数 $1$ 一起放进状态，“加一”也就能用矩阵表示了：

$$
\begin{pmatrix}a_{i-1}&i-1&1\end{pmatrix}
\underbrace{\begin{pmatrix}
10^k&0&0\\
1&1&0\\
1&1&1
\end{pmatrix}}_{T_k}
=\begin{pmatrix}a_i&i&1\end{pmatrix}.
$$

比如 123 后面拼上 4：

```render html
<style>
  .cat { max-width: 600px; margin-inline: auto; font: 16px/1.5 var(--font-mono); text-align: center; }
  .product { display: grid; grid-template-columns: minmax(0, 1.2fr) auto minmax(0, 1fr) auto minmax(0, 1.2fr); gap: 0 14px; align-items: center; }
  .product > span { color: var(--faint); font-family: var(--font-sans); }
  .vec, .mat { position: relative; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .vec > *, .mat > * { display: grid; place-items: center; height: 40px; }
  .mat { border-inline: 1px solid var(--rule-strong); }
  .mat::before, .new::before { content: ""; position: absolute; inset: 0 auto 0 0; width: calc(100% / 3); border-radius: 4px; background: var(--accent-soft); translate: calc(var(--j) * 100%) 0; transition: translate 360ms var(--ease-smooth); }
  .mat > * { position: relative; }
  .new button { position: relative; padding: 0; border: 0; background: none; cursor: pointer; transition: color var(--dur-base); }
  .new button:hover, .new button[aria-pressed="true"] { color: var(--accent-ink); }
  .cat output { display: block; margin-top: 18px; font-size: 14px; }
  @media (max-width: 480px) {
    .cat { font-size: 14px; }
    .product { gap: 0 8px; }
  }
</style>
<section class="cat" aria-label="结果的每一项，由左边的向量和矩阵里对应的一列相乘得到" style="--j: 0">
  <div class="product">
    <div class="vec"><b>123</b><b>3</b><b>1</b></div><span>×</span>
    <div class="mat"><i>10</i><i>0</i><i>0</i><i>1</i><i>1</i><i>0</i><i>1</i><i>1</i><i>1</i></div><span>=</span>
    <div class="vec new"><button type="button">1234</button><button type="button">4</button><button type="button">1</button></div>
  </div>
  <output aria-live="polite"></output>
</section>
<style>.cat :is(b, i) { font-style: normal; font-weight: 400; }</style>
<script>
const root = document.querySelector('.cat'), out = root.querySelector('output'), buttons = root.querySelectorAll('button');
const sums = ['123 × 10 + 3 × 1 + 1 × 1 = 1234', '123 × 0 + 3 × 1 + 1 × 1 = 4', '123 × 0 + 3 × 0 + 1 × 1 = 1'];
const pick = (j) => {
  root.style.setProperty('--j', j);
  out.textContent = sums[j];
  buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === j)));
};
buttons.forEach((b, j) => ['pointerenter', 'focus', 'click'].forEach((type) => b.addEventListener(type, () => pick(j))));
pick(0);
</script>
```

## 同一位数的数字，用同一个矩阵

位数不变，$T_k$ 就不变，连续拼 $t$ 个数等于右乘 $T_k^t$。比如拼到 13，是 9 个一位数加 4 个两位数：

$$
(0,0,1)\,T_1^9\,T_2^4.
$$

$k$ 位数这一段从 $10^{k-1}$ 到 $\min(n,10^k-1)$，按顺序一段段乘过去，最后状态的第一项就是答案。

## 代码

处理最后一段时，`lo * 10` 会到 $10^{19}$，超出有符号 64 位的范围，所以用无符号的。

```cpp
#include <algorithm>
#include <array>
#include <iostream>

using u64 = unsigned long long;
using Mat = std::array<std::array<long long, 3>, 3>;
long long mod;

Mat multiply(const Mat& a, const Mat& b) {
    Mat c{};
    for (int i = 0; i < 3; ++i)
        for (int j = 0; j < 3; ++j)
            for (int k = 0; k < 3; ++k)
                c[i][j] = (c[i][j] + a[i][k] * b[k][j]) % mod;
    return c;
}

Mat power(Mat a, u64 e) {
    Mat result{};
    for (int i = 0; i < 3; ++i) result[i][i] = 1;
    while (e) {
        if (e & 1) result = multiply(result, a);
        a = multiply(a, a);
        e >>= 1;
    }
    return result;
}

int main() {
    u64 n;
    std::cin >> n >> mod;
    Mat state{};
    state[0][2] = 1;
    for (u64 lo = 1; lo <= n; lo *= 10) {
        u64 hi = std::min(n, lo * 10 - 1);
        Mat t{{{{static_cast<long long>(lo * 10 % mod), 0, 0}},
               {{1, 1, 0}}, {{1, 1, 1}}}};
        state = multiply(state, power(t, hi - lo + 1));
    }
    std::cout << state[0][0] << '\n';
}
```

每段做一次快速幂，总时间 $O(\log^2 n)$。
