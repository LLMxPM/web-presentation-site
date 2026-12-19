<!-- 文件功能：渲染 Web-Presentation 站点首页，采用通栏交替视觉节奏呈现 Hero 作品展台、演示视频、精选案例、Bento 核心能力、双主题架构图、创作链路与部署终端。 -->
<template>
  <main class="site-page home-page" aria-label="Web-Presentation 首页">
    <!-- Hero 首屏：开放式通栏点阵网格 + 真实案例叠层展台 -->
    <section class="home-hero" aria-label="平台宣传">
      <div class="site-container home-hero-grid">
        <div class="home-hero-copy">
          <div class="home-hero-pill">
            <span class="home-hero-pill-dot" aria-hidden="true"></span>
            <span>Web-Presentation · 开源 AI 演示文稿引擎</span>
          </div>
          <h1 class="home-hero-title">
            <span class="home-hero-title-accent">可复用资产</span>、<br>精细调整的 AI 演示文稿平台
          </h1>
          <p class="home-hero-tagline">
            把资源、组件、主题与字体沉淀成工作空间资产，让 AI 在明确约束下稳定产出可编辑 PPTX 与图文页面。
          </p>
          <div class="home-hero-actions" aria-label="首页操作">
            <a class="site-btn site-btn-primary site-btn-lg" :href="siteUrl('/docs/user/demo-guide.html')">在线 Demo</a>
            <a class="site-btn site-btn-lg" :href="siteUrl('/showcases.html')">查看案例</a>
            <a class="site-btn site-btn-ghost site-btn-lg" :href="githubUrl" target="_blank" rel="noreferrer">GitHub ↗</a>
          </div>
          <div class="home-hero-meta" aria-label="平台亮点">
            <span>私有化单容器部署</span>
            <span>wp CLI 支持</span>
            <span>导出可编辑 PPTX</span>
          </div>
        </div>

        <figure v-if="heroDeckShowcases.length > 0" class="home-hero-deck" aria-label="平台真实生成案例预览">
          <a
            v-for="(item, index) in heroDeckShowcases"
            :key="item.slug"
            class="home-deck-card"
            :class="[`is-slot-${index}`, isPortrait(item) ? 'is-ratio-portrait' : 'is-ratio-landscape']"
            :href="siteUrl(item.detailPath)"
            :aria-label="`查看案例：${item.title}`"
          >
            <img :src="siteUrl(item.coverPath)" :alt="`${item.title} 封面`">
            <span class="home-deck-card-label">
              <span>{{ item.title }}</span>
              <em>{{ item.aspectRatio || `${item.pageCount}P` }}</em>
            </span>
          </a>
          <div class="home-deck-badge">
            <span>均由平台真实生成 · 单份</span>
            <strong>&lt; ¥1</strong>
          </div>
        </figure>
      </div>
    </section>

    <!-- 平台演示视频 -->
    <section class="site-band site-band-alt" aria-labelledby="home-demo-title">
      <div class="site-container">
        <div class="site-section-head">
          <p class="site-eyebrow">Platform Demo</p>
          <h2 id="home-demo-title">一段话，5 页可编辑 PPT</h2>
          <p class="site-section-desc">完整创作流程真实录屏，从提示词输入、版式自检到成品预览，单份成本不到 1 元。</p>
        </div>
        <div class="home-window-frame">
          <div class="home-window-bar">
            <span class="site-window-dots" aria-hidden="true"><i></i><i></i><i></i></span>
            <span class="home-window-title">web-presentation / platform-demo.mp4</span>
            <span class="home-window-tag">真实录屏</span>
          </div>
          <div class="home-demo-player">
            <video
              controls
              playsinline
              preload="metadata"
              :poster="siteUrl('/assets/平台演示-封面.jpg')"
            >
              <source :src="siteUrl('/assets/平台演示.mp4')" type="video/mp4">
              您的浏览器暂不支持视频播放，请
              <a :href="siteUrl('/assets/平台演示.mp4')">下载平台演示视频</a>后观看。
            </video>
          </div>
        </div>
      </div>
    </section>

    <!-- 精选案例 -->
    <section class="site-band" aria-labelledby="home-showcase-title">
      <div class="site-container">
        <div class="site-section-head site-section-head-inline">
          <div>
            <p class="site-eyebrow">Showcases</p>
            <h2 id="home-showcase-title">平台真实案例</h2>
            <p class="site-section-desc">覆盖横版课件、论文汇报与竖版宣传图，全部由平台生成并支持在线预览与模板复用。</p>
          </div>
          <a class="site-btn site-btn-sm" :href="siteUrl('/showcases.html')">查看全部案例 →</a>
        </div>
        <div v-if="featuredShowcases.length > 0" class="home-showcase-grid">
          <ShowcaseCard v-for="showcase in featuredShowcases" :key="showcase.slug" :showcase="showcase" />
        </div>
        <div v-else class="site-empty">
          <h3>还没有可展示的案例</h3>
          <p>运行 <code>pnpm run manage:showcases</code> 打开本地管理页，导入模板包后即可生成案例卡片。</p>
        </div>
      </div>
    </section>

    <!-- 核心能力：12 栏非对称 Bento Grid -->
    <section class="site-band site-band-alt" aria-labelledby="home-capability-title">
      <div class="site-container">
        <div class="site-section-head">
          <p class="site-eyebrow">Core capabilities</p>
          <h2 id="home-capability-title">不是生成一份 PPT，而是沉淀一套创作系统</h2>
          <div class="home-scenario-chips" aria-label="适用场景">
            <span class="home-scenario-label">适用场景</span>
            <span v-for="scenario in scenarioLabels" :key="scenario">{{ scenario }}</span>
          </div>
        </div>
        <div class="home-bento-grid">
          <article
            v-for="capability in capabilities"
            :key="capability.title"
            class="home-bento-card"
            :class="[capability.wide ? 'is-wide' : 'is-narrow', { 'is-highlight': capability.highlight }]"
          >
            <span class="home-bento-tag">{{ capability.label }}</span>
            <h3>{{ capability.title }}</h3>
            <p>{{ capability.summary }}</p>
            <ul class="home-bento-list">
              <li v-for="item in capability.items" :key="item">{{ item }}</li>
            </ul>
          </article>
        </div>
      </div>
    </section>

    <!-- 四层协作架构 -->
    <section class="site-band" aria-labelledby="home-arch-title">
      <div class="site-container">
        <div class="site-section-head">
          <p class="site-eyebrow">Architecture</p>
          <h2 id="home-arch-title">Editor、Backend、Runtime、Renderer 四层协作</h2>
          <p class="site-section-desc">创作入口统一走 Backend 控制面，独立域预览与构建走 Runtime，截图与布局诊断交由 Renderer 执行。</p>
        </div>
        <figure class="home-arch-figure">
          <button
            type="button"
            class="home-arch-frame"
            aria-label="放大查看平台架构图"
            @click="openArchPreview"
          >
            <img
              class="home-arch-img-light"
              :src="archImageLight"
              alt="web-presentation 平台架构图：Editor、wp CLI 与 Backend、Runtime、Renderer 的协作关系"
              width="1600"
              height="900"
              loading="lazy"
            >
            <img
              class="home-arch-img-dark"
              :src="archImageDark"
              alt="web-presentation 平台架构图（暗色）：Editor、wp CLI 与 Backend、Runtime、Renderer 的协作关系"
              width="1600"
              height="900"
              loading="lazy"
            >
          </button>
          <figcaption>
            点击查看大图 ·
            <a :href="siteUrl('/docs/developer/architecture/overview.html')">阅读架构文档</a>
          </figcaption>
        </figure>
      </div>
    </section>

    <!-- 创作链路：横向四步连接时间线 -->
    <section class="site-band site-band-alt" aria-labelledby="home-workflow-title">
      <div class="site-container">
        <div class="site-section-head">
          <p class="site-eyebrow">Workflow</p>
          <h2 id="home-workflow-title">从资产到模板，四步闭环</h2>
        </div>
        <div class="home-flow-grid">
          <article v-for="step in flowSteps" :key="step.index" class="home-flow-step">
            <span class="home-flow-index">{{ step.index }}</span>
            <h3>{{ step.title }}</h3>
            <p>{{ step.summary }}</p>
          </article>
        </div>
      </div>
    </section>

    <!-- 一条命令私有化部署 -->
    <section class="site-band" aria-labelledby="home-start-title">
      <div class="site-container">
        <div class="home-start-card">
          <div class="home-start-head">
            <div>
              <p class="site-eyebrow">Get started</p>
              <h2 id="home-start-title">一条命令私有化部署</h2>
              <p class="home-start-desc">单容器起服务，首次启动自动生成管理员密码并持久化本地数据卷。</p>
            </div>
            <div class="home-start-chips" aria-label="部署与接入方式">
              <span v-for="item in startChips" :key="item">{{ item }}</span>
            </div>
          </div>

          <div class="home-terminal">
            <div class="home-terminal-bar">
              <span class="home-terminal-label">
                <span class="site-window-dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span>bash · sqlite-lite</span>
              </span>
              <button type="button" class="home-terminal-copy" aria-live="polite" @click="copyDeployCommand">
                {{ deployCopyText }}
              </button>
            </div>
            <pre class="home-terminal-code"><code>{{ deployCommand }}</code></pre>
          </div>

          <div class="home-start-links">
            <a
              v-for="link in resourceLinks"
              :key="link.title"
              class="home-start-link"
              :href="link.href"
              :target="link.external ? '_blank' : undefined"
              :rel="link.external ? 'noreferrer' : undefined"
            >
              <span class="home-start-link-copy">
                <strong>{{ link.title }}</strong>
                <span>{{ link.summary }}</span>
              </span>
              <span class="home-start-link-arrow" aria-hidden="true">→</span>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- 架构图大图灯箱（亮/暗主题自动切换对应 SVG） -->
    <ClientOnly>
      <Teleport to="body">
        <div
          v-if="isArchPreviewOpen"
          class="site-modal"
          role="dialog"
          aria-modal="true"
          aria-label="平台架构图大图"
        >
          <div class="site-modal-backdrop" role="presentation" @click="closeArchPreview" @wheel.prevent @touchmove.prevent></div>
          <img class="home-arch-modal-img home-arch-img-light" :src="archImageLight" alt="web-presentation 平台架构图">
          <img class="home-arch-modal-img home-arch-img-dark" :src="archImageDark" alt="web-presentation 平台架构图">
          <button type="button" class="home-arch-modal-close" @click="closeArchPreview">关闭</button>
        </div>
      </Teleport>
    </ClientOnly>
  </main>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue';
import { withBase } from 'vitepress';
import { showcaseSummaries, sourceMeta } from '../../../.generated/showcase-summaries';
import type { ShowcaseSummary } from '../../../.generated/showcase-summaries';
import ShowcaseCard from './ShowcaseCard.vue';

const showcasedCount = 3;
const githubUrl = `https://github.com/${sourceMeta.sourceRepo}`;
const archImageLight = withBase('/assets/platform-architecture.svg');
const archImageDark = withBase('/assets/platform-architecture-dark.svg');

/** 私有化部署命令：与源仓 README 的 SQLite Lite 单容器说明保持一致。 */
const deployCommand = [
  'docker run -d \\',
  '  --name web-presentation \\',
  '  --restart unless-stopped \\',
  '  -p 8080:80 \\',
  '  -v web-presentation-lite-data:/app/backend/data \\',
  '  llmxpm/web-presentation:sqlite-lite',
].join('\n');

const scenarioLabels = ['PPT 创作', '专题报告', '图文卡片', '团队资产管理'];

const capabilities = [
  {
    label: 'AI',
    title: 'AI 原生创作',
    summary: '在工作空间上下文中协作生成，自动完成版式检查与结构化微调。',
    items: ['组件、页面批量生成', '布局自检：超高 / 换行 / 堆叠', '可视化微调：文本 / 参数 / 样式'],
    wide: true,
    highlight: true,
  },
  {
    label: 'Assets',
    title: '资产复用',
    summary: '将资源、组件、主题和字体沉淀为可跨项目复用的资产库。',
    items: ['资源库与组件库', '主题、字体、样式库', '模板包导入与复用'],
    wide: false,
    highlight: false,
  },
  {
    label: 'Runtime',
    title: '预览与诊断',
    summary: '独立域 Runtime 实时预览，配合 Renderer 执行截图与版式诊断。',
    items: ['独立域 iframe 预览', '组件预览与截图预览', 'Playwright 截图诊断'],
    wide: false,
    highlight: false,
  },
  {
    label: 'Delivery',
    title: '可编辑交付',
    summary: '支持导出可编辑 PPTX、PDF 与独立静态构建包，衔接演示与二次编辑。',
    items: ['可编辑 PPTX / PDF', '构建产物 zip 下载', '旁白与 cue 音频'],
    wide: true,
    highlight: false,
  },
];

const flowSteps = [
  { index: '01', title: '组织资产', summary: '先把资源、组件、主题与字体沉淀入库，建立统一基线。' },
  { index: '02', title: 'AI 协作生成', summary: '注入工作空间上下文，按页生成并支持多轮改写。' },
  { index: '03', title: '预览与诊断', summary: 'Runtime 实时渲染预览，Renderer 自动排查溢出与重叠。' },
  { index: '04', title: '交付与复用', summary: '导出 PPTX 或静态包，并将成熟项目沉淀为可复用模板。' },
];

const startChips = ['SQLite Lite 单容器', '分服务部署', 'wp CLI 接入'];

const resourceLinks = [
  { title: '用户文档', summary: '平台概念、常用工作流与交付方式', href: withBase('/docs/user/'), external: false },
  { title: '部署指南', summary: 'SQLite Lite 单容器与分服务部署', href: withBase('/docs/deployment/lite/'), external: false },
  { title: 'GitHub', summary: '源码、License 与更新记录', href: githubUrl, external: true },
];

const isArchPreviewOpen = ref(false);
const deployCopyState = ref<'idle' | 'copied' | 'failed'>('idle');
let deployCopyTimer: ReturnType<typeof window.setTimeout> | undefined;

/** 部署命令复制按钮的文案状态。 */
const deployCopyText = computed(() => {
  if (deployCopyState.value === 'copied') {
    return '已复制';
  }
  if (deployCopyState.value === 'failed') {
    return '复制失败';
  }
  return '复制命令';
});

/** 首页精选案例优先取 featured，缺省时按生成脚本排序取前三个。 */
const featuredShowcases = computed(() => {
  const featured = showcaseSummaries.filter((showcase) => showcase.featured);
  return (featured.length > 0 ? featured : showcaseSummaries).slice(0, showcasedCount);
});

/**
 * 挑选 Hero 右侧叠层展台使用的真实案例封面：
 * 优先按「横版主卡 + 竖版副卡 + 另一张横/竖卡」混排，使首屏画幅丰富且不失衡。
 */
const heroDeckShowcases = computed<ShowcaseSummary[]>(() => {
  const withCover = showcaseSummaries.filter((item) => item.coverAvailable);
  const pool = [
    ...withCover.filter((item) => item.featured),
    ...withCover.filter((item) => !item.featured),
  ];
  if (pool.length === 0) {
    return [];
  }

  const landscapes = pool.filter((item) => !isPortrait(item));
  const portraits = pool.filter((item) => isPortrait(item));
  const picked: ShowcaseSummary[] = [];

  if (landscapes[0]) picked.push(landscapes[0]);
  if (portraits[0]) picked.push(portraits[0]);
  if (landscapes[1]) picked.push(landscapes[1]);

  for (const item of pool) {
    if (picked.length >= 3) break;
    if (!picked.some((existing) => existing.slug === item.slug)) {
      picked.push(item);
    }
  }

  return picked.slice(0, 3);
});

/** 判断案例封面是否为竖版画幅，用于展台卡片槽位比例匹配。 */
function isPortrait(item: ShowcaseSummary): boolean {
  if (item.pageWidth && item.pageHeight) {
    return item.pageHeight > item.pageWidth;
  }
  const match = item.aspectRatio?.match(/(\d+)\s*:\s*(\d+)/);
  if (!match) {
    return false;
  }
  return Number(match[2]) > Number(match[1]);
}

/** 统一锁定或恢复页面滚动，防止灯箱打开时背景跟随滚动。 */
function setPageScrollLocked(locked: boolean): void {
  if (typeof document === 'undefined') {
    return;
  }
  document.documentElement.classList.toggle('site-modal-open', locked);
}

/** 打开架构图大图并锁定页面滚动，避免背景跟随滚动。 */
function openArchPreview(): void {
  isArchPreviewOpen.value = true;
  setPageScrollLocked(true);
}

/** 关闭架构图大图并恢复页面滚动。 */
function closeArchPreview(): void {
  isArchPreviewOpen.value = false;
  setPageScrollLocked(false);
}

/** 复制部署命令，优先使用 Clipboard API，失败时回退到临时文本域。 */
async function copyDeployCommand(): Promise<void> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(deployCommand);
    } else {
      copyTextWithTextarea(deployCommand);
    }
    setDeployCopyState('copied');
  } catch {
    setDeployCopyState('failed');
  }
}

/** 在旧浏览器中通过隐藏文本域完成复制。 */
function copyTextWithTextarea(text: string): void {
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.left = '-9999px';
  document.body.appendChild(textarea);
  textarea.select();

  const copied = document.execCommand('copy');
  document.body.removeChild(textarea);

  if (!copied) {
    throw new Error('Copy command failed.');
  }
}

/** 更新复制按钮的短暂反馈状态。 */
function setDeployCopyState(state: 'copied' | 'failed'): void {
  deployCopyState.value = state;
  window.clearTimeout(deployCopyTimer);
  deployCopyTimer = window.setTimeout(() => {
    deployCopyState.value = 'idle';
    deployCopyTimer = undefined;
  }, 1800);
}

/** 大图打开时支持 Esc 关闭。 */
function handleKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && isArchPreviewOpen.value) {
    closeArchPreview();
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
  window.clearTimeout(deployCopyTimer);
  deployCopyTimer = undefined;
  setPageScrollLocked(false);
});

/** 将站内 public 路径转换为带 VitePress base 的可访问 URL。 */
function siteUrl(path: string): string {
  return withBase(path);
}
</script>
