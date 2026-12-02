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
    await expect(page.getByRole('heading', { name: '项目经历' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '技术方向' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'MindForge' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '深度赋智（DeepWisdom / Atoms）' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Cummins China' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Pi-AEvo 分类研究智能体' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'ClawEval 与 OpenClaw' })).toBeVisible();
    await expect(page.getByText(/LangGraph/).first()).toBeVisible();
    await expect(page.getByText(/Text2SQL/).first()).toBeVisible();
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

  test('homepage places education before experience', async ({ page }) => {
    await page.goto('/');

    const educationTop = await page.getByRole('heading', { name: '教育经历' }).evaluate((node) => node.getBoundingClientRect().top);
    const experienceTop = await page.getByRole('heading', { name: '实习经历' }).evaluate((node) => node.getBoundingClientRect().top);

    expect(educationTop).toBeLessThan(experienceTop);
  });

  test('about and contact expose resume information', async ({ page }) => {
    await page.goto('/about');

    await expect(page.getByText(/中国人民大学附属中学/)).toBeVisible();
    await expect(page.getByText('累计绩点 3.442/4.3')).toBeVisible();
    await expect(page.getByText('专业绩点 3.64/4.3（前 20%）', { exact: true })).toBeVisible();
    await expect(page.getByText(/英语：流利/)).toBeVisible();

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

  test('every homepage project card opens a project article', async ({ page, request }) => {
    await page.goto('/');
    const cards = page.locator('section[aria-labelledby="selected-projects"] article h3');
    const titles = await cards.count();
    const links = cards.getByRole('link');
    await expect(links).toHaveCount(titles);

    const entries = await links.evaluateAll((items) =>
      items.map((item) => item.getAttribute('href') ?? '')
    );
    for (const href of entries) {
      expect(href).toMatch(/^\/projects\/[^/]+$/);
      const response = await request.get(href);
      expect(response.ok(), href).toBe(true);
      expect(await response.text()).toContain('class="prose-content"');
    }
  });

  test('project lists use the last participation date rather than the article date', async ({ page }) => {
    const readDates = (selector: string) => page.locator(selector).evaluateAll((nodes) =>
      nodes.map((node) => [
        node.querySelector('h2 a, h3 a')?.getAttribute('href') ?? '',
        node.querySelector('time')?.getAttribute('datetime') ?? '',
      ] as const)
    );
    const datesInOrder = (entries: Array<readonly [string, string]>) =>
      entries.slice(1).every(([, date], index) => entries[index][1].localeCompare(date) >= 0);

    await page.goto('/projects');
    const projects = await readDates('.preview-list article');
    expect(projects.length).toBeGreaterThan(0);
    expect(datesInOrder(projects)).toBe(true);
    const datesByProject = new Map(projects);
    expect(datesByProject.get('/projects/autowork')).toBe('2026-07-02');
    expect(datesByProject.get('/projects/auto-study-canvas-skills')).toBe('2026-10');
    expect(projects.every(([, date]) => date > '2026-06-17')).toBe(true);

    await page.goto('/');
    const homepage = await readDates('section[aria-labelledby="selected-projects"] article');
    expect(homepage.length).toBeGreaterThan(0);
    expect(datesInOrder(homepage)).toBe(true);
    for (const [href, date] of homepage) {
      expect(date, href).toBe(datesByProject.get(href));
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
  });

  test('older and undated projects have no homepage card, listing entry or detail route', async ({ page, request }) => {
    const excluded = [
      'magicpose', 'you-in-parallel-universes', 'dify-rag-system', 'ai-agent-framework',
      'table2image', 'iov-text2sql', 'coding-synthesis',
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
  });

  test('blog detail preserves the real AORCHESTRA article', async ({ page }) => {
    await page.goto('/blog/aorchestra');

    await expect(page.getByRole('heading', { name: 'AORCHESTRA 如何按需创建子智能体' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '系统架构与四元组' })).toBeVisible();
    await expect(page.getByText(/SWE-Bench|GAIA|Terminal Bench/).first()).toBeVisible();
  });

  test('mobile homepage has no horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(overflow).toBe(false);
  });
});
