---
title: 'You in Parallel Universes'
description: '互动展览里的 AI 漫画装置。观众靠手势抽取一个主题并拍照，系统据此写故事、绘制漫画，再把作品加入现场画廊。'
pubDate: 2026-06-17
updatedDate: '2026-12-02'
heroImage: ../../assets/you-in-parallel-universes-poster.png
repo: https://github.com/pheonix2006/You-in-parallel-universes
url: https://www.bilibili.com/video/BV1JFLV6yEEF/
urlLabel: 观看 Demo
tags: ['AI Agent', 'LangGraph', 'FastAPI', 'React', 'MediaPipe', 'SSE', 'Generative AI', 'Interactive Installation']
---

## 项目是什么

You in Parallel Universes 是我为 UCUG1505 Art final project 做的一件互动装置。观众走到摄像头前，用手势选一个视觉世界，再确认拍照。系统从照片中的姿态、服装和环境里取材，编一段属于这个人的故事，然后生成一张多格漫画。体验完成以后，作品还可以在装置的画廊里轮播。

我独立负责概念、前后端、模型接入、测试和现场调试。项目最后完成了课程展示，课程成绩是 A。作品的参与方式和现场输出见 [演示录像](https://www.bilibili.com/video/BV1JFLV6yEEF/)。

## 先决定观众怎样成为故事的一部分

课程要求里还有一个很重要的限制，作品在展览中要能通过手势完成体验。人走到装置前，首先需要看见自己的站位，也要知道系统有没有读懂自己的动作。拍照以后，故事和漫画还需要等待生成。整个过程因此要同时做好两件事，让观众知道什么时候可以作决定，也让人明白等待的这段时间系统正在做什么。

我最早做的是把随机谚语、用户照片和漫画故事组合起来。做了一段时间后，我发现谚语会提前规定故事要表达什么。模型得先解释谚语，再给照片中的人安排位置。照片里本来有可以发展成情节的表情或动作，却可能和谚语要表达的意思无关。后来我把随机性挪到故事的**世界设定**。观众仍能抽到出乎意料的题材，主题只规定这个世界的背景和视觉风格，人物与小故事由照片引出。这样一改，也就有了两个独立的工作。先决定故事发生在哪里，再用照片决定这个人在那里遇到了什么。

我在一次公开提交中把这次变化落实到界面和后端。界面加了主题抽取、确认和倒计时，后台把主题世界观接进脚本提示，把对应的视觉风格接进图像生成。等待阶段又用同一主题显示概念图和轮播画面。观众抽到的主题因此贯穿了屏幕、故事和图像。 [主题抽取与项目改名 PR](https://github.com/pheonix2006/You-in-parallel-universes/pull/1)

## 一个手势要经过哪些判断才会拍照

手势动作在网页里分两层处理。第一层是识别。MediaPipe Hands 给出手部关键点，前端根据手指的姿态判断当前更接近 OK、peace 还是摊开手掌。这个结果来自实时画面，短暂抖动或丢帧都可能影响识别。第二层才判断这个手势能不能在当前界面执行、需不需要保持一段时间。

在相机页面做 peace 手势会进入主题抽取。同一个手势在抽取页可以重抽，在画廊可以唤醒装置。摊开手掌用于退出抽取。确认拍照需要持续做 OK，进度环让人看到动作正在被确认。短时间丢失手部信号时，界面给恢复识别留出一点余量。动作已经生效后有短暂的冷却时段。倒计时和生成页面没有会触发新一轮工作的手势映射，多帧识别继续运行时也不会因为一个手势重复开始。 [手势与页面状态映射](https://github.com/pheonix2006/You-in-parallel-universes/blob/main/frontend/src/constants/gestureMap.ts) · [手势确认实现](https://github.com/pheonix2006/You-in-parallel-universes/blob/main/frontend/src/hooks/useGestureConfirm.ts)

```mermaid
flowchart TB
    Camera["相机就绪"] -->|"peace"| Draw["抽取主题"]
    Draw -->|"peace"| Draw
    Draw -->|"摊开手掌"| Camera
    Draw -->|"持续 OK 并确认主题"| Count["倒计时后拍照"]
    Camera -->|"持续 OK"| Count
    Count --> Generate["显示脚本和绘制进度"]
    Generate -->|"收到漫画地址"| Show["展示漫画"]
    Generate -->|"接到错误"| Camera
    Show -->|"持续 OK"| Camera
    Camera -->|"空闲"| Gallery["历史作品轮播"]
    Show -->|"空闲"| Gallery
    Gallery -->|"peace"| Camera
```

主题抽取是可选的。观众可以在相机页直接确认拍照，后台会为这一轮选择主题。如果观众已在页面确认主题，前端就把它随照片传给后端。每轮结束后回到相机页时，抽取结果也会被清理，避免下一个观众沿用上一轮的选择。相机组件则一直保持挂载。界面切到等待或画廊时，可以暂时隐藏这部分画面，回到相机页后继续用已有视频流。这样既能让初次体验的观众有更短的参与路径，也能让抽取、确认和重抽成为展览的一部分。 [前端页面状态与相机生命周期](https://github.com/pheonix2006/You-in-parallel-universes/blob/main/frontend/src/App.tsx)

## 一张照片怎样经过脚本和绘制

倒计时结束，前端从当前视频画面抓拍，把图片和可能已经选好的主题编号交给 FastAPI。后端用 LangGraph 组织脚本生成、图像提示构造、绘制和保存。**节点**是一个有具体输入和输出的步骤。脚本节点需要照片和世界设定，输出镜头数、有序分镜和每个画面的描述。绘制阶段需要这些分镜、视觉风格和参考图。把中间材料明确下来，后续就可以单独检查是脚本没有用上照片里的信息，还是从脚本转为图像提示时漏掉了内容。 [脚本节点](https://github.com/pheonix2006/You-in-parallel-universes/blob/main/backend/app/nodes/script_node.py) · [流程状态图](https://github.com/pheonix2006/You-in-parallel-universes/blob/main/backend/app/graphs/pipeline_graph.py)

主题包在这里有两种用途。世界设定会先交给写故事的模型，影响故事发生的环境和事件。视觉风格参与后面的出图，影响漫画应当呈现的样式。照片也出现两次，先让能读图的模型提取和内容相关的线索，再作为参考图交给绘制服务。因此，核对生成结果时可以先对照脚本有没有承接观众与场景线索，再看图像是否表达了脚本中的分镜。两步都有明确输入，修改它们造成的差别也可以分别观察。

<figure class="article-explainer" data-kind="layers" aria-label="两份输入怎样同时影响故事与漫画">
<figcaption><strong>同一张照片和同一个主题，在两个生成阶段各用一次</strong></figcaption>
<div class="explainer-grid" data-cols="2">
<section class="explainer-panel" data-tone="blue">
<h4>观众的照片</h4>
<ol class="explainer-flow">
<li><strong>写分镜时看内容</strong><span>从姿态、服装和场景提取能成为故事的细节。</span></li>
<li><strong>画漫画时看参考</strong><span>把照片同时提供给绘制服务，让画面能参考这位观众的形象。</span></li>
</ol>
</section>
<section class="explainer-panel" data-tone="teal">
<h4>本轮选中的主题</h4>
<ol class="explainer-flow">
<li><strong>写分镜时用世界设定</strong><span>给角色安排故事发生的环境与事件。</span></li>
<li><strong>画漫画时用视觉风格</strong><span>把主题的视觉要求和分镜一起组成绘制提示。</span></li>
</ol>
</section>
</div>
<p class="explainer-note">画面和故事对不上时，先看分镜用了哪些照片线索，再看出图时对应分镜和参考图有没有一起传过去。</p>
</figure>

```mermaid
flowchart TB
    Input["照片与主题编号"] --> Script["按世界设定写分镜"]
    Script --> Prompt["把分镜和视觉风格组合成绘制要求"]
    Prompt --> Limit{"绘制提示超过上限？"}
    Limit -->|"超过"| Condense["缩短绘制提示"]
    Limit -->|"合适"| Draw["用提示和参考图生成漫画"]
    Condense --> Draw
    Draw --> Result{"绘制结果"}
    Result -->|"取得图像"| Save["保存作品、缩略图和历史条目"]
    Result -->|"满足有限重试条件"| Revise["调整分镜后重新构造提示"]
    Revise --> Prompt
    Result -->|"其余失败"| End["结束这次生成"]
    Save --> Show["界面取得漫画地址"]
```

长分镜形成的绘制提示可能超出图像接口适用的长度。状态图会先判断长度，必要时经过压缩节点，再尝试绘制。图像生成也有一条有条件的改稿分支，只尝试有限的次数。这样的取舍保存了可单独检查的脚本，又让整条路径有明确的结束。要把画面交给现场屏幕，还要先将图像写入本地，得到可访问的漫画和缩略图地址，记录作品在历史列表中的位置。保存节点的输出才是界面展示和之后轮播的依据。 [提示构造](https://github.com/pheonix2006/You-in-parallel-universes/blob/main/backend/app/nodes/prompt_node.py) · [作品保存](https://github.com/pheonix2006/You-in-parallel-universes/blob/main/backend/app/nodes/save_node.py)

## 怎样让观众知道等待到了哪一步

网页用 **SSE**（Server-Sent Events，服务端发送事件）接收进度。一次拍照只需要发起一条生成请求。后台在不同阶段往同一个响应里写事件。主题确定后，页面显示本轮的视觉世界。脚本还在处理时，可以看到生成中的反馈。收到已经通过格式校验的脚本后，页面进入绘制阶段，并用主题场景轮播占住这段较长的等待。作品事件到达才显示最终图片。这样每次画面变化都对应后台实际达到的阶段。

这里有三个容易混的信号。脚本就绪意味着故事结构已生成。作品事件带有图片地址和历史标识，代表结果已走到保存节点。流结束表示响应可以收尾。前端通过作品事件切到漫画展示，后台抛异常时则按脚本服务、图片服务或其他错误向前端发事件，处理代码保留错误并把页面状态带回相机。等待、恢复和完成分别对应哪一项材料，可以沿接口直接核对。 [后端生成事件](https://github.com/pheonix2006/You-in-parallel-universes/blob/main/backend/app/routers/generate.py) · [浏览器事件解析](https://github.com/pheonix2006/You-in-parallel-universes/blob/main/frontend/src/services/api.ts)

| 观众看到的阶段 | 后台此时拿到了什么 | 为什么在此时更新 |
| --- | --- | --- |
| 主题背景出现 | 当前采用的主题名称与标识 | 让重抽、直接拍照和随机后备选择都对应到正确主题 |
| 从脚本等待切到场景轮播 | 已校验的多格脚本 | 说明故事第一段完成，后面在绘制 |
| 展示完整漫画 | 图片、缩略图和历史记录引用 | 画面可以读取，完成作品也有入口进入后续轮播 |
| 回到相机 | 本轮结束后的页面状态 | 让下一轮重新收集照片和主题 |

## 怎样定位一轮生成里的问题

我为后端保留了节点级输入输出，也就是 **trace**（执行轨迹）。收集器在运行时跟着图的节点更新，记录步骤名、输入、输出和执行结果，最后写为本地 JSONL，每行对应一份可独立读取的记录。也可以接入 LangSmith，查看同一轮里模型和服务的调用层次。对于本地记录，长图片字段会以占位信息表示，便于回看是否带了参考图。项目中真正有用的信息是每一步交出了什么，以及下一个节点实际拿到了什么。 [追踪收集器](https://github.com/pheonix2006/You-in-parallel-universes/blob/main/backend/app/graphs/trace_collector.py) · [本地轨迹存储](https://github.com/pheonix2006/You-in-parallel-universes/blob/main/backend/app/graphs/trace_store.py)

如果漫画的画面与故事无关，可以先回看脚本是否已经给出预期的分镜，再看出图输入是否包含那些分镜。如果图片生成完成但画廊找不到，可以沿保存输出检查作品和缩略图地址、历史条目是否存在。模型生成文字和图片可以换服务，但上游交给模型的任务和下游要消费的结构需要保留一致。通过这种方式，问题可以落到一层接口，也能把模型效果和工程故障分开处理。

## 测试怎样覆盖现场的交接

在做展览交互时，手势识别、动画和两次外部模型调用连在一起。每次修改都现场重跑的话，难以分清差异来自改动还是某次模型生成。前端测试分别检查手势算法、持续确认、页面状态和接口消费，再用浏览器测试覆盖核心交互。后端先单独测格式校验、提示构造、各节点路由和保存功能，再用有固定返回值的测试看整条流程能不能把数据交到下一步。

仓库里有一份完整生成的录制与回放测试。它把语言模型的脚本输出和图像服务的结果按调用顺序保存。回放时使用固定响应，检查结构化分镜的实际数量、必要字段以及保存后返回的图片、缩略图和历史标识。这条测试能在改动代码后检查节点间的约定，真实模型或新主题的画面效果仍要回到实际生成和展示中判断。 [生成流程回放测试](https://github.com/pheonix2006/You-in-parallel-universes/blob/main/tests/backend/integration/test_full_pipeline_contract.py)

## 这件作品验证了什么

实际交付是一件可供展示的课程装置，保留了公开演示。它让我把同一条生成过程从两种视角看清楚。观众依据手势提示和画面切换判断接下来要做什么。开发者依据脚本、图像与轨迹判断生成进行到哪一步。两边共用明确的状态交接，程序才可以在等待中持续给出反馈，发生问题也能回到具体环节对照。

如果把它长期用于公共场所，还会涉及现场拍摄告知、生成作品的保留和删除、外部服务如何处理参考图片。这些属于持续运行的设计范围。课程作品在受控的现场展示中完成了体验，代码、测试和演示保留了过程。 [源码](https://github.com/pheonix2006/You-in-parallel-universes) · [演示](https://www.bilibili.com/video/BV1JFLV6yEEF/)
