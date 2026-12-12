export type NavLink = {
  text: string;
  href: string;
};

export type SocialLink = NavLink & {
  label: string;
};

export type ProofLink = {
  label: string;
  href: string;
};

export const projectCategoryLabels = {
  internship: '实习项目',
  school: '课内项目',
  personal: '个人与开源项目',
  other: '其他项目',
} as const;

type ResumeProject = {
  category: keyof typeof projectCategoryLabels;
  title: string;
  subtitle: string;
  stack: string[];
  summary: string;
  href: string;
  related?: ProofLink;
};

export const siteConfig = {
  website: 'https://pheonix2006.github.io',
  title: '李行健｜个人作品集',
  shortTitle: '李行健',
  description: '李行健的个人主页、项目作品、技术文章与工程实践记录。',
  author: '李行健',
  resume: {
    href: '/files/resume/xingjian-li-resume-zh.pdf',
    filename: '李行健-个人简历.pdf',
  },
  profile: {
    name: '李行健',
    englishName: 'Xingjian Li',
    alternateName: 'Daniel Li',
    handle: 'pheonix2006',
    role: '人工智能本科 · Agent 模型与系统',
    education: '香港科技大学（广州）人工智能本科在读',
    educationPeriod: '2024.09 - 预计 2028.07',
    highlights: [
      '2025-2026 春季学期 Dean\'s List',
      '本科入学全额奖学金',
      'MindForge · 智能体模型后训练与能力评估',
    ],
  },
  contact: {
    email: 'xli807@connect.hkust-gz.edu.cn',
    phone: '+86 186-1071-8620',
    github: 'https://github.com/pheonix2006',
    location: '广州 / 深圳',
  },
  education: [
    {
      school: '香港科技大学（广州）',
      degree: '人工智能工学学士（BEng）· 科技创新班',
      period: '2024.09 - 预计 2028.07',
      location: '广州',
      details: ['累计绩点 3.442/4.3', '专业绩点 3.64/4.3（前 20%）', '本科入学全额奖学金', '2025-2026 春季学期 Dean\'s List'],
      proofs: [] satisfies ProofLink[],
    },
    {
      school: '中国人民大学附属中学',
      degree: '数理实验班',
      period: '2020.09 - 2024.06',
      location: '北京',
      details: ['高考 658 分（北京市排名 2000）'],
      proofs: [
        {
          label: '高考成绩截图',
          href: '/images/proofs/gaokao-score-2024.png',
        },
      ] satisfies ProofLink[],
    },
  ],
  experience: [
    {
      company: 'MindForge',
      role: '专业级环境与数据标准',
      period: '2026.09 - 至今',
      location: '',
      bullets: [
        '参与工作型 Agent 模型的后训练项目，承担软件工程方向的能力评估与失败模式分析。',
        '在 Terminal-Bench 4、DeepSWE 等基准上建立基座模型与 SFT 版本的同题对照，分析能力变化，为训练迭代提供反馈。',
        '参与构建训练任务与工作环境，结合模型表现和验收要求协助改进题面、评分标准与难度，并开展金融任务的交付质检。',
      ],
      proofs: [] satisfies ProofLink[],
    },
    {
      company: '深度赋智（DeepWisdom / Atoms）',
      role: 'Research Engineer Intern',
      period: '2026.05 - 2026.09',
      location: '深圳',
      bullets: [
        '参与长程智能体的 SFT／RL 后训练项目，比较训练版本与基座模型在多类任务上的表现，分析工具使用与长程执行中的失败模式。',
        '参与 SFT 训练轨迹准备，分析数据质量与模型失败之间的关联，为后训练数据迭代提供依据。',
        '参与多智能体系统和低代码生成平台研发，涉及 Agent 编排、工具调用和业务工作流。',
      ],
      proofs: [] satisfies ProofLink[],
    },
    {
      company: 'Cummins China',
      role: 'AI 实习生（LLM）',
      period: '2025.08 - 2026.05',
      location: '北京',
      bullets: ['参与 LangGraph RAG 工作流开发，实施多路检索与自动化评测。', '搭建并测试面向财务、IoV/IT 场景的多智能体 Text2SQL 流程，并用图表呈现分析结果。', '使用 Selenium 和 PyGUI 实现 RPA 自动化流程，优化重复业务操作。'],
      proofs: [
        {
          label: '实习证明',
          href: '/files/certificates/cummins-china-internship-certificate-2026-redacted.pdf',
        },
      ] satisfies ProofLink[],
    },
  ],
  resumeProjects: [
    {
      title: 'Project Collaboration Kit',
      category: 'personal',
      href: '/projects/project-collaboration-kit',
      subtitle: '让人和 AI 接续工作的开源模板',
      stack: ['Git', 'Markdown', '项目协作'],
      summary: '整理跨会话项目的交接结构，从当前状态定位进行中的计划、已完成的改动和验证依据。',
    },
    {
      title: '数字电路任务复核',
      category: 'internship',
      href: '/projects/eda-task-review',
      subtitle: '电路规格、仿真与综合评分',
      stack: ['RTL', 'Yosys', '任务评测'],
      summary: '参与电路任务的试跑与题面复核，对照接口、时序和实际验收，梳理功能正确性与综合计数的评分范围。',
    },
    {
      title: 'Pi-AEvo 分类研究智能体',
      category: 'school',
      href: '/projects/pi-aevo',
      subtitle: '从分类实验到可独立运行的模型',
      stack: ['Pi Agent Core', '双层研究流程', '分类实验'],
      summary: '与队友构建能设计实验、比较候选并交付模型的研究智能体。最终版本在标题点击率比较和优惠券接受预测上的独立测试准确率分别为 77.41% 和 78.83%。',
      related: { label: '阅读 AEvo 论文', href: 'https://arxiv.org/abs/2605.13821' },
    },
    {
      title: 'Terminal_World',
      category: 'internship',
      subtitle: 'Agent 训练任务合成与交付',
      stack: ['GitHub PR', 'Harbor', '任务合成'],
      href: '/projects/terminal-world',
      summary: '从软件变更、仓库研究和科学计算素材构建可执行任务。参与题包验证、模型试跑和交付，检查助手能否根据题面工作，以及评分程序能否判断交付结果。',
    },
    {
      title: 'Harbor 与 Bohrium 评测工程',
      category: 'internship',
      subtitle: '从题包到远程跑测与评分',
      stack: ['Harbor', 'Bohrium', 'Agent 评测'],
      href: '/projects/harbor-bohrium-evaluation',
      summary: '参与 Harbor 在 Bohrium 沙箱上的评测接入，以固定题包运行不同模型和 harness，复核评分、补评和最终结果。',
    },
    {
      title: 'AutoWork',
      category: 'internship',
      href: '/projects/autowork',
      subtitle: '处理文件和多步任务的 AI 工作台',
      stack: ['AI 工作台', '项目协作', '任务执行'],
      summary: '在一个项目里告诉 AI 要做什么、给它可用的材料，再打开它交付的文件继续工作。参与网页端项目与会话管理，以及任务过程中的用户操作。',
    },
    {
      title: 'AutoStudy / CanvasCLI',
      category: 'personal',
      subtitle: '本地课程资料与学习工作流',
      stack: ['Canvas LMS', 'Python CLI', 'Agent Skills'],
      href: '/projects/auto-study-canvas-skills',
      summary: '将 Canvas 课程、公告和作业等来源接入本地工作流，改进课程材料调查、作业处理与下载错误报告。',
    },
    {
      title: '稀疏视角三维重建',
      category: 'school',
      href: '/projects/sparse-view-reconstruction',
      subtitle: '计算机视觉课程项目',
      stack: ['3D Gaussian Splatting', '视角合成', '受控实验'],
      summary: '用少量实拍照片重建三维场景，再从留出的真实相机位置检验效果。参与四个场景的受控实验，比较加入生成图片和继续用实拍图训练的收益。',
    },
    {
      title: 'GeoLife 出行方式识别',
      category: 'school',
      href: '/projects/geolife-robustness',
      subtitle: '轨迹退化下的模型鲁棒性',
      stack: ['轨迹分析', '机器学习', '鲁棒性评估'],
      summary: '先在个人实验中检验定位扰动，再与团队比较稀疏采样和中途断讯。用分类准确性与可判轨迹比例解释 GPS 记录变差后，哪些出行方式最难认。',
    },
    {
      title: 'ClawEval 与 OpenClaw',
      category: 'internship',
      href: '/projects/claweval-openclaw',
      subtitle: '模拟工作环境中的智能体评测',
      stack: ['任务环境', '模拟服务', '行为与结果评分'],
      summary: '在模拟办公环境中运行智能体任务，用实际操作、服务状态和交付结果检查任务完成情况。参与 OpenClaw 的附件接入和评分材料归档。',
    },
    {
      title: 'Cowork Harbor Eval',
      category: 'internship',
      href: '/projects/cowork-harbor-eval',
      subtitle: '办公任务的多基准评测',
      stack: ['Harbor', '办公任务', '原生评分'],
      summary: '将多种办公任务接入同一运行入口，保留各自的材料、阶段顺序和验收规则。参与真实小样本运行和产物复核。',
    },
    {
      title: '车联网自然语言数据查询',
      category: 'internship',
      href: '/projects/iov-text2sql',
      subtitle: '从业务问题到可核查的查询和图表',
      stack: ['Text2SQL', '数据分析', '车联网'],
      summary: '在康明斯实习期间参与自然语言查询与可视化，沿业务问题核对数据库字段、统计口径和图表结果。',
    },
    {
      title: '检索增强问答与评测',
      category: 'internship',
      href: '/projects/dify-rag-system',
      subtitle: '从文档证据回查问答结果',
      stack: ['RAG', 'Milvus', 'Dify', 'LangGraph'],
      summary: '参与多路检索问答与自动化评测。在公开实现中把混合检索、重排、批量比较和证据回查接成一条流程。',
    },
    {
      title: 'You in Parallel Universes',
      category: 'school',
      href: '/projects/you-in-parallel-universes',
      subtitle: '现场展出的 AI 互动漫画装置',
      stack: ['手势交互', '生成式视觉', 'LangGraph'],
      summary: '独立制作互动装置，让观众用手势选主题并拍照，再把自己的故事变成可以当场观看的漫画。',
    },
    {
      title: '学生学业结果预测',
      category: 'school',
      href: '/projects/student-outcome-prediction',
      subtitle: '用逐类错误理解分类模型的变化',
      stack: ['表格机器学习', '多分类', '模型评估'],
      summary: '用同一批测试记录比较分类规则，结合逐类错误解释为何总体分数上升时，仍可能有一类受到影响。',
    },
    {
      title: '扩散模型图像编辑复现',
      category: 'school',
      href: '/projects/plug-and-play-diffusion',
      subtitle: '什么时候应保留参考图的结构',
      stack: ['扩散模型', '图像编辑', '论文复现'],
      summary: '复现 Plug-and-Play Diffusion Features，比较不同特征和注入时机对原图构图及目标外观的影响。',
    },
    {
      title: 'AI-Link-Net',
      category: 'personal',
      href: '/projects/ai-link-net',
      subtitle: '跨主机协作的多智能体工作台',
      stack: ['多代理协作', '会话连续性', '消息路由'],
      summary: '参与早期版本的会话连续性改进，让工作台在重新打开或服务重启后仍能找到原来的执行记录。',
    },
    {
      title: 'Verbal Duel',
      category: 'personal',
      href: '/projects/verbal-duel',
      subtitle: '在浏览器里练习场景英语对话',
      stack: ['语音交互', '场景练习', '浏览器'],
      summary: '把场景卡、语音角色扮演和简短练习反馈串起来，参与场景保存与语音会话流程的实现。',
    },
    {
      title: 'OpenAlita',
      category: 'personal',
      href: '/projects/openalita',
      subtitle: '多步资料查询与批量评测续跑',
      stack: ['AI 智能体', '资料查询', '批量评测'],
      summary: '为开源助手补充批量评测的续跑逻辑，使中断后可以接着原来的结果运行尚未处理的题目。',
    },
  ] satisfies ResumeProject[],
  skillGroups: [
    {
      title: '模型后训练与能力评估',
      items: ['SFT／RL 后训练项目', '训练轨迹质量分析', '基座与训练版本对照', 'Harbor'],
    },
    {
      title: 'AI Agent 与 RAG',
      items: ['LangGraph', 'ReAct', '多智能体编排', 'RAG', 'Milvus', '自动化评测'],
    },
    {
      title: 'AI 原生工程',
      items: ['Claude Code', 'Vibe Coding', 'Spec Coding', 'MCP Skills', 'Progressive Disclosure'],
    },
    {
      title: '深度学习与系统',
      items: ['PyTorch', 'Python', 'C++', 'Linux', 'Docker', '自动化测试'],
    },
    {
      title: '数据与交互',
      items: ['Text2SQL', 'Code Agent', 'Schema Linking', 'VLMs', 'PaddleOCR', '数据合成'],
    },
  ],
  aiToolingInvestments: [
    {
      name: 'ChatGPT Pro / Codex',
      cost: '$200 / 月',
      summary: '使用 Pro 前沿模型和 Codex 最大访问权限，支撑代码阅读、重构、测试验证和方案推演。',
      screenshots: [
        {
          label: 'ChatGPT Pro 截图',
          href: '/images/proofs/chatgpt-pro-codex-subscription.png',
        },
      ] satisfies ProofLink[],
    },
    {
      name: 'GLM Max Coding Plan',
      cost: '¥469 / 月',
      summary: '接入 Claude Code 使用，用于中大型 Repo 深度开发、长上下文代码理解和多模型交叉验证。',
      screenshots: [
        {
          label: 'GLM Max 截图',
          href: '/images/proofs/bigmodel-glm-max-subscription.png',
        },
      ] satisfies ProofLink[],
    },
  ],
  languages: ['英语：流利，课程教学语言', '中文：母语'],
  hero: {
    eyebrow: '个人作品集',
    title: '李行健 / Xingjian Li',
    text: '香港科技大学（广州）人工智能本科在读。目前关注 Agent 模型后训练、能力评估与训练任务建设，也做过多智能体系统、RAG 和 Text2SQL 项目。',
    primaryAction: { text: '查看项目', href: '/projects' },
    secondaryAction: { text: '关于我', href: '/about' },
  },
  navLinks: [
    { text: '首页', href: '/' },
    { text: '项目', href: '/projects' },
    { text: '博客', href: '/blog' },
    { text: '关于', href: '/about' },
    { text: '联系', href: '/contact' },
  ] satisfies NavLink[],
  socialLinks: [
    { text: 'GitHub', label: 'GitHub 主页', href: 'https://github.com/pheonix2006' },
  ] satisfies SocialLink[],
  projectsPerPage: 12,
  postsPerPage: 12,
};

export default siteConfig;
