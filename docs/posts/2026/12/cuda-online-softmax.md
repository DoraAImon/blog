---
title: CUDA 算子优化入门：从 Safe Softmax 到 Online Softmax
date: 2026-12-20
category: AI Infra
tags:
  - CUDA
  - GPU
  - 算子优化
  - Softmax
description: 推导 Safe Softmax 与 Online Softmax 的递推关系，并给出基于 Warp Shuffle 的 CUDA C++ 归约核函数实现示例。
featured: true
---

> 这是一篇演示文章，展示本博客对 **KaTeX 数学公式**、**CUDA 代码高亮（含行号与一键复制）** 和 **右侧自动目录（TOC）** 的支持。

## 为什么需要 Safe Softmax？

给定输入向量 $x = (x_1, x_2, \dots, x_N)$，标准 Softmax 定义为：

$$
\text{Softmax}(x_i) = \frac{e^{x_i}}{\sum_{j=1}^{N} e^{x_j}}
$$

在 FP16 / BF16 甚至 FP32 下，当 $x_i$ 较大时，$e^{x_i}$ 极易发生数值上溢（Overflow，变为 `Inf` 或 `NaN`）。工程上通常先减去最大值 $m = \max_j x_j$：

$$
\text{SafeSoftmax}(x_i) = \frac{e^{x_i - m}}{\sum_{j=1}^{N} e^{x_j - m}}
$$

但传统实现需要 **3 次显存（HBM）读取**：
1. 第一遍求最大值 $m$；
2. 第二遍计算分母指数和 $d = \sum_j e^{x_j - m}$；
3. 第三遍写出归一化结果。

## Online Softmax：把两遍归约合并为一遍

Online Softmax（也是 FlashAttention 的核心基石之一）利用**在线维护局部最大值与缩放分母**的技巧，将求 $m$ 与求 $d$ 合并到单次遍历中。

假设处理到第 $k$ 个元素时，已维护 $(m_{k-1}, d_{k-1})$。新元素 $x_k$ 到来时，更新公式为：

$$
\begin{aligned}
m_k &= \max(m_{k-1}, x_k) \\
d_k &= d_{k-1} \cdot e^{m_{k-1} - m_k} + e^{x_k - m_k}
\end{aligned}
$$

对于两个独立分块 $A=(m_A, d_A)$ 与 $B=(m_B, d_B)$，归约合并满足结合律：

$$
\begin{aligned}
m &= \max(m_A, m_B) \\
d &= d_A \cdot e^{m_A - m} + d_B \cdot e^{m_B - m}
\end{aligned}
$$

这意味着它天然适合在 GPU 上用 **Warp Shuffle** 进行高速并行归约。

## CUDA C++ 核心实现示意

下面给出一个简洁的 Warp 级 Online Softmax 归约结构（以单个 Warp 处理一行元素为例）：

```cuda
#include <cuda_runtime.h>
#include <math.h>
#include <float.h>

struct __align__(8) MD {
  float m;  // running max
  float d;  // running denominator
};

__device__ __forceinline__ MD reduce_md_op(MD a, MD b) {
  bool a_bigger = (a.m > b.m);
  MD bigger = a_bigger ? a : b;
  MD smaller = a_bigger ? b : a;
  MD out;
  out.m = bigger.m;
  out.d = bigger.d + smaller.d * __expf(smaller.m - bigger.m);
  return out;
}

__device__ __forceinline__ MD warp_reduce_md(MD val) {
  #pragma unroll
  for (int offset = 16; offset > 0; offset >>= 1) {
    MD other;
    other.m = __shfl_xor_sync(0xffffffff, val.m, offset);
    other.d = __shfl_xor_sync(0xffffffff, val.d, offset);
    val = reduce_md_op(val, other);
  }
  return val;
}

__global__ void online_softmax_warp_kernel(
    const float* __restrict__ input,
    float* __restrict__ output,
    int cols) {
  int row = blockIdx.x;
  int lane = threadIdx.x; // 0..31
  const float* row_in = input + row * cols;
  float* row_out = output + row * cols;

  MD local = {-FLT_MAX, 0.0f};
  for (int col = lane; col < cols; col += 32) {
    float x = row_in[col];
    MD cur = {x, 1.0f};
    local = reduce_md_op(local, cur);
  }

  MD total = warp_reduce_md(local);
  float inv_d = 1.0f / total.d;

  for (int col = lane; col < cols; col += 32) {
    row_out[col] = __expf(row_in[col] - total.m) * inv_d;
  }
}
```

## 小结

| 方法 | HBM 访存趟数 | 是否适合与 Attention 融合 |
| :--- | :---: | :---: |
| Standard Softmax | 3 趟（易溢出） | 否 |
| Safe Softmax | 3 趟 | 难 |
| Online Softmax | 2 趟（可进一步分块融合） | 是（FlashAttention 基石） |

下一步可以用 Nsight Compute 对比不同 `cols` 长度与向量化读写（`float4`）下的带宽利用率。
