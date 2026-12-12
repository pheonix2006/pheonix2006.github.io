import { expect, test } from '@playwright/test';

test.describe('Dante shell migration', () => {
  test('homepage presents the portfolio shell without mock starter identity', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/李行健|作品集|Xingjian Li/i);
    await expect(page.getByRole('navigation')).toBeVisible();
    await expect(page.getByRole('navigation').getByRole('link', { name: '项目' })).toBeVisible();
    await expect(page.getByRole('navigation').getByRole('link', { name: '博客' })).toBeVisible();
    await expect(page.getByRole('heading', { name: /李行健|Xingjian Li/ })).toBeVisible();
    await expect(page.getByText(/HKUST\(GZ\)|香港科技大学/).first()).toBeVisible();
    await expect(page.getByText(/Dean's List|春季学期/).first()).toBeVisible();
    await expect(page.getByText(/DeepWisdom|Atoms/).first()).toBeVisible();
    await expect(page.getByText('Astro Blog')).toHaveCount(0);
    await expect(page.getByText('hello@example.com')).toHaveCount(0);
    await expect(page.getByText('示例项目一')).toHaveCount(0);
  });

  test('homepage is structured like an online resume', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { name: '教育经历' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '实习经历' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '代表项目' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '技术方向' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'MindForge', exact: true })).toBeVisible();
    await expect(page.getByRole('heading', { name: '深度赋智（DeepWisdom）' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '康明斯（中国）投资有限公司' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '自主实验智能体', exact: true })).toBeVisible();
    await expect(page.getByText(/LangGraph/).first()).toBeVisible();
    await expect(page.getByText(/自然语言查数/)).toBeVisible();
  });

  test('homepage uses resume layout instead of landing page CTAs', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('.resume-home')).toBeVisible();
    await expect(page.locator('.resume-main-column')).toBeVisible();
    await expect(page.locator('.resume-side-column')).toBeVisible();
    await expect(page.getByRole('link', { name: 'View Projects' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'About Me' })).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'xli807@connect.hkust-gz.edu.cn' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Writing' })).toHaveCount(0);
  });

  test('homepage leads with the work focus and featured projects', async ({ page }) => {
    await page.goto('/');

    const educationTop = await page.getByRole('heading', { name: '教育经历' }).evaluate((node) => node.getBoundingClientRect().top);
    const experienceTop = await page.getByRole('heading', { name: '实习经历' }).evaluate((node) => node.getBoundingClientRect().top);

    const featuredTop = await page.getByRole('heading', { name: '代表项目' }).evaluate((node) => node.getBoundingClientRect().top);
    await expect(page.locator('.resume-summary')).toContainText('能力评估、模型后训练和任务构建');
    expect(featuredTop).toBeLessThan(experienceTop);
    expect(experienceTop).toBeLessThan(educationTop);
  });

  test('about and contact expose resume information', async ({ page }) => {
    await page.goto('/about');

    await expect(page.getByText(/中国人民大学附属中学/)).toBeVisible();
    await expect(page.getByText('累计绩点 3.442/4.3')).toBeVisible();
    await expect(page.getByText('专业绩点 3.64/4.3（前 20%）', { exact: true })).toBeVisible();
    await expect(page.getByText(/英语：大学授课语言/)).toBeVisible();
    await expect(page.getByText(/区分任务、执行框架和模型造成的失分/)).toBeVisible();
    await expect(page.getByText(/操作记录、工作区最终状态和交付物/)).toBeVisible();
    await expect(page.getByRole('link', { name: '车联网数据查询' })).toHaveAttribute('href', '/projects/iov-text2sql/');

    await page.goto('/contact');

    await expect(page.getByRole('heading', { name: 'Contact' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'xli807@connect.hkust-gz.edu.cn' })).toHaveAttribute(
      'href',
      'mailto:xli807@connect.hkust-gz.edu.cn'
    );
    await expect(page.getByText('+86 186-1071-8620')).toBeVisible();
    await expect(page.getByRole('link', { name: /github\.com\/pheonix2006/ })).toBeVisible();
  });

  test('projects listing shows real long-form project entries', async ({ page }) => {
    await page.goto('/projects');

    await expect(page.getByRole('heading', { name: /^(Projects|项目)$/i, level: 1 })).toBeVisible();
    await expect(page.locator('.preview-list a[href="/projects/claweval-openclaw"]').first()).toBeVisible();
    await expect(page.locator('.preview-list a[href="/projects/cowork-harbor-eval"]').first()).toBeVisible();
    await expect(page.getByText('Example Project')).toHaveCount(0);
  });

  test('the three featured homepage cards open their project articles', async ({ page, request }) => {
    await page.goto('/');
    const featured = page.getByRole('region', { name: '代表项目' });
    const links = featured.getByRole('heading', { level: 3 }).getByRole('link');
    await expect(links).toHaveText(['Harbor 评测工程', 'Terminal_World', '自主实验智能体']);
    await expect(featured.locator('.project-category-label')).toHaveText(['实习项目', '实习项目', '课内项目']);
    await expect(featured.getByRole('link', { name: '查看全部项目' })).toHaveAttribute('href', '/projects/');
    const entries = await links.evaluateAll((items) =>
      items.map((item) => item.getAttribute('href') ?? '')
    );
    expect(entries).toEqual(['/projects/harbor-bohrium-evaluation/', '/projects/terminal-world/', '/projects/pi-aevo/']);
    for (const href of entries) {
      const response = await request.get(href);
      expect(response.ok(), href).toBe(true);
      expect(await response.text()).toContain('class="prose-content"');
    }
  });

  test('the project directory groups recent and earlier entries in last-participation order', async ({ page }) => {
    const expected = [
      { title: '实习项目', entries: [
        ['harbor-bohrium-evaluation', '2026-12-02'], ['eda-task-review', '2026-11-27'], ['cowork-harbor-eval', '2026-11-05'],
        ['terminal-world', '2026-09-22'], ['claweval-openclaw', '2026-08-25'], ['autowork', '2026-07-02'],
        ['dify-rag-system', '2026-01-30'], ['iov-text2sql', '2026'],
      ] },
      { title: '课内项目', entries: [
        ['geolife-robustness', '2026-12-02'], ['pi-aevo', '2026-11-27'], ['sparse-view-reconstruction', '2026-11-25'],
        ['you-in-parallel-universes', '2026-05-16'], ['student-outcome-prediction', '2026-05-06'], ['plug-and-play-diffusion', '2025-12-13'],
      ] },
      { title: '个人与开源项目', entries: [
        ['auto-study-canvas-skills', '2026-10'], ['project-collaboration-kit', '2026-07-22'],
        ['ai-link-net', '2026-04-16'], ['verbal-duel', '2026-02-27'], ['openalita', '2025-07-09'],
      ] },
    ];
    await page.goto('/projects/');
    await expect(page.locator('.project-group-title')).toHaveText(expected.map(({ title }) => title));
    for (const { title, entries } of expected) {
      const group = page.getByRole('region', { name: title, exact: true });
      await expect(group.getByRole('heading', { name: title, level: 2 })).toBeVisible();
      const cards = group.getByRole('article');
      const links = cards.getByRole('heading', { level: 3 }).getByRole('link');
      expect(await links.evaluateAll((nodes) => nodes.map((node) => node.getAttribute('href'))))
        .toEqual(entries.map(([id]) => `/projects/${id}`));
      expect(await cards.locator('time').evaluateAll((nodes) => nodes.map((node) => node.getAttribute('datetime'))))
        .toEqual(entries.map(([, date]) => date));
      await expect(cards.locator('.project-category-label')).toHaveText(entries.map(() => title));
    }
  });

  test('a recent project has its article, source and working section navigation', async ({ page }) => {
    await page.goto('/projects/claweval-openclaw');

    await expect(page.getByRole('heading', { level: 1, name: /ClawEval/ })).toBeVisible();
    await expect(page.getByRole('link', { name: 'GitHub 仓库' })).toHaveAttribute('href', /github\.com\/pheonix2006\/claw-eval/);
    await page.getByText('项目目录', { exact: true }).click();
    const sections = page.getByRole('navigation', { name: '项目目录' }).getByRole('link');
    expect(await sections.count()).toBeGreaterThan(1);
    const firstHeading = await sections.first().innerText();
    await sections.first().click();
    await expect(page.getByRole('heading', { name: firstHeading, exact: true })).toBeInViewport();
    await expect(page.locator('.project-article .project-category-label')).toHaveText('实习项目');
    await page.getByRole('link', { name: '返回项目列表' }).click();
    await expect(page).toHaveURL(/\/projects\/#internship$/);
    await expect(page.getByRole('heading', { level: 2, name: '实习项目' })).toBeInViewport();
    await page.getByRole('navigation', { name: '项目分类' }).getByRole('link', { name: '课内项目' }).click();
    await expect(page).toHaveURL(/#school$/);
    await expect(page.getByRole('heading', { level: 2, name: '课内项目' })).toBeInViewport();
  });

  test('projects outside the public selection have no card, listing entry or detail route', async ({ page, request }) => {
    const excluded = [
      'example-project', 'magicpose', 'ai-agent-framework', 'table2image',
      'coding-synthesis', 'mindforge-research-site',
    ];
    for (const index of ['/', '/projects/']) {
      await page.goto(index);
      for (const slug of excluded) {
        await expect(page.locator(`a[href="/projects/${slug}"], a[href="/projects/${slug}/"]`)).toHaveCount(0);
      }
    }
    for (const slug of excluded) {
      expect((await request.get(`/projects/${slug}/`)).status(), slug).toBe(404);
    }
    const sitemap = await request.get('/sitemap-0.xml');
    expect(sitemap.ok()).toBe(true);
    const sitemapText = await sitemap.text();
    for (const slug of excluded) {
      expect(sitemapText).not.toContain(`/projects/${slug}`);
    }
  });

  test('the autonomous experiment article leads with the research question and credits its source', async ({ page }) => {
    await page.goto('/projects/pi-aevo/');
    const header = page.locator('.project-article header');
    await expect(header.getByRole('heading', { level: 1 })).toHaveText('自主实验智能体如何决定下一步实验');
    await expect(header.locator('.project-category-label')).toHaveText('课内项目');
    await expect(header).not.toContainText('77.41%');
    await expect(page.getByRole('link', { name: /AEvo 论文/ })).toHaveAttribute('href', 'https://arxiv.org/abs/2605.13821');
    await expect(page.locator('.prose-content table')).toContainText('77.41%');
  });

  test('homepage and about offer the same resume PDF for viewing and downloading', async ({ page, request }) => {
    const pdfPath = '/files/resume/xingjian-li-resume-zh.pdf';
    for (const url of ['/', '/about/']) {
      await page.goto(url);
      const links = page.getByRole('group', { name: '个人简历' });
      await expect(links.getByRole('link', { name: '查看简历（PDF）' })).toHaveAttribute('href', pdfPath);
      const downloadLink = links.getByRole('link', { name: '下载简历' });
      await expect(downloadLink).toHaveAttribute('href', pdfPath);
      await expect(downloadLink).toHaveAttribute('download', '李行健-个人简历.pdf');
    }
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('link', { name: '下载简历' }).click(),
    ]);
    expect(download.suggestedFilename()).toBe('李行健-个人简历.pdf');
    expect(await download.failure()).toBeNull();

    const response = await request.get(pdfPath);
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('application/pdf');
    expect((await response.body()).subarray(0, 5).toString()).toBe('%PDF-');
  });

  test('homepage and about link to the public DeepWisdom internship certificate', async ({ page, request }) => {
    const certificatePath = '/files/certificates/deepwisdom-shenzhen-internship-certificate-2026-redacted.pdf';
    for (const url of ['/', '/about/']) {
      await page.goto(url);
      const link = page.getByRole('link', { name: /实习证明（公开版）/ });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute('href', certificatePath);
      await expect(page.getByText('2026.05.27 – 2026.08.25')).toBeVisible();
    }
    const response = await request.get(certificatePath);
    expect(response.ok()).toBe(true);
    expect(response.headers()['content-type']).toContain('application/pdf');
  });

  test('blog detail preserves the real AORCHESTRA article', async ({ page }) => {
    await page.goto('/blog/aorchestra');

    await expect(page.getByRole('heading', { name: 'AORCHESTRA 如何按需创建子智能体' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '系统架构与四元组' })).toBeVisible();
    await expect(page.getByText(/SWE-Bench|GAIA|Terminal Bench/).first()).toBeVisible();
  });

  test('mobile project groups fit the viewport and support category navigation', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    for (const url of ['/', '/projects/']) {
      await page.goto(url);
      expect(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth)).toBe(false);
    }
    const schoolLink = page.getByRole('navigation', { name: '项目分类' }).getByRole('link', { name: '课内项目' });
    await schoolLink.focus();
    await schoolLink.press('Enter');
    const schoolHeading = page.getByRole('heading', { level: 2, name: '课内项目' });
    await expect(schoolHeading).toBeInViewport();
    await expect(schoolHeading).toBeFocused();
  });
});
