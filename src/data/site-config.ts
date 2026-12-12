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

export type ProjectCategory = keyof typeof projectCategoryLabels;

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
    role: '港科大（广州）人工智能本科',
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
        '在同一批编程题上比较基座模型与监督微调版本，找出训练前后作答出现差异的环节。',
        '核对题目是否可解、评分规则是否正确，再结合评分明细、工具调用和中间结果，区分任务、执行框架和模型造成的失分。',
        '参与构建金融和芯片设计任务，把业务要求和工程规格变成智能体可以执行的任务，明确交付物和验收条件。',
      ],
      proofs: [] satisfies ProofLink[],
      projects: [
        { label: '金融任务验收', href: '/blog/financial-agent-quality-review/' },
        { label: '数字电路任务验收', href: '/projects/eda-task-review/' },
      ],
    },
    {
      company: '深度赋智（DeepWisdom）',
      role: 'Research Engineer Intern',
      period: '2026.05.27 – 2026.08.25',
      location: '深圳',
      bullets: [
        '参与多步任务智能体的监督微调和强化学习。回看作答中最早出错的工具调用和它对后续步骤的影响，据此整理训练轨迹、改进任务。',
        '评估智能体的办公协作能力，结合操作记录、工作区最终状态和交付物，判断它是否完成用户委托。',
      ],
      proofs: [
        {
          label: '实习证明（公开版）',
          href: '/files/certificates/deepwisdom-shenzhen-internship-certificate-2026-redacted.pdf',
        },
      ] satisfies ProofLink[],
      projects: [] satisfies ProofLink[],
    },
    {
      company: '康明斯（中国）投资有限公司',
      role: 'AI Intern – LLM',
      period: '2025.08 - 2026.05',
      location: '北京',
      bullets: [
        '开发和测试面向财务、车联网团队的自然语言查数流程。先核对业务条件，信息不足时追问，再定位数据表和字段、生成并校验 SQL，最后用图表呈现结果。',
        '参与文档问答工作流开发，用 LangGraph 组织多路检索，并通过自动化测试检查更新后的检索和回答。',
      ],
      proofs: [
        {
          label: '实习证明',
          href: '/files/certificates/cummins-china-internship-certificate-2026-redacted.pdf',
        },
      ] satisfies ProofLink[],
      projects: [
        { label: '车联网数据查询', href: '/projects/iov-text2sql/' },
        { label: '检索问答与评测', href: '/projects/dify-rag-system/' },
      ],
    },
  ],
  featuredProjects: [
    {
      id: 'harbor-bohrium-evaluation',
      title: 'Harbor 评测工程',
      summary: '从一次跑测的记录看，怎样区分程序跑通、任务完成和分数可比。',
    },
    {
      id: 'terminal-world',
      title: 'Terminal_World',
      summary: '把真实的软件改动做成训练任务，再用原始工作区和参考解检验评分是否可靠。',
    },
    {
      id: 'pi-aevo',
      title: '自主实验智能体',
      summary: '让智能体在有限预算内根据已有结果选择下一步，最后交付可独立验证的模型。',
    },
  ],
  projectCategories: {
    'project-collaboration-kit': 'personal',
    'eda-task-review': 'internship',
    'pi-aevo': 'school',
    'terminal-world': 'internship',
    'harbor-bohrium-evaluation': 'internship',
    'autowork': 'internship',
    'auto-study-canvas-skills': 'personal',
    'sparse-view-reconstruction': 'school',
    'geolife-robustness': 'school',
    'claweval-openclaw': 'internship',
    'cowork-harbor-eval': 'internship',
    'iov-text2sql': 'internship',
    'dify-rag-system': 'internship',
    'you-in-parallel-universes': 'school',
    'student-outcome-prediction': 'school',
    'plug-and-play-diffusion': 'school',
    'ai-link-net': 'personal',
    'verbal-duel': 'personal',
    'openalita': 'personal',
  } satisfies Record<string, ProjectCategory>,
  skillGroups: [
    {
      title: '模型与智能体工具',
      items: ['PyTorch', 'Harbor', 'LangGraph', 'Milvus'],
    },
    {
      title: '工程开发',
      items: ['Python', 'C++', 'Linux', 'Docker'],
    },
  ],
  aiToolingInvestments: [
    {
      name: 'ChatGPT Pro / Codex',
      summary: '用于阅读代码、比较重构方案和补充测试。',
      screenshots: [
        {
          label: 'ChatGPT Pro 截图',
          href: '/images/proofs/chatgpt-pro-codex-subscription.png',
        },
      ] satisfies ProofLink[],
    },
    {
      name: 'GLM Max Coding Plan',
      summary: '接入 Claude Code，用于理解较大的代码库和交叉检查改动。',
      screenshots: [
        {
          label: 'GLM Max 截图',
          href: '/images/proofs/bigmodel-glm-max-subscription.png',
        },
      ] satisfies ProofLink[],
    },
  ],
  languages: ['中文：母语', '英语：大学授课语言'],
  hero: {
    eyebrow: '个人作品集',
    title: '李行健 / Xingjian Li',
    text: '我主要做 AI 智能体能力评估、模型后训练和任务构建，关注怎样根据作答和执行记录定位失分原因。',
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
