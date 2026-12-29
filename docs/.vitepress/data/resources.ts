export interface ResourceItem {
  name: string
  category: string
  url: string
  description: string
  tags: string[]
  repo?: string
}

export const resourceList: ResourceItem[] = [
  // 推理引擎
  {
    name: 'vLLM',
    category: '推理引擎',
    url: 'https://github.com/vllm-project/vllm',
    repo: 'vllm-project/vllm',
    description: '高吞吐、易用的 LLM 推理与服务引擎，PagedAttention 与 Continuous Batching 的代表实现。',
    tags: ['LLM', 'PagedAttention', 'Python/CUDA']
  },
  {
    name: 'SGLang',
    category: '推理引擎',
    url: 'https://github.com/sgl-project/sglang',
    repo: 'sgl-project/sglang',
    description: '面向大模型与多模态结构化生成的高性能推理框架，主打 RadixAttention 前缀复用与低延迟调度。',
    tags: ['Serving', 'RadixAttention', 'Prefill-Decode']
  },
  {
    name: 'TensorRT-LLM',
    category: '推理引擎',
    url: 'https://github.com/NVIDIA/TensorRT-LLM',
    repo: 'NVIDIA/TensorRT-LLM',
    description: 'NVIDIA 官方 LLM 推理优化库，深度压榨 Tensor Core、FP8 / INT4 量化与多卡并行能力。',
    tags: ['NVIDIA', 'TensorRT', 'FP8']
  },
  {
    name: 'llama.cpp',
    category: '推理引擎',
    url: 'https://github.com/ggerganov/llama.cpp',
    repo: 'ggerganov/llama.cpp',
    description: '纯 C/C++ 实现的轻量级大模型推理引擎，GGUF 量化格式与端侧/CPU+GPU 混合推理标杆。',
    tags: ['C/C++', 'Quantization', 'Edge']
  },

  // GPU 与算子
  {
    name: 'NVIDIA CUTLASS',
    category: 'GPU 与算子',
    url: 'https://github.com/NVIDIA/cutlass',
    repo: 'NVIDIA/cutlass',
    description: '高性能矩阵乘法与卷积 CUDA C++ 模板库，理解 Hopper/Blackwell 架构与 Tensor Core 编程必读。',
    tags: ['CUDA', 'GEMM', 'CuTe']
  },
  {
    name: 'FlashAttention',
    category: 'GPU 与算子',
    url: 'https://github.com/Dao-AILab/flash-attention',
    repo: 'Dao-AILab/flash-attention',
    description: 'IO 感知的精确 Attention 算子，通过分块（Tiling）与 Online Softmax 大幅减少 HBM 读写。',
    tags: ['Attention', 'Tiling', 'SRAM']
  },
  {
    name: 'OpenAI Triton',
    category: 'GPU 与算子',
    url: 'https://github.com/triton-lang/triton',
    repo: 'triton-lang/triton',
    description: '面向 GPU 的 Python 类 DSL 与编译器，用更少的代码写出接近手写 CUDA 性能的融合算子。',
    tags: ['DSL', 'Compiler', 'Kernel']
  },
  {
    name: 'CUDA C++ Programming Guide',
    category: 'GPU 与算子',
    url: 'https://docs.nvidia.com/cuda/cuda-c-programming-guide/',
    description: 'NVIDIA 官方 CUDA 权威编程指南，涵盖线程层次、内存模型、异步拷贝与最佳实践。',
    tags: ['Docs', 'CUDA', 'NVIDIA']
  },

  // 模型与训练
  {
    name: 'Hugging Face Transformers',
    category: '模型与训练',
    url: 'https://github.com/huggingface/transformers',
    repo: 'huggingface/transformers',
    description: '开源模型结构最全的参考实现库，查阅主流 LLM / VLM 网络定义与权重的首选入口。',
    tags: ['PyTorch', 'Model', 'Ecosystem']
  },
  {
    name: 'DeepSpeed',
    category: '模型与训练',
    url: 'https://github.com/microsoft/DeepSpeed',
    repo: 'microsoft/DeepSpeed',
    description: '微软开源的大规模分布式训练与优化框架，ZeRO 优化器分片与卸载策略的经典参考。',
    tags: ['Distributed', 'ZeRO', 'Training']
  },
  {
    name: 'Megatron-LM',
    category: '模型与训练',
    url: 'https://github.com/NVIDIA/Megatron-LM',
    repo: 'NVIDIA/Megatron-LM',
    description: 'NVIDIA 大规模 Transformer 训练参考库，张量并行（TP）、流水线并行（PP）与上下文并行（CP）教科书。',
    tags: ['TP/PP/CP', 'Scale', 'NVIDIA']
  },

  // 计算机与工具
  {
    name: 'Nsight Compute & Systems',
    category: '计算机与工具',
    url: 'https://developer.nvidia.com/nsight-compute',
    description: 'GPU 性能剖析双剑客：Nsight Systems 看端到端时间线与并发，Nsight Compute 深入单 Kernel Roofline。',
    tags: ['Profiling', 'Roofline', 'GPU']
  },
  {
    name: 'Compiler Explorer (Godbolt)',
    category: '计算机与工具',
    url: 'https://godbolt.org/',
    description: '在线实时查看 C++ / Rust / CUDA 代码生成的汇编、PTX 与 SASS，理解编译器优化的利器。',
    tags: ['Assembly', 'PTX', 'Compiler']
  },
  {
    name: 'Papers With Code',
    category: '计算机与工具',
    url: 'https://paperswithcode.com/',
    description: '论文与开源代码对照索引站，快速追踪最新模型结构、算子算法与 Benchmark 进展。',
    tags: ['Papers', 'Benchmark', 'Research']
  }
]
