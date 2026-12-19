/**
 * 文件功能：配置 Web-Presentation-site 的 VitePress 构建、导航、搜索和 GitHub Pages base。
 */
import { defineConfig } from 'vitepress';
import { generatedNav, generatedSidebar } from '../.generated/vitepress-data';

/** 规范化 GitHub Pages base，保证首尾斜杠符合 VitePress 要求。 */
function normalizeBase(base: string): string {
  const withLeadingSlash = base.startsWith('/') ? base : `/${base}`;
  return withLeadingSlash.endsWith('/') ? withLeadingSlash : `${withLeadingSlash}/`;
}

const siteBase = normalizeBase(process.env.SITE_BASE || '/web-presentation-site/');

/**
 * 读取工信部备案配置：
 * - 未设置 ICP_BEIAN 时注入空字符串，页脚对应备案项整体不渲染，等价于关闭开关；
 * - ICP_BEIAN_HREF 缺省指向工信部备案查询站。
 */
const beianNumber = (process.env.ICP_BEIAN || '').trim();
const beianHref = (process.env.ICP_BEIAN_HREF || 'https://beian.miit.gov.cn/').trim();

/** 公安备案号，形如「京公网安备 11010502030123号」；未设置时页脚不渲染该项。 */
const psbBeianNumber = (process.env.PSB_BEIAN || '').trim();

/**
 * 解析公安备案跳转地址：
 * - PSB_BEIAN_HREF 显式配置时优先使用；
 * - 否则取备案号中的数字编码，拼接公安备案查询链接；
 * - 号码里取不到编码时回落到公安备案首页。
 */
function resolvePsbBeianHref(): string {
  const configured = (process.env.PSB_BEIAN_HREF || '').trim();
  if (configured) {
    return configured;
  }
  const code = psbBeianNumber.match(/\d{6,}/)?.[0];
  return code
    ? `https://beian.mps.gov.cn/#/query/webSearch?code=${code}`
    : 'https://beian.mps.gov.cn/';
}

const psbBeianHref = resolvePsbBeianHref();

/** 内置公安备案徽标（官方警徽 20×20 PNG），随 site/public 一起发布，默认无需配置。 */
const DEFAULT_PSB_BEIAN_ICON = '/beian-psb.png';

/**
 * 解析公安备案徽标地址：
 * - 未配置时使用内置的官方警徽图标；
 * - 配置 off / none / false / 0 时关闭图标，页脚只展示备案号文字；
 * - 以 / 开头的站内路径会自动拼上站点 base，避免子路径部署时 404；
 * - 其余按原值使用，可填完整外链。
 */
function resolvePsbBeianIcon(): string {
  const configured = (process.env.PSB_BEIAN_ICON || '').trim();
  if (/^(off|none|false|0)$/i.test(configured)) {
    return '';
  }
  const iconPath = configured || DEFAULT_PSB_BEIAN_ICON;
  const isAbsolute = /^[a-z][a-z\d+\-.]*:/i.test(iconPath) || iconPath.startsWith('//');
  if (isAbsolute || !iconPath.startsWith('/')) {
    return iconPath;
  }
  return `${siteBase}${iconPath.slice(1)}`;
}

const psbBeianIcon = resolvePsbBeianIcon();

export default defineConfig({
  lang: 'zh-CN',
  title: 'Web-Presentation',
  description: 'AI 演示文稿创作平台项目主页与文档中心',
  base: siteBase,
  srcDir: '.generated',
  head: [['link', { rel: 'icon', type: 'image/svg+xml', href: `${siteBase}favicon.svg` }]],
  ignoreDeadLinks: true,
  lastUpdated: true,
  cleanUrls: false,
  vite: {
    define: {
      __SITE_BEIAN_NUMBER__: JSON.stringify(beianNumber),
      __SITE_BEIAN_HREF__: JSON.stringify(beianHref),
      __SITE_PSB_BEIAN_NUMBER__: JSON.stringify(psbBeianNumber),
      __SITE_PSB_BEIAN_HREF__: JSON.stringify(psbBeianHref),
      __SITE_PSB_BEIAN_ICON__: JSON.stringify(psbBeianIcon),
    },
  },
  markdown: {
    languageAlias: {
      env: 'dotenv',
    },
  },
  themeConfig: {
    logo: '/favicon.svg',
    nav: generatedNav,
    sidebar: generatedSidebar,
    search: {
      provider: 'local',
    },
    socialLinks: [
      { icon: 'github', link: 'https://github.com/LLMxPM/Web-Presentation' },
    ],
    editLink: {
      pattern: ({ filePath }) => {
        let sourcePath = filePath;
        if (filePath === 'index.md' || filePath === 'project-readme.md') {
          sourcePath = 'README.md';
        } else if (filePath === 'docs/index.md') {
          sourcePath = 'docs/README.md';
        } else if (filePath.startsWith('docs/') && filePath.endsWith('/index.md')) {
          sourcePath = `${filePath.slice(0, -'index.md'.length)}README.md`;
        }
        return `https://github.com/LLMxPM/Web-Presentation/edit/main/${sourcePath}`;
      },
      text: '在 GitHub 上编辑此页',
    },
    // 页脚由 theme/components/SiteFooter.vue 统一渲染（版权 + 工信部备案 + 公安备案）。
    // 这里不再配置 footer，避免默认 VPFooter 与自定义页脚重复。
  },
});
