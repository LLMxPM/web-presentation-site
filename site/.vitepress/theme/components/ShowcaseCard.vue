<!-- 文件功能：渲染首页和案例列表页复用的画廊式案例卡片，展台式封面兼容横竖版画幅且标签不遮挡封面。 -->
<template>
  <article class="showcase-card" :class="{ 'showcase-card-featured': showcase.featured }">
    <a class="showcase-card-link" :href="siteUrl(showcase.detailPath)">
      <span class="showcase-cover">
        <img v-if="showcase.coverAvailable" :src="siteUrl(showcase.coverPath)" :alt="`${showcase.title} 封面`" loading="lazy">
        <span v-else class="showcase-cover-empty">暂无主图</span>
        <span class="showcase-cover-badge">{{ formatRatio(showcase) }}</span>
      </span>

      <span class="showcase-card-body">
        <span class="showcase-card-title-row">
          <span class="showcase-card-heading">{{ showcase.title }}</span>
          <span v-if="showcase.featured" class="showcase-card-featured-badge">精选</span>
        </span>
        <span class="showcase-card-summary">{{ formatSummary(showcase.summary) }}</span>
        <span v-if="showcase.tags.length > 0" class="showcase-card-tags" aria-label="案例标签">
          <span v-for="tag in showcase.tags.slice(0, 3)" :key="tag">{{ tag }}</span>
        </span>
        <span class="showcase-card-meta-line" aria-label="案例关键数据">
          <template v-for="(item, index) in metaItems" :key="item.key">
            <span v-if="index > 0" class="showcase-card-meta-sep" aria-hidden="true">·</span>
            <span><strong>{{ item.value }}</strong>{{ item.suffix }}</span>
          </template>
        </span>
      </span>
    </a>

    <div class="showcase-card-actions">
      <a
        v-if="showcase.previewAvailable"
        class="site-btn site-btn-sm site-btn-primary"
        :href="siteUrl(showcase.previewPath)"
        target="_blank"
        rel="noreferrer"
      >
        在线预览
      </a>
      <a
        class="site-btn site-btn-sm"
        :class="{ 'site-btn-primary': !showcase.previewAvailable }"
        :href="siteUrl(showcase.detailPath)"
      >
        查看详情
      </a>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { withBase } from 'vitepress';
import type { ShowcaseSummary } from '../../../.generated/showcase-summaries';

const props = defineProps<{
  showcase: ShowcaseSummary;
}>();

/** 精简的底部元数据行；主题缺失时直接省略，不再错误回退为分类造成重复。 */
const metaItems = computed(() => {
  const items: Array<{ key: string; value: string; suffix: string }> = [];
  if (props.showcase.pageCount) {
    items.push({ key: 'pages', value: String(props.showcase.pageCount), suffix: ' 页' });
  }
  if (props.showcase.category) {
    items.push({ key: 'category', value: props.showcase.category, suffix: '' });
  }
  const theme = props.showcase.themeNames[0]?.trim();
  if (theme && theme !== props.showcase.category) {
    items.push({ key: 'theme', value: theme, suffix: '' });
  }
  return items;
});

/** 格式化卡片摘要，缺失时给出稳定占位说明，避免卡片主体塌陷。 */
function formatSummary(value: string): string {
  return value || '包含项目配置、主图与可复用的项目模板包。';
}

/** 格式化封面角标，优先展示项目画幅比例。 */
function formatRatio(showcase: ShowcaseSummary): string {
  if (showcase.aspectRatio) {
    return showcase.aspectRatio;
  }
  return showcase.pageWidth && showcase.pageHeight ? `${showcase.pageWidth}×${showcase.pageHeight}` : '模板包';
}

/** 将站内 public 路径转换为带 VitePress base 的可访问 URL。 */
function siteUrl(path: string): string {
  return withBase(path);
}
</script>
