---
title: "9 月秋招总结"
description: "9 月秋招基本没有收获：1 个小厂面试，2 个笔试，其他基本全是测评。趁着还记得，记录一下。"
pubDate: 2026-09-30
updatedDate: 2026-12-26
tags: ["秋招", "面试复盘", "并查集", "模拟"]
---

明天就是国庆节了，9 月秋招基本没有收获，1 个小厂面试，2 个笔试，其他基本全是测评。

趁着还有印象，记录一下这个月的面试和笔试。

## 面试

第一个问的是实习公司的业务。面试官让我讲怎么提升检索效率、怎么优化项目性能。我答得不太顺，很多地方只能凭印象说，回头想想还是准备得不够。

## 并查集

一个笔试是并查集的算法题，题意大概是：给定三角形的索引数组，如果两个三角形共享一条边，就归到同一个集合里，求最大的一个集合。

这题写得挺慢。最后是做出来了，但并查集写得很含糊，能感觉到自己手生了。

### 解题思路

把每个三角形看成并查集中的一个节点，共边时合并，集合大小就是其中三角形的数量。A 和 B 共边、B 和 C 共边，A 和 C 就在同一个集合里。只共享一个顶点不算。

```render html
<style>
  .tri { max-width: 560px; margin-inline: auto; font-size: 14px; }
  .tri svg { display: block; width: 100%; margin-top: 14px; }
  .face { stroke: var(--rule-strong); fill: color-mix(in srgb, var(--blue) calc(var(--in, 1) * 15%), transparent); }
  .shared { stroke: var(--blue); stroke-width: 3.5; stroke-linecap: round; }
  .corner { fill: var(--muted); }
  .face-name { fill: var(--text); font-size: 18px; text-anchor: middle; dominant-baseline: central; }
  .tri output { display: block; margin-top: 8px; color: var(--muted); text-align: center; }
</style>
<section class="tri" aria-label="A、B、C 依次共边，连成一个集合；D 只有和它们共边时才算进来">
  <div class="seg" role="group" aria-label="D 和其他三角形的关系">
    <button type="button" aria-pressed="true">D 共一个顶点</button>
    <button type="button" aria-pressed="false">D 共一条边</button>
    <button type="button" aria-pressed="false">D 分开</button>
  </div>
  <svg role="img"></svg>
  <output aria-live="polite"></output>
</section>
<script>
const P = [[0, 200], [150, 200], [70, 80], [230, 120], [200, 0]];
const spots = [[[230, 120], [288, 12], [362, 104]], [[230, 120], [200, 0], [338, 46]], [[264, 142], [322, 34], [396, 126]]];
const flat = (d) => Object.fromEntries(d.flat().map((v, i) => [`v${i}`, v]));
const root = document.querySelector('.tri'), svg = root.querySelector('svg'), out = root.querySelector('output');
const buttons = root.querySelectorAll('button');
let k = 1;
const move = glide({ ...flat(spots[0]), joined: 0 }, (s) => {
  const X = (x) => 10 + x * k, Y = (y) => 10 + y * k;
  const face = (points, name, inside) => {
    const [cx, cy] = [0, 1].map((axis) => points.reduce((sum, p) => sum + p[axis], 0) / 3);
    return `<polygon class="face" style="--in: ${inside}" points="${points.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')}"/><text class="face-name" x="${X(cx)}" y="${Y(cy)}">${name}</text>`;
  };
  const edge = ([a, b], opacity = 1) => `<line class="shared" opacity="${opacity}" x1="${X(P[a][0])}" y1="${Y(P[a][1])}" x2="${X(P[b][0])}" y2="${Y(P[b][1])}"/>`;
  svg.innerHTML = face([P[0], P[1], P[2]], 'A', 1) + face([P[2], P[1], P[3]], 'B', 1) + face([P[2], P[3], P[4]], 'C', 1) +
    face([[s.v0, s.v1], [s.v2, s.v3], [s.v4, s.v5]], 'D', s.joined) +
    edge([1, 2]) + edge([2, 3]) + edge([3, 4], Math.max(0, s.joined * 2 - 1)) +
    P.map(([x, y]) => `<circle class="corner" cx="${X(x)}" cy="${Y(y)}" r="3"/>`).join('');
}, 10);
function pick(i, now) {
  buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
  out.textContent = `最大的集合有 ${i === 1 ? 4 : 3} 个三角形`;
  move({ ...flat(spots[i]), joined: Number(i === 1) }, now);
}
buttons.forEach((b, i) => b.addEventListener('click', () => pick(i)));
new ResizeObserver(([{ contentRect: { width } }]) => {
  k = (width - 20) / 400;
  svg.setAttribute('viewBox', `0 0 ${width} ${200 * k + 20}`);
  move({}, true);
}).observe(svg);
pick(0, true);
</script>
```

用一个映射记录每条边第一次出现在哪个三角形中。对于三角形 `(a, b, c)`，依次处理 `(a, b)`、`(b, c)`、`(c, a)` 三条边：

1. 把边的两个端点按大小排序，统一 `(a, b)` 和 `(b, a)` 的表示。
2. 如果这条边第一次出现，就记录当前三角形编号。
3. 否则，把当前三角形与记录的三角形合并，更新集合大小。

同一条边可能被好几个三角形共用，但没必要两两合并，都跟第一次记录的那个合并就行了。

### 代码

代码就是按这个思路写的：先读三角形数量 `n`，再读 `n` 行，每行三个顶点。

<details>
<summary>并查集实现</summary>

```cpp
#include <algorithm>
#include <array>
#include <iostream>
#include <map>
#include <numeric>
#include <vector>

std::vector<int> fa, sz;

int find(int x) {
    return fa[x] == x ? x : fa[x] = find(fa[x]);
}

void merge(int x, int y) {
    x = find(x);
    y = find(y);
    if (x == y) return;
    if (sz[x] < sz[y]) std::swap(x, y);
    fa[y] = x;
    sz[x] += sz[y];
}

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int n;
    std::cin >> n;
    fa.resize(n + 1);
    std::iota(fa.begin(), fa.end(), 0);
    sz.assign(n + 1, 1);

    std::map<std::pair<int, int>, int> owner;
    for (int i = 1; i <= n; ++i) {
        std::array<int, 3> a;
        std::cin >> a[0] >> a[1] >> a[2];
        for (int k = 0; k < 3; ++k) {
            int u = a[k], v = a[(k + 1) % 3];
            if (u > v) std::swap(u, v);

            auto it = owner.find({u, v});
            if (it == owner.end()) {
                owner[{u, v}] = i;
            } else {
                merge(i, it->second);
            }
        }
    }

    int ans = 0;
    for (int i = 1; i <= n; ++i) {
        if (fa[i] == i) ans = std::max(ans, sz[i]);
    }
    std::cout << ans << '\n';
}
```

</details>

设三角形数量为 $N$。这份代码用 `std::map` 存边，时间复杂度为 $O(N\log N)$，空间复杂度为 $O(N)$。如果改用哈希表，配合路径压缩和按大小合并，期望时间复杂度可以做到 $O(N\alpha(N))$。

## 模拟题

一个笔试是单纯的模拟题，没写出来，卡住了思路。

### 题目在说什么

- 有 `m` 台设备，每台设备有一个类型（0、1、2 三种之一）。
- 有 `n` 个任务，每个任务包含：
  - `t`：到达时间
  - `c`：所需设备类型
  - `d`：执行所需时长
  - `p`：优先级（数值越小优先级越高）
  - `idx`：输入顺序编号
- 任务只能分配到对应类型的设备上执行，且不可抢占。
- 调度规则：
  - 当某台设备空闲时，从**所有已到达但尚未开始执行**的同类型任务中，选择**优先级最高**（`p` 最小）的任务执行。
  - 若优先级相同，选择**到达时间最早**（`t` 最小）的任务。
  - 若到达时间也相同，选择**输入顺序最靠前**（`idx` 最小）的任务。
- 设备空闲时，若没有已到达的同类型待执行任务，则空闲等待；任务到达后立即参与竞争。
- 要求输出每个任务的**开始时间**和**结束时间**。

### 我当时错在哪

我当时想的是：把任务按某个顺序排好，再依次塞给机器。这就错了。实际会有很多任务已经到达，但设备还在忙，它们只能先等着，等设备空下来再一起比较优先级。

### 手算一遍

只有一台 0 型设备，三个任务都需要这种设备：

| 任务 | `idx` | 到达时间 `t` | 执行时长 `d` | 优先级 `p` |
| --- | --- | --- | --- | --- |
| A | 0 | 0 | 5 | 3 |
| B | 1 | 1 | 2 | 2 |
| C | 2 | 2 | 1 | 1 |

时刻 0 只有 A 到达，立即执行，到 5 结束。B 和 C 到达时设备正忙，又不能抢占，只能等着。时刻 5 设备空出来，两个都在等，先执行优先级更高的 C，再执行 B。

```render html
<style>
  .plan { max-width: 600px; margin-inline: auto; font-size: 13px; line-height: 1.5; }
  .plan svg { display: block; width: 100%; margin-top: 14px; }
  .tick { stroke: var(--rule); }
  .hour { fill: var(--faint); font: 12px var(--font-mono); text-anchor: middle; }
  .job { fill: var(--rule-strong); }
  .job.first { fill: var(--accent); }
  .wait { stroke: var(--rule-strong); stroke-width: 2; stroke-dasharray: 1 5; stroke-linecap: round; }
  .came { fill: var(--bg); stroke: var(--muted); stroke-width: 2; }
  .job-name { fill: var(--text); font-size: 15px; dominant-baseline: central; }
  .job-name tspan { fill: var(--muted); font: 12px var(--font-mono); }
</style>
<section class="plan" aria-label="三种排法下，三个任务什么时候到、等了多久、什么时候执行">
  <div class="seg" role="group" aria-label="排法">
    <button type="button" aria-pressed="true">题目的规则</button>
    <button type="button" aria-pressed="false">只按到达时间</button>
    <button type="button" aria-pressed="false">只按优先级</button>
  </div>
  <svg role="img"></svg>
</section>
<script>
const jobs = [{ name: 'A', t: 0, d: 5, p: 3 }, { name: 'B', t: 1, d: 2, p: 2 }, { name: 'C', t: 2, d: 1, p: 1 }];
const plans = [{ A: 0, B: 6, C: 5 }, { A: 0, B: 5, C: 7 }, { A: 5, B: 3, C: 2 }];
const root = document.querySelector('.plan'), svg = root.querySelector('svg'), buttons = root.querySelectorAll('button');
let width = 0;
const move = glide({ ...plans[0] }, (at) => {
  if (!width) return;
  const x = (t) => 64 + t * (width - 72) / 10;
  svg.innerHTML = Array.from({ length: 11 }, (_, t) => `<line class="tick" x1="${x(t)}" x2="${x(t)}" y1="0" y2="112"/><text class="hour" x="${x(t)}" y="130">${t}</text>`).join('') +
    jobs.map(({ name, t, d, p }, i) => {
      const y = 20 + i * 36, start = Math.max(t, at[name]);
      return `<text class="job-name" x="0" y="${y}">${name} <tspan dx="4">p=${p}</tspan></text>` +
        `<line class="wait" x1="${x(t)}" x2="${x(start)}" y1="${y}" y2="${y}"/><rect class="job${p === 1 ? ' first' : ''}" x="${x(start)}" y="${y - 10}" width="${x(d) - x(0)}" height="20" rx="4"/>` +
        `<circle class="came" cx="${x(t)}" cy="${y}" r="4.5"/>`;
    }).join('');
}, 10);
function pick(i, now) {
  buttons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
  svg.setAttribute('aria-label', jobs.map(({ name, d }) => `${name} 从 ${plans[i][name]} 执行到 ${plans[i][name] + d}`).join('，'));
  move(plans[i], now);
}
buttons.forEach((b, i) => b.addEventListener('click', () => pick(i)));
new ResizeObserver(([{ contentRect }]) => {
  width = contentRect.width;
  svg.setAttribute('viewBox', `0 0 ${width} 134`);
  move({}, true);
}).observe(svg);
pick(0, true);
</script>
```

只按到达时间排，B 会跑到 C 前面。只按优先级排，设备会空等着还没到的 C，把早就到了的 A 晾在一边。能参与比较的，只有已经到达、还没开始执行的同类型任务。

### 解题思路

三种类型的任务不会争用设备，可以分开模拟。对于每种类型，维护：

- 按到达时间排序的任务数组和一个指针，用来把任务加入等待队列。
- 按 `(p, t, idx)` 排序的等待队列，用小根堆取出当前最优先的任务。
- 设备下一次可用时间的小根堆，初始时每台设备的可用时间都是 0。
- 当前时间 `now`，只向前推进。

每次分配一个任务：

1. 把 `now` 推进到不早于最早可用设备的时间。
2. 如果等待队列为空，再把 `now` 推进到不早于下一个任务的到达时间。
3. 将所有 `t <= now`、还没入队的任务加入等待队列。
4. 从队列取出最优先的任务，交给最早可用的设备。开始时间为 `now`，结束时间为 `now + d`。
5. 将该设备的可用时间更新为任务结束时间，继续处理。

同一时刻到达的任务必须全部入队后再选择。如果还有空闲设备，就继续在当前时刻分配。设备堆里可能保留着早于 `now` 的时间，这只表示设备已经空闲，不能让当前时间倒退。

这种写法直接跳到可以分配任务的时刻。设备忙碌期间到达的任务，会在设备空闲时一次性加入等待队列，再比较优先级。

### 代码

这份实现假设每种有任务的类型至少有一台对应设备，执行时长为正。代码先读 `m n`，再读 `m` 个设备类型，最后读 `n` 行 `t c d p`。任务编号按输入顺序记下来，最后也按这个顺序输出。

<details>
<summary>事件模拟实现</summary>

```cpp
#include <algorithm>
#include <array>
#include <cstdint>
#include <functional>
#include <iostream>
#include <queue>
#include <tuple>
#include <vector>

int main() {
    std::ios::sync_with_stdio(false);
    std::cin.tie(nullptr);

    int m, n;
    std::cin >> m >> n;
    std::array<int, 3> cnt{};
    for (int i = 0; i < m; ++i) {
        int c;
        std::cin >> c;
        ++cnt[c];
    }

    std::vector<std::int64_t> t(n), d(n), start(n), finish(n);
    std::vector<int> p(n);
    std::array<std::vector<int>, 3> jobs;
    for (int i = 0; i < n; ++i) {
        int c;
        std::cin >> t[i] >> c >> d[i] >> p[i];
        jobs[c].push_back(i);
    }

    for (int c = 0; c < 3; ++c) {
        auto& order = jobs[c];
        std::sort(order.begin(), order.end(), [&](int a, int b) {
            return std::tie(t[a], a) < std::tie(t[b], b);
        });

        std::priority_queue<std::int64_t, std::vector<std::int64_t>,
                            std::greater<std::int64_t>> freeAt(
            std::greater<std::int64_t>{}, std::vector<std::int64_t>(cnt[c], 0)
        );

        using Waiting = std::tuple<int, std::int64_t, int>; // p, t, idx
        std::priority_queue<Waiting, std::vector<Waiting>, std::greater<Waiting>> waiting;

        int next = 0, len = order.size();
        std::int64_t now = 0;
        while (next < len || !waiting.empty()) {
            now = std::max(now, freeAt.top());
            if (waiting.empty()) now = std::max(now, t[order[next]]);

            while (next < len && t[order[next]] <= now) {
                int idx = order[next++];
                waiting.emplace(p[idx], t[idx], idx);
            }

            int idx = std::get<2>(waiting.top());
            waiting.pop();
            freeAt.pop();
            start[idx] = now;
            finish[idx] = now + d[idx];
            freeAt.push(finish[idx]);
        }
    }

    for (int i = 0; i < n; ++i) {
        std::cout << start[i] << ' ' << finish[i] << '\n';
    }
}
```

</details>

设任务总数为 $n$、设备总数为 $m$。排序和等待队列需要 $O(n\log n)$，设备堆的初始化和更新需要 $O(m+n\log(m+1))$，总空间是 $O(n+m)$。时间用 `std::int64_t`，免得任务连起来跑太久把 `int` 撑爆。

这次模拟题没写出来，主要还是卡在“什么时候入队、什么时候能分配”这个顺序上。下次再碰到，先拿几台设备手算一遍时间轴，可能比直接写代码靠谱。
