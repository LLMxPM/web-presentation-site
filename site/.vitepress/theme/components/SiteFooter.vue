<!-- 文件功能：渲染站点页脚，把版权、工信部备案号和公安备案号排在同一行；未配置的备案项自动隐藏。 -->
<template>
  <footer class="site-footer">
    <span class="site-footer-copyright">© 2026 LLMxPM · Web-Presentation</span>
    <a
      v-if="beianNumber"
      class="site-footer-beian"
      :href="beianHref"
      target="_blank"
      rel="noopener noreferrer"
    >{{ beianNumber }}</a>
    <a
      v-if="psbBeianNumber"
      class="site-footer-beian site-footer-psb"
      :href="psbBeianHref"
      target="_blank"
      rel="noopener noreferrer"
    >
      <img
        v-if="psbBeianIcon && !iconFailed"
        class="site-footer-psb-icon"
        :src="psbBeianIcon"
        alt=""
        aria-hidden="true"
        @error="iconFailed = true"
      />
      <span>{{ psbBeianNumber }}</span>
    </a>
  </footer>
</template>

<script setup lang="ts">
/**
 * 备案号与跳转地址来自 config.mts 的 vite.define 注入：
 * 未配置时注入空字符串，页面只保留已配置的备案项与版权信息。
 * 公安备案的跳转地址缺省按备案号推导，徽标缺省使用内置的官方警徽。
 */
import { ref } from 'vue';

const beianNumber = __SITE_BEIAN_NUMBER__;
const beianHref = __SITE_BEIAN_HREF__;
const psbBeianNumber = __SITE_PSB_BEIAN_NUMBER__;
const psbBeianHref = __SITE_PSB_BEIAN_HREF__;
const psbBeianIcon = __SITE_PSB_BEIAN_ICON__;

/** 徽标加载失败时置位，避免页脚出现破图。 */
const iconFailed = ref(false);
</script>
