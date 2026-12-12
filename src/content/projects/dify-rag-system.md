---
title: RAG 检索增强系统与评测框架
description: 让文档问答可以回查依据，把检索、作答与批量评测接起来，并在同一份证据下比较回答。
pubDate: 2025-10-15
lastParticipated: '2026-01-30'
updatedDate: '2026-12-02'
repo: https://github.com/pheonix2006/milvus_test
url: https://github.com/pheonix2006/dify-obd
tags: ['RAG', 'Milvus', 'BGE-M3', 'Dify', 'LangGraph', 'FastAPI', 'Azure OpenAI', '向量检索', 'LLM 评测']
---

这套系统处理的是基于文档的问答。使用者提出一个问题，系统从约定的资料范围里找相关原文，再让模型根据这些材料回答。维护者还可以交给它一张问题表，得到逐题的回答、原文片段和评分诊断。看到答案有遗漏时，就有材料判断是检索漏掉了关键内容，还是模型读到了证据却没用上。

在回答前先找资料，再把资料交给模型的做法叫 **检索增强生成**（RAG）。这套工程把这两步拆开。检索服务回答「哪些资料跟这个问题有关」，作答流程决定「怎么用找到的资料来回答」，评测流程再回头查看两步各自留下了什么。公开的测试语料、工作流和批处理代码展示了这条过程。

## 一条问题怎样变成回答

系统先把文档切成较短的片段，保留原文和来源。一条问题进来后，系统在所选资料范围内找一批可能相关的片段，再按它们与具体问题的关系重新排一次。排在前面的原文会交给模型。这样问答可以使用篇幅较小的一组材料，读者以后也能回头查片段来自哪里。

单个问题的结果适合跟着原文检查，整批问题则适合比较两种回答方式。评测流程保存当前问题、送给模型的片段、实际得到的回答和判分依据。维护者可以先在汇总结果里找出成组的不足，再打开具体条目，沿同一份材料看问题发生在哪一环。

## 系统架构

检索服务给工作流提供原文片段，工作流把问题和证据交给模型后返回答案。评测工具在上面批量提交问题，拿回可供核对的中间材料和回答。公开项目由混合检索仓库和包含 Dify 工作流的评测仓库组成。

```mermaid
flowchart TB
    subgraph 评测层["评测层"]
        OBD["RAG 评测 Pipeline<br/>━━━━━━━━━━━━━━━<br/>• 证据与回答诊断<br/>• 共享证据下的双模型对比<br/>• 分类统计报告"]
    end

    subgraph 编排层["编排层"]
        Workflow["状态机工作流<br/>━━━━━━━━━━━━━━━<br/>• Dify / LangGraph<br/>• 节点编排与路由<br/>• 条件分支与循环"]
    end

    subgraph 检索层["检索层"]
        API["FastAPI 服务"]
        Milvus[("Milvus<br/>向量数据库")]
        BGE["BGE-M3<br/>嵌入模型"]
        Reranker["BGE Reranker<br/>重排序"]
    end
    Azure["Azure OpenAI<br/>生成模型"]

    OBD -->|"调用工作流 API"| Workflow
    Workflow -->|"HTTP 节点"| API
    Workflow -->|"LLM 节点"| Azure
    Workflow -->|"代码节点"| API
    API --> Milvus
    API --> BGE
    API --> Reranker

    style 评测层 fill:#e8f4fd,stroke:#1976d2,stroke-width:2px
    style 编排层 fill:#fff3e0,stroke:#f57c00,stroke-width:2px
    style 检索层 fill:#f3e5f5,stroke:#7b1fa2,stroke-width:2px
```

## 检索层：混合向量检索引擎

### 为什么需要混合检索？

同一份资料可以用专有名词写出来，也可以用另一种说法表达相同含义。做词项匹配时，系统能关注这些名词是否出现在原文里。做语义匹配时，系统会给意思相近的句子更靠前的位置。两种表示都用在这套检索里，先各找一批候选，再合并排序。

| 检索方式 | 主要依据 | 适合检查的问题 |
|---------|------|------|
| 稠密向量 | 经过编码的语义相似性 | 资料用了另一种说法时，能否仍被查到？ |
| 稀疏向量 | 文本词项及其权重 | 有明确术语时，包含该术语的片段能否留下？ |
| 混合检索 | 两路候选的相对名次 | 某一路搜不到的片段，另一路能否补进来？ |

两路分数的尺度可能不一样。该实现用 **RRF**（倒数名次融合）依据片段在各自列表里的名次合并，再对合并得到的候选做重排序。若要单独比较哪一路帮到了哪类问题，可以固定题目和资料，把候选和最终留下的片段分别拿出来看。

### 混合检索流程

```mermaid
flowchart LR
    Q["用户查询<br/>'Python 装饰器怎么用'"] --> Embed["BGE-M3 向量化"]

    Embed --> Dense["稠密向量检索<br/>(语义相似)"]
    Embed --> Sparse["稀疏向量检索<br/>(关键词匹配)"]

    Dense --> RRF["RRF 融合排序"]
    Sparse --> RRF

    RRF --> Recall["Top-K 召回<br/>(如 60 条)"]
    Recall --> Rerank["BGE Reranker 精排"]
    Rerank --> Result["最终 Top-N 结果<br/>(如 5 条)"]

    style Q fill:#e3f2fd,stroke:#1976d2
    style Result fill:#e8f5e9,stroke:#388e3c
```

### 从资料入库追到一个实际查询

检索从离线入库开始。公开仓库里的测试材料按文档中的分隔标记切成小段。每个片段保留原文和来源信息，再由 BGE-M3 生成两种向量表示。稠密向量重点表示语义相似性，稀疏向量保留词项及其权重。Milvus 保存原文、来源文件、所属分区和这些向量。此后，系统找到候选向量时可以将它指向的原始片段取出来。遇到熟悉但搜不到的内容，入库的切分位置、分区和原文是否完整，都是可以提前核查的原因。 [公开入库实现](https://github.com/pheonix2006/milvus_test/blob/main/src/milvus_test/unified_ingest.py)

仓库自带的查询样例问的是如何使用 Python 装饰器，测试语料确实有介绍装饰器和缓存装饰器的片段。查询带上 Python 的检索策略后，服务从对应分区做两路检索。**RRF（倒数名次融合）**用片段在每一路的排名决定合并后的顺序。一个片段只在稠密结果中靠前，或在两路都排得不错，都可以进入候选。按名次合并使两个向量检索器的分数尺度无需一致。公开接口返回这些候选文本，下一步才会决定哪些进入模型上下文。这个仓库同时保留了把搜索和重排序接一起检查的测试脚本。 [查询样例](https://github.com/pheonix2006/milvus_test/blob/main/tests/test_api.py) · [混合检索实现](https://github.com/pheonix2006/milvus_test/blob/main/src/milvus_test/unified_query.py)

**重排序**把原问题和每个候选片段一起重新评估相关性。实现里会将候选分批送入服务，统一收回各批得分，再全局排序、按阈值筛选并取最靠前的片段。如果要求每批各自保留固定的小份额，哪些片段留下就容易受到分组影响。当前做法让最终排序和批次边界分开。输出包括文本列表和带编号的上下文，供生成工作流使用。 [检索与重排序接口](https://github.com/pheonix2006/milvus_test/blob/main/src/milvus_test/api.py)

### 核心技术组件

| 组件 | 技术选型 | 说明 |
|------|---------|------|
| 向量数据库 | Milvus 2.6 | 开源高性能向量数据库 |
| 嵌入模型 | BGE-M3 | 支持稠密+稀疏混合向量 |
| 重排序模型 | BGE Reranker v2-m3 | 精排优化召回质量 |
| 模型服务 | Xinference | 本地模型部署框架 |
| API 框架 | FastAPI | 高性能异步 REST API |

### Milvus 数据组织

Milvus 采用 **Collection → Partition → Entity** 的三级数据结构，支持灵活的分区管理和检索策略。

```mermaid
flowchart TB
    subgraph Collection["Collection (集合)"]
        subgraph P1["partition_ai"]
            E1["Entity 1"]
            E2["Entity 2"]
        end

        subgraph P2["partition_py"]
            E3["Entity 3"]
            E4["Entity 4"]
        end

        subgraph P3["partition_ml"]
            E5["Entity 5"]
            E6["Entity 6"]
        end
    end

    subgraph Strategies["检索策略 (strategy_map)"]
        S1["strategy: ai<br/>→ partition_ai"]
        S2["strategy: python<br/>→ partition_py"]
        S3["strategy: ml<br/>→ partition_ml"]
        S4["strategy: global<br/>→ 所有分区"]
    end

    S1 -.查询.-> P1
    S2 -.查询.-> P2
    S3 -.查询.-> P3
    S4 -.查询.-> Collection

    style Collection fill:#f3e5f5,stroke:#7b1fa2
    style Strategies fill:#fff3e0,stroke:#f57c00
```

#### Collection（集合）

Collection 是 Milvus 中的最高层级数据容器，类似于关系数据库中的**表**。每个 Collection 存储同一类型的向量数据及其关联的标量字段。

```json
{
  "collection_name": "hybrid_rag_collection_v1"
}
```

#### Partition（分区）

Partition 是 Collection 的**子集划分**，允许将数据按业务领域逻辑分离存储。

| 特性 | 说明 |
|------|------|
| **物理隔离** | 不同 Partition 的数据在存储上隔离 |
| **检索加速** | 查询时仅扫描指定 Partition，减少无效计算 |
| **独立管理** | 可单独加载/释放，节省内存 |
| **灵活路由** | 通过策略映射实现意图路由 |

**文件到分区的映射配置**：

```json
{
  "file_to_partition_map": {
    "ai.txt": "partition_ai",
    "cpp.txt": "partition_cpp",
    "python.txt": "partition_py",
    "machine_learning.txt": "partition_ml"
  }
}
```

#### Strategy（检索策略）

检索策略定义了**查询意图到 Partition 的映射关系**，实现智能路由。

| 策略名称 | 目标分区 | 适用场景 |
|---------|---------|---------|
| `ai` | `["partition_ai"]` | AI 相关问题查询 |
| `python` | `["partition_py"]` | Python 编程问题 |
| `ml` | `["partition_ml"]` | 机器学习问题 |
| `global` | `[]` | 全局搜索，检索所有分区 |

**配置示例**：

```json
{
  "strategy_map": {
    "ai": ["partition_ai"],
    "python": ["partition_py"],
    "ml": ["partition_ml"],
    "cpp": ["partition_cpp"],
    "global": []
  }
}
```

**检索逻辑**：

1. **指定策略**（如 `strategy: "python"`）→ 仅在 `partition_py` 中检索
2. **全局策略**（`strategy: "global"` 或 `[]`）→ 在所有 Partition 中检索
3. **多分区策略**（如 `["partition_ai", "partition_ml"]`）→ 跨多个分区联合检索

查询接口接收的是已经选好的策略值。编排端可以按问题决定使用哪个策略。没有给出匹配策略时，查询退回全局范围。路由越窄，越依赖上游对问题的理解。回答出现缺口时，可以先看目标分区里是否有资料，再比较全局检索是否能找到它。

### API 接口设计

检索层提供三个核心 API：

#### 1. 混合检索 `/search`

```bash
curl -X POST "http://localhost:8000/search" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "什么是机器学习？",
    "top_k": 60,
    "strategy": "ml"
  }'
```

| 参数 | 说明 | 示例 |
|------|------|------|
| `query` | 用户查询文本 | `"Python 装饰器的作用"` |
| `top_k` | 召回数量 | `60` |
| `strategy` | 检索策略 | `"python"`, `"ai"`, `"global"` |

#### 2. 重排序 `/rerank`

```bash
curl -X POST "http://localhost:8000/rerank" \
  -H "Content-Type: application/json" \
  -d '{
    "query": "什么是机器学习？",
    "documents": {"pure_documents": ["文档1...", "文档2..."]},
    "top_k": 5
  }'
```

#### 3. LLM 对话 `/chat` (Azure OpenAI)

```bash
curl -X POST "http://localhost:8000/chat" \
  -H "Content-Type: application/json" \
  -d '{
    "prompt": "请用一句话介绍向量数据库。",
    "model": "gpt-4o"
  }'
```

## 编排层：状态机工作流

### 工作流设计理念

检索引擎提供的 API（`/search`、`/rerank`、`/chat`）是**原子化能力单元**，实际应用中需要通过状态机工作流将其组合成完整的业务逻辑。

公开示例用 **Dify** 给出可导入的节点流程。我参与的实习工作也使用 **LangGraph**，用代码定义状态和节点。这里的检索、重排接口可以独立调用，编排层负责决定何时调用，以及把什么结果作为下个节点的输入。

### 工作流能力

| 能力 | 说明 | 典型节点 |
|------|------|---------|
| **HTTP 调用** | 调用外部 API 服务 | HTTP Request 节点 |
| **LLM 生成** | 调用大语言模型 | LLM 节点 |
| **条件分支** | 根据结果路由到不同路径 | IF/Else 节点 |
| **循环迭代** | 批量处理或重试逻辑 | Loop 节点 |
| **代码执行** | 自定义 Python/JavaScript 代码 | Code 节点 |
| **变量传递** | 节点间数据流转 | 变量引用 |

### 典型工作流示例

```mermaid
flowchart TB
    Input["用户输入"] --> Intent["意图识别<br/>(Code 节点)"]

    Intent --> C1{判断意图}

    C1 -->|Python| Py["策略: python"]
    C1 -->|AI| Ai["策略: ai"]
    C1 -->|其他| Gl["策略: global"]

    Py --> Search["混合检索<br/>(HTTP /search)"]
    Ai --> Search
    Gl --> Search

    Search --> Rerank["重排序<br/>(HTTP /rerank)"]
    Rerank --> Format["格式化上下文<br/>(Code 节点)"]

    Format --> LLM["LLM 生成答案"]
    LLM --> Output["输出结果"]

    style Input fill:#e3f2fd,stroke:#1976d2
    style Output fill:#e8f5e9,stroke:#388e3c
    style C1 fill:#fff3e0,stroke:#f57c00
    style Search fill:#f3e5f5,stroke:#7b1fa2
```

### 支持的编排工具

| 工具 | 特点 | 适用场景 |
|------|------|---------|
| **Dify** | 可视化拖拽、低代码 | 快速原型、非技术人员参与 |
| **LangGraph** | 代码定义、强类型 | 复杂逻辑、版本控制友好 |

### 工作流 DSL 导出

通过导出 DSL 文件可实现工作流的版本控制和快速部署：

| DSL 文件 | 模式 | 说明 |
|---------|------|------|
| `全量测试milvus_rag_eval.yml` | RAG 评测 | 单模型评测工作流 |
| `全量测试milvus_dual_compare.yml` | 双模型对比 | LLM1 vs LLM2 vs History |

## 评测层：RAG 评测 Pipeline

### 两种运行模式

想改进问答时，可以先问项目要回答哪个问题。查得全面吗，还是同一份材料交给另一种模型会答得更好？前者要查看固定题目在不同检索下留下的片段。后者应该先固定片段，再分别生成答案。项目的两种评测工作流对应的是逐题诊断与回答对比。

| 模式 | 说明 | 适用场景 |
|------|------|---------|
| `rag_eval` | RAG 语义评测，5步评测框架 | 无标准答案的 RAG 系统优化 |
| `dual_workflow_compare` | 比较同一检索上下文下的两份答案 | 核对模型回答差异，必要时加入历史回答作参照 |

### 5步评测决策框架

评测器接收问题、重排后的证据和模型回答。它先判断证据是否足以回答问题，再看回答如何使用证据。这样一个低分就能指向后续值得检查的环节。

```mermaid
flowchart LR
    subgraph Steps["5步评测决策流程"]
        direction TB
        S1["Step 1<br/>召回质量评估<br/>━━━━━━━━━━━<br/>召回片段是否包含<br/>回答问题所需信息"]
        S2["Step 2<br/>基于性判断<br/>━━━━━━━━━━━<br/>回答是否严格基于<br/>召回片段（不瞎编）"]
        S3["Step 3<br/>准确性判断<br/>━━━━━━━━━━━<br/>回答是否符合<br/>召回片段的事实"]
        S4["Step 4<br/>完整性判断<br/>━━━━━━━━━━━<br/>是否回答了<br/>问题的所有方面"]
        S5["Step 5<br/>版本对比<br/>━━━━━━━━━━━<br/>相比历史版本<br/>是否有改进"]
    end

    S1 --> S2 --> S3 --> S4 --> S5

    style S1 fill:#e3f2fd,stroke:#1976d2
    style S2 fill:#fff3e0,stroke:#f57c00
    style S3 fill:#f3e5f5,stroke:#7b1fa2
    style S4 fill:#e8f5e9,stroke:#388e3c
    style S5 fill:#fce4ec,stroke:#c2185b
```

### 评测标准

| 维度 | 标准 | 说明 |
|------|------|------|
| **证据依据** | 核查领域结论是否有片段支撑 | 评测提示区分一般常识和缺少证据的领域知识 |
| **召回质量** | 充足/不足 | 先判断召回是否足够，再判断回答质量 |
| **准确性** | 符合事实 | 回答必须与召回片段一致 |
| **完整性** | 全面覆盖 | 必须回答问题的所有方面 |

### 分类体系

**2 级分类**（用于计算正确率）：
- ✅ **正确**：重要信息全覆盖，基于召回片段
- ❌ **错误**：不符合正确标准

**4 级分类**（用于详细分析）：
- `fully_correct` - 完全正确
- `partial_missing` - 部分缺失
- `large_missing` - 大量缺失
- `completely_wrong` - 完全错误

### 怎么比较同一份证据下的两份回答

公开的双模型工作流先查资料、重排序，再把相同上下文交给两种模型。此时比较的是它们在相同材料下怎样展开回答。两边若都漏掉同一条信息，要先查共享证据是否包含它。还可以加入旧版回答作为第三个候选，但旧版可能使用过另一份知识库或不同检索条件，需要结合历史材料解释差异。

```mermaid
flowchart TB
    subgraph Inputs["同一批证据生成的回答和可选历史回答"]
        LLM1["LLM1 回答<br/>(gpt-4o)"]
        LLM2["LLM2 回答<br/>(deepseek-chat)"]
        History["History 回答<br/>(历史版本)"]
    end

    subgraph Eval["LLM 评测引擎"]
        Engine["4 维度对比分析<br/>━━━━━━━━━━━━━━━<br/>• 召回质量<br/>• 准确性<br/>• 完整性<br/>• 版本改进"]
    end

    subgraph Output["评测结果"]
        Winner["推荐答案<br/>(llm1/llm2/history/tie)"]
        Confidence["置信度<br/>(high/medium/low)"]
        Analysis["详细分析"]
    end

    LLM1 --> Engine
    LLM2 --> Engine
    History --> Engine

    Engine --> Winner
    Engine --> Confidence
    Engine --> Analysis

    style Inputs fill:#e3f2fd,stroke:#1976d2
    style Eval fill:#fff3e0,stroke:#f57c00
    style Output fill:#e8f5e9,stroke:#388e3c
```

### 从批处理产物判断问题出在什么地方

批处理从工作簿读取问题、评测范围、历史回答及历史评价。后两项留空时，仍然可以根据当前证据检查回答。Dify 返回的原始文本会被保存。解析器如果识别出预期结构，再拆出问题、重排片段和模型答案供判分。结果表同时保留原始返回、拆出的材料、格式状态和诊断，因此解析失败时还可以回看原始输出，判断是生成内容偏离约定，还是评测端提取失败。 [批处理实现](https://github.com/pheonix2006/dify-obd/blob/main/src/obd/processor/batch_processor.py#L1662-L1751)

<figure class="article-explainer" data-kind="flow">
<figcaption><strong>答案漏掉关键条件时，在哪一步检查证据</strong></figcaption>
<ol class="explainer-flow">
<li data-tone="blue"><strong>召回候选</strong><span>候选里找不到条件，检查入库范围、分区和召回。</span></li>
<li data-tone="blue"><strong>重排后的文本</strong><span>候选里有，重排后没有，检查筛选和截断。</span></li>
<li data-tone="teal"><strong>两份回答</strong><span>上下文里有，回答里没有，比较模型怎样使用同一份证据。</span></li>
<li data-tone="amber"><strong>评测拿到的材料</strong><span>原始返回里有，解析后没有，查评分实际读到了什么。</span></li>
</ol>
<p class="explainer-note">把各阶段留下的材料放在一起看，能分清缺项发生在检索、作答还是解析。</p>
</figure>

| 逐题查看时碰到什么 | 下一步查什么 |
| --- | --- |
| 判分认为材料不足 | 检查召回候选与重排后的文本，判断材料从未找到还是后续被筛掉 |
| 材料完整，但答案省略关键条件 | 固定同一份上下文，比较生成结果如何使用证据 |
| 返回里有回答但没有解析出的证据 | 检查原始返回、分隔标记和格式状态，确认实际进入评测器的内容 |
| 显示完全错误或低置信度平局，诊断同时报评测异常 | 检查判分服务是否返回有效结论，再解释汇总结果 |

一次批量任务有多条独立问题。公开实现让工作并发获取回答，由后台保存者汇入同一份结果文件。中途中断后，程序从结果表读取已经完成的原始行号，继续补跑剩余行。这个恢复方式依赖输入顺序和配置一致。如果换了题表顺序或知识范围，就要用新的结果文件，避免按旧行号错过新问题。汇总表便于找出集中的问题，逐题证据和判分诊断则用来定位原因。 [判分实现](https://github.com/pheonix2006/dify-obd/blob/main/src/obd/comparator/semantic_judge.py) · [对比实现](https://github.com/pheonix2006/dify-obd/blob/main/src/obd/comparator/dual_workflow_comparator.py)

## 技术栈

| 层级 | 技术 | 用途 |
|------|------|------|
| **语言** | Python 3.11+ | 主要开发语言 |
| **异步框架** | asyncio | 高并发处理 |
| **HTTP 客户端** | httpx | 异步 HTTP 请求 |
| **数据处理** | pandas, openpyxl | Excel 批量处理 |
| **向量数据库** | Milvus | 向量存储与检索 |
| **嵌入模型** | BGE-M3 | 混合向量化 |
| **重排序** | BGE Reranker v2-m3 | 精排优化 |
| **LLM 服务** | Azure OpenAI | 大语言模型 |
| **工作流编排** | Dify / LangGraph | 状态机编排 |
| **测试框架** | pytest | 单元测试 |

## 项目结构

```
milvus_test/                     # 检索引擎
├── src/milvus_test/
│   ├── api.py                   # FastAPI 服务接口
│   ├── unified_query.py         # 统一检索逻辑
│   └── unified_ingest.py        # 数据入库逻辑
└── tests/                       # 测试用例

dify-obd/                        # 评测 Pipeline
├── src/obd/
│   ├── client/dify_client.py    # 工作流 API 封装
│   ├── comparator/              # 评测模块
│   │   ├── semantic_judge.py    # RAG 评测器
│   │   └── dual_workflow_comparator.py
│   └── processor/               # 批处理模块
└── dify_dsl/                    # 工作流 DSL 文件
```

## 两种问答怎样回查同一个问题

以查一个业务指标为例，想知道这个指标怎样定义时，可以用这里的文档问答查适用规则和原句。想知道某段时间里指标的数值时，可以用车联网查询流程到数据库算出结果。文档问答回看的是支持结论的片段，数值查询回看的是字段、统计口径和结果表。两个结果可以接着用，先确认指标含义，再按同一口径查询。 [车联网 Text2SQL 项目](/projects/iov-text2sql/)

## 我参与的部分

我在实习中参与 LangGraph 检索问答工作流的开发和测试，涉及多路检索与自动化评测。在公开仓库中，我实现了混合检索、分区查询和独立重排接口，并补充检索样例。评测侧留下了可导入的工作流定义，以及批量对比、原始证据解析、结果写回和中断后继续执行的实现。

公开代码可以用来沿一条问题复查检索、作答和评测过程。实际比较模型或检索方案时，需要固定题目、资料版本和判分条件，才能把观察到的变化对应到修改的环节。

## 相关文档

- [GitHub: milvus_test - 混合向量检索引擎](https://github.com/pheonix2006/milvus_test)
- [GitHub: dify-obd - RAG 评测 Pipeline](https://github.com/pheonix2006/dify-obd)

## 参考资料

- [Milvus 官方文档](https://milvus.io/docs)
- [BGE-M3 模型](https://huggingface.co/BAAI/bge-m3)
- [Dify 开源平台](https://github.com/langgenius/dify)
- [LangGraph](https://github.com/langchain-ai/langgraph)
- [Xinference 模型服务](https://github.com/xorbitsai/inference)
