---
layout: doc
title: 关于我
aside: true
comment: false
---

<script setup lang="ts">
import { siteConfig } from './.vitepress/data/site'
</script>

# 关于我

你好，我是 **哆啦AI梦（DoraAImon）** 👋

一个对 AI、数学和计算机底层原理充满好奇的技术爱好者，喜欢折腾新技术，也喜欢追问一个问题：**它为什么能跑？还能不能跑得更快？**

这里是我的Blog，记录折腾过的技术、踩过的坑，以及偶尔跑偏的思考。

## 技术方向

- **AI Infra**：大模型推理框架（SGLang / vLLM）、KV Cache、Prefill / Decode、MTP、量化与推理性能优化。
- **算子与系统**：CUDA / Triton、GPU 架构、计算机体系结构、操作系统及 C++ / Python 底层原理。
- **性能工程**：Benchmark、Profiler、Nsight、Roofline，从源码到硬件，努力搞清楚每一毫秒去了哪里。
- **数学与哲学**：数学原理、第一性原理、认知方法，以及一些暂时没有标准答案的问题。

我的技术偏好很简单：**不满足于调通，更想搞懂；不迷信理论，最终还得看数据。**

## 为什么写博客

主要有三个原因：

- **记录**：把零散的知识整理成体系，避免学过的东西过段时间又像没学过。
- **复盘**：记录实验、踩坑和优化过程，毕竟 Bug 不会因为你忘了它就消失。
- **分享**：希望自己的折腾成果能帮别人少走点弯路。当然，也欢迎指出我的弯路。

## 个人风格

- 喜欢刨根问底，偶尔会为了一个细节追源码追到凌晨。
- 相信数据，但也知道 Benchmark 有时候比人更会讲故事。
- 对新技术保持好奇，对未经验证的结论保持怀疑。
- 崇尚长期积累，毕竟没有哪个性能瓶颈能靠许愿解决。

## 联系我

如果你也喜欢研究 AI Infra、底层技术，或者单纯想交流一些有趣的问题，欢迎联系我。

- **GitHub**：<a :href="siteConfig.githubUrl" target="_blank" rel="noopener noreferrer">{{ siteConfig.githubUrl }}</a>
- **Email**：<a :href="`mailto:${siteConfig.email}`">{{ siteConfig.email }}</a>

---

> *Code is cheap. Show me the idea.*
>
> **保持好奇，追问本质——代码可以有 Bug，想法最好有点意思。**
