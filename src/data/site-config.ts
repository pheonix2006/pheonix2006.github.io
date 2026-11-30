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

type ResumeProject = {
  title: string;
  subtitle: string;
  period: string;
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
      title: 'AEvo 研究与 Pi-AEvo 课程项目',
      href: '/projects/pi-aevo',
      subtitle: '论文研究参与与自主分类研究智能体',
      period: '2026',
      stack: ['Pi Agent Core', '双层研究流程', '分类实验'],
      summary: '参与《Harnessing Agentic Evolution》相关研究，并在 Pi-AEvo 课程项目中应用实验反馈驱动的策略调整机制。实现支持自主选模和模型冻结的双层分类智能体，标题点击率比较的独立测试准确率为 73.70%。',
      related: { label: '阅读 AEvo 论文', href: 'https://arxiv.org/abs/2605.13821' },
    },
    {
      title: 'Terminal_World',
      subtitle: 'Agent 训练任务合成与交付',
      period: '2026',
      stack: ['GitHub PR', 'Harbor', '任务合成'],
      href: '/projects/terminal-world',
      summary: '参与将 GitHub PR 中的真实软件变更转化为可执行、可独立评分的训练任务，并参与题包验证、模型试跑和批次验收交付。',
    },
    {
      title: 'Harbor 与 Bohrium 评测工程',
      subtitle: '从题包到远程跑测与评分',
      period: '2026',
      stack: ['Harbor', 'Bohrium', 'Agent 评测'],
      href: '/projects/harbor-bohrium-evaluation',
      summary: '参与 Harbor 在 Bohrium 沙箱上的评测接入，以固定题包运行不同模型和 harness，复核评分、补评和最终结果。',
    },
    {
      title: 'Coding Synthesis',
      subtitle: '团队共享的单 PR 造题流水线',
      period: '2026',
      stack: ['GitHub PR', 'Harbor', '回归测试'],
      href: '/projects/coding-synthesis',
      summary: '核对团队共享的造题管线与真实样题，解释代码变更怎样转成可独立运行、评分的任务。',
    },
    {
      title: 'AutoWork',
      href: '/projects/autowork',
      subtitle: 'Agent 产品与会话工程',
      period: '2026',
      stack: ['Web 会话', '工具权限', '子代理'],
      summary: '参与 Chat Web 的项目与会话管理、流式输出和子代理运行，改进工具权限边界、审批恢复与取消行为。',
    },
    {
      title: 'AutoStudy / CanvasCLI',
      subtitle: '本地课程资料与学习工作流',
      period: '2026',
      stack: ['Canvas LMS', 'Python CLI', 'Agent Skills'],
      href: '/projects/auto-study-canvas-skills',
      summary: '将 Canvas 课程、公告和作业等来源接入本地工作流，改进课程材料调查、作业处理与下载错误报告。',
    },
    {
      title: '稀疏视角三维重建',
      href: '/projects/sparse-view-reconstruction',
      subtitle: '计算机视觉课程项目',
      period: '2026',
      stack: ['3D Gaussian Splatting', '视角合成', '受控实验'],
      summary: '参与稀疏视角重建的四场景对照，固定留出视角并对齐优化预算，比较重建与生成增强方法，保留论文审阅稿和同轨迹渲染演示。',
    },
    {
      title: 'GeoLife 出行方式识别',
      href: '/projects/geolife-robustness',
      subtitle: '轨迹退化下的模型鲁棒性',
      period: '2026',
      stack: ['轨迹分析', '机器学习', '鲁棒性评估'],
      summary: '在个人服务器实验中比较采样变稀和定位扰动对出行方式识别的影响，检验混合训练与测试时平滑在不同条件下的收益。',
    },
    {
      title: 'IoV 智能数据分析引擎',
      subtitle: 'Text2SQL 多智能体架构',
      period: '2025 - 2026',
      stack: ['LangGraph', 'Milvus', 'Code Agent', 'LLMs'],
      href: '/projects/iov-text2sql',
      summary: '为车联网分析场景构建意图路由、实体校验、Schema Linking、SQL 自修正和图表化洞察流程。',
    },
    {
      title: 'RAG 检索与评测框架',
      subtitle: '混合检索与自动化评测',
      period: '2025',
      stack: ['RAG', 'Milvus', 'BGE-M3', 'Rerank'],
      href: '/projects/dify-rag-system',
      summary: '实现混合向量检索、rerank、Azure LLM 接入和状态机式评测流程，用于端到端检查 RAG 效果。',
    },
    {
      title: 'Table2Image',
      href: '/projects/table2image',
      subtitle: '表格理解工作流',
      period: '2025',
      stack: ['LangGraph', 'LangSmith', 'PaddleOCR', 'VLMs'],
      summary: '参与复杂表格的多智能体推理流程，开发独立推理与答案检查演示，并追踪视觉定位、取数和计算各环节的结果。',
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
