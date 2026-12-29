---
title: LLM 推理引擎架构浅析：Prefill、Decode 与 Continuous Batching
date: 2026-12-23
category: AI Infra
tags:
  - 推理引擎
  - KV Cache
  - Continuous Batching
  - vLLM
description: 梳理现代大模型推理引擎的核心调度流程，用 Mermaid 流程图展示请求如何流经 Prefill、Decode 与 Paged KV Cache。
featured: true
---

> 这是一篇演示文章，展示本博客对 **Mermaid 架构图（自动跟随亮/暗黑模式切换）**、**表格** 与 **Python 伪代码** 的支持。

## 一次请求的两个阶段

大语言模型自回归生成可以分为两个特征截然不同的阶段：

- **Prefill（预填充）**：并行处理全部输入 Prompt tokens，计算密集（Compute-bound），决定首字延迟 **TTFT**（Time To First Token）。
- **Decode（解码）**：每次仅生成 1 个新 token 并读取全部历史 KV Cache，访存密集（Memory-bandwidth-bound），决定每步延迟 **TPOT / ITL**。

## 请求调度流水线

```mermaid
flowchart LR
    A["客户端请求到达"] --> B["Tokenizer 分词"]
    B --> C["Waiting 队列"]
    C --> D{"Continuous Batching 调度器"}
    D -->|"分配 KV Block"| E["Prefill 阶段 (Compute-bound)"]
    D -->|"复用 KV Block"| F["Decode 阶段 (Memory-bound)"]
    E --> G["Paged KV Cache 池"]
    F --> G
    E --> H["Sampler 采样"]
    F --> H
    H -->|"未遇到 EOS"| C
    H -->|"生成完成"| I["释放 KV Block 并流式返回"]
```

## 为什么需要 Continuous Batching？

传统的 Static Batching 必须等同一个 Batch 里最长的请求生成完毕后，其他已完成的请求才能退出、新请求才能进入，导致严重的 GPU 空泡。

**Continuous Batching（迭代级调度）** 将调度粒度从“请求级”下沉到“Step（迭代）级”：

```python
def scheduler_step(running_reqs, waiting_reqs, kv_pool, max_tokens):
    # 1. 优先为运行中的 Decode 请求保留 KV Block
    batch = []
    token_budget = max_tokens

    for req in running_reqs:
        if kv_pool.can_append(req, 1):
            kv_pool.append(req, 1)
            batch.append(req)
            token_budget -= 1

    # 2. 利用剩余算力预算接入新的 Prefill 请求（或 Chunked Prefill）
    while waiting_reqs and token_budget > 0:
        req = waiting_reqs[0]
        chunk_len = min(req.remaining_prefill, token_budget)
        if not kv_pool.can_allocate(req, chunk_len):
            break
        kv_pool.allocate(req, chunk_len)
        batch.append(req)
        token_budget -= chunk_len
        if chunk_len == req.remaining_prefill:
            waiting_reqs.pop(0)
            running_reqs.append(req)

    return batch
```

## 核心瓶颈对比

| 维度 | Prefill 阶段 | Decode 阶段 |
| :--- | :--- | :--- |
| 计算/访存特征 | Compute-bound | Memory-bandwidth-bound |
| 关键延迟指标 | TTFT（首字延迟） | TPOT / ITL（Token 间延迟） |
| 常见优化手段 | Chunked Prefill、Prefix Caching、FlashAttention | PagedAttention、Speculative Decoding、FP8 KV Cache |

后续可以继续拆解 vLLM 与 SGLang 在 **Prefix Cache 命中率** 和 **PD 分离（Prefill-Decode Disaggregation）** 上的工程权衡。
