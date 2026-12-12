/**
 * 文件功能：将历史模板包（schema v1-v4）自动升级为当前主应用要求的 schema v5。
 *
 * 转换仅作用于已解压的模板包目录：补齐 slideshow 与 audio_settings 默认值、
 * 剔除 v3/v4 已废弃放映字段（并把 media_end/timeline_end 降级为 manual）、
 * 规整 v1 扁平组件目录。主包已是 v5 时原样跳过，不重压缩。
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { writeTemplateZip } from './template-zip-writer.mjs';
import { extractZipEntries, readZipEntries } from './zip-reader.mjs';

export const TARGET_TEMPLATE_SCHEMA_VERSION = 5;
export const SUPPORTED_SOURCE_SCHEMA_VERSIONS = ['1', '2', '3', '4', '5'];

const VALID_TRANSITION_EFFECTS = new Set(['none', 'fade', 'push']);
const VALID_ADVANCE_MODES = new Set(['manual', 'timer', 'scene_end']);

const TRANSITION_DURATION_MIN_MS = 100;
const TRANSITION_DURATION_MAX_MS = 2000;
const ADVANCE_DELAY_MIN_MS = 1000;
const ADVANCE_DELAY_MAX_MS = 3600000;
const COMPLETION_DELAY_MIN_MS = 0;
const COMPLETION_DELAY_MAX_MS = 3600000;

export const DEFAULT_SLIDESHOW = {
  transition: { effect: 'fade', duration_ms: 400 },
  advance: { mode: 'manual', delay_ms: 5000, completion_delay_ms: 300 },
  loop: false,
};

export const DEFAULT_AUDIO_SETTINGS = {
  master_volume_percent: 100,
  narration_volume_percent: 100,
  effects_volume_percent: 30,
  cue_bindings: [],
};

/**
 * 若 ZIP 所有条目均被同一顶层目录包裹，去掉该顶层目录以兼容整文件夹压缩。
 * @param {Array<{ name: string, isDirectory: boolean, size: number, content: Buffer }>} entries
 */
export function stripSingleRootDirectory(entries) {
  const fileEntries = entries.filter((entry) => !entry.isDirectory && entry.name.includes('/'));
  if (fileEntries.length === 0) {
    return entries;
  }

  const firstSegment = fileEntries[0].name.split('/')[0];
  const allWrapped = entries.every((entry) => entry.name === firstSegment || entry.name.startsWith(`${firstSegment}/`));
  if (!allWrapped) {
    return entries;
  }

  return entries
    .map((entry) => ({
      ...entry,
      name: entry.name === firstSegment ? '' : entry.name.slice(firstSegment.length + 1),
    }))
    .filter((entry) => entry.name);
}

/**
 * 规范化过渡动画配置为 schema 4（模板包 schema 5 要求）口径。
 * @param {unknown} raw
 */
export function normalizeTransition(raw) {
  if (!isPlainObject(raw)) {
    return { ...DEFAULT_SLIDESHOW.transition };
  }
  const effect = VALID_TRANSITION_EFFECTS.has(raw.effect) ? raw.effect : 'fade';
  if (effect === 'none') {
    return { effect: 'none', duration_ms: 0 };
  }
  const durationMs = clampInteger(
    raw.duration_ms,
    TRANSITION_DURATION_MIN_MS,
    TRANSITION_DURATION_MAX_MS,
    DEFAULT_SLIDESHOW.transition.duration_ms,
  );
  return { effect, duration_ms: durationMs };
}

/**
 * 规范化翻页推进配置，移除 v3/v4 旧超时字段并将已删除模式降级为 manual。
 * @param {unknown} raw
 */
export function normalizeAdvance(raw) {
  if (!isPlainObject(raw)) {
    return { value: { ...DEFAULT_SLIDESHOW.advance }, migratedLegacyMode: false };
  }
  const rawMode = typeof raw.mode === 'string' ? raw.mode : '';
  const migratedLegacyMode = Boolean(rawMode) && !VALID_ADVANCE_MODES.has(rawMode);
  const mode = VALID_ADVANCE_MODES.has(rawMode) ? rawMode : 'manual';
  const delayMs = clampInteger(
    raw.delay_ms,
    ADVANCE_DELAY_MIN_MS,
    ADVANCE_DELAY_MAX_MS,
    DEFAULT_SLIDESHOW.advance.delay_ms,
  );
  const completionDelayMs = clampInteger(
    raw.completion_delay_ms,
    COMPLETION_DELAY_MIN_MS,
    COMPLETION_DELAY_MAX_MS,
    DEFAULT_SLIDESHOW.advance.completion_delay_ms,
  );
  return {
    value: {
      mode,
      delay_ms: delayMs,
      completion_delay_ms: completionDelayMs,
    },
    migratedLegacyMode,
  };
}

/**
 * 规范化项目默认放映配置，缺失时补齐 schema 5 默认值，旧版字段予以清理。
 * @param {unknown} raw
 */
export function normalizeSlideshow(raw) {
  if (!isPlainObject(raw)) {
    return { value: structuredClone(DEFAULT_SLIDESHOW), migratedLegacyMode: false };
  }
  const transition = normalizeTransition(raw.transition);
  const advanceResult = normalizeAdvance(raw.advance);
  return {
    value: {
      transition,
      advance: advanceResult.value,
      loop: Boolean(raw.loop),
    },
    migratedLegacyMode: advanceResult.migratedLegacyMode,
  };
}

/**
 * 规范化项目音频配置，缺失时补齐默认音量与空 cue 绑定列表。
 * @param {unknown} raw
 */
export function normalizeAudioSettings(raw) {
  if (!isPlainObject(raw)) {
    return structuredClone(DEFAULT_AUDIO_SETTINGS);
  }
  const cueBindings = Array.isArray(raw.cue_bindings)
    ? raw.cue_bindings
      .filter((item) => isPlainObject(item) && typeof item.key === 'string' && typeof item.asset_name === 'string')
      .map((item) => ({
        key: item.key,
        asset_name: item.asset_name,
        gain_percent: clampInteger(item.gain_percent, 0, 100, 100),
      }))
    : [];
  return {
    master_volume_percent: clampInteger(raw.master_volume_percent, 0, 100, DEFAULT_AUDIO_SETTINGS.master_volume_percent),
    narration_volume_percent: clampInteger(raw.narration_volume_percent, 0, 100, DEFAULT_AUDIO_SETTINGS.narration_volume_percent),
    effects_volume_percent: clampInteger(raw.effects_volume_percent, 0, 100, DEFAULT_AUDIO_SETTINGS.effects_volume_percent),
    cue_bindings: cueBindings,
  };
}

/**
 * 递归规范化路由树中的放映覆盖配置：分组清理覆盖，叶子路由按 schema 5 口径收敛。
 * @param {unknown} routesPayload
 */
export function normalizeRouteOverrides(routesPayload) {
  if (!isPlainObject(routesPayload) || !Array.isArray(routesPayload.routes)) {
    return { payload: routesPayload, changed: false };
  }

  let changed = false;

  function visit(items) {
    if (!Array.isArray(items)) {
      return;
    }
    for (const item of items) {
      if (!isPlainObject(item)) {
        continue;
      }
      if (item.route_type === 'group') {
        if (item.transition !== null && item.transition !== undefined) {
          item.transition = null;
          changed = true;
        }
        if (item.advance !== null && item.advance !== undefined) {
          item.advance = null;
          changed = true;
        }
        visit(item.children);
        continue;
      }

      if (item.transition !== null && item.transition !== undefined) {
        const nextTransition = normalizeTransition(item.transition);
        if (!jsonEquals(item.transition, nextTransition)) {
          item.transition = nextTransition;
          changed = true;
        }
      }
      if (item.advance !== null && item.advance !== undefined) {
        const { value: nextAdvance } = normalizeAdvance(item.advance);
        if (!jsonEquals(item.advance, nextAdvance)) {
          item.advance = nextAdvance;
          changed = true;
        }
      }
    }
  }

  const nextPayload = structuredClone(routesPayload);
  visit(nextPayload.routes);
  return { payload: nextPayload, changed };
}

/**
 * 将 schema v1 扁平组件目录 `components/<code>/*` 迁入 `components/<code>/v/<versionNo>/*`。
 * @param {string} extractedDirectory
 */
export async function migrateV1ComponentDirectories(extractedDirectory) {
  const componentsRoot = path.join(extractedDirectory, 'components');
  let entries;
  try {
    entries = await fs.readdir(componentsRoot, { withFileTypes: true });
  } catch (error) {
    if (error?.code === 'ENOENT') {
      return false;
    }
    throw error;
  }

  let migrated = false;
  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }
    const componentDir = path.join(componentsRoot, entry.name);
    const flatMetadataPath = path.join(componentDir, 'component.json');
    let rawMeta;
    try {
      rawMeta = await fs.readFile(flatMetadataPath, 'utf8');
    } catch (error) {
      if (error?.code === 'ENOENT') {
        continue;
      }
      throw error;
    }

    const parsedMeta = JSON.parse(rawMeta);
    const versionNo = Number.isInteger(Number(parsedMeta?.source_version_no)) && Number(parsedMeta.source_version_no) > 0
      ? Number(parsedMeta.source_version_no)
      : 1;
    const versionDir = path.join(componentDir, 'v', String(versionNo));
    await fs.mkdir(versionDir, { recursive: true });

    const children = await fs.readdir(componentDir, { withFileTypes: true });
    for (const child of children) {
      if (child.name === 'v') {
        continue;
      }
      await fs.rename(path.join(componentDir, child.name), path.join(versionDir, child.name));
    }
    migrated = true;
  }

  return migrated;
}

/**
 * 将已解压到目录的模板包从 schema v1-v4 升级到 v5；若已是 v5 则不修改任何文件。
 * @param {string} extractedDirectory
 */
export async function upgradeExtractedTemplateToV5(extractedDirectory) {
  const manifestPath = path.join(extractedDirectory, 'manifest.json');
  const manifest = await readJsonObjectFile(manifestPath, 'manifest.json');
  const fromVersion = Number(manifest.schema_version);

  if (fromVersion === TARGET_TEMPLATE_SCHEMA_VERSION) {
    return { upgraded: false, fromVersion: TARGET_TEMPLATE_SCHEMA_VERSION, toVersion: TARGET_TEMPLATE_SCHEMA_VERSION, changes: [] };
  }
  if (!Number.isInteger(fromVersion) || !['1', '2', '3', '4'].includes(String(fromVersion))) {
    throw new Error(`不支持升级的模板包 schema_version：${manifest.schema_version ?? '空'}。`);
  }

  const changes = [];

  if (fromVersion === 1) {
    const moved = await migrateV1ComponentDirectories(extractedDirectory);
    if (moved) {
      changes.push('迁移 v1 组件目录结构到 v/<version_no>');
    }
  }

  const projectPath = path.join(extractedDirectory, 'project', 'project.json');
  const project = await readJsonObjectFile(projectPath, 'project/project.json');
  const nextProject = { ...project };
  const slideshowResult = normalizeSlideshow(project.slideshow);
  if (!isPlainObject(project.slideshow)) {
    changes.push('补齐默认 slideshow 配置');
  } else if (!jsonEquals(project.slideshow, slideshowResult.value)) {
    changes.push(slideshowResult.migratedLegacyMode ? '将旧放映推进模式降级为 manual 并清理废弃字段' : '规范化 slideshow 配置为 schema 4');
  }
  nextProject.slideshow = slideshowResult.value;

  const nextAudioSettings = normalizeAudioSettings(project.audio_settings);
  if (!isPlainObject(project.audio_settings)) {
    changes.push('补齐默认 audio_settings 配置');
  } else if (!jsonEquals(project.audio_settings, nextAudioSettings)) {
    changes.push('规范化 audio_settings 配置');
  }
  nextProject.audio_settings = nextAudioSettings;
  await writeJsonFile(projectPath, nextProject);

  const routesPath = path.join(extractedDirectory, 'project', 'routes.json');
  const routes = await readJsonObjectFile(routesPath, 'project/routes.json');
  const routeResult = normalizeRouteOverrides(routes);
  if (routeResult.changed) {
    await writeJsonFile(routesPath, routeResult.payload);
    changes.push('规范化路由放映覆盖配置');
  }

  const nextManifest = { ...manifest, schema_version: TARGET_TEMPLATE_SCHEMA_VERSION };
  await writeJsonFile(manifestPath, nextManifest);
  changes.push(`manifest.schema_version ${fromVersion} -> ${TARGET_TEMPLATE_SCHEMA_VERSION}`);

  return {
    upgraded: true,
    fromVersion,
    toVersion: TARGET_TEMPLATE_SCHEMA_VERSION,
    changes,
  };
}

/**
 * 就地将模板 ZIP 文件升级为 schema v5；已是 v5 时跳过写回，不触发重压缩。
 * @param {string} zipPath
 * @param {{ tempRoot: string, dryRun?: boolean }} options
 */
export async function upgradeTemplateZipFile(zipPath, { tempRoot, dryRun = false }) {
  const buffer = await fs.readFile(zipPath);
  const entries = stripSingleRootDirectory(readZipEntries(buffer));
  const manifestEntry = entries.find((entry) => !entry.isDirectory && entry.name === 'manifest.json');
  if (!manifestEntry) {
    throw new Error(`模板包缺少 manifest.json：${zipPath}`);
  }
  const manifest = JSON.parse(manifestEntry.content.toString('utf8'));
  const fromVersion = Number(manifest?.schema_version);
  if (fromVersion === TARGET_TEMPLATE_SCHEMA_VERSION) {
    return {
      upgraded: false,
      fromVersion: TARGET_TEMPLATE_SCHEMA_VERSION,
      toVersion: TARGET_TEMPLATE_SCHEMA_VERSION,
      size: buffer.length,
      changes: [],
    };
  }

  const workDir = path.join(tempRoot, `upgrade-${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`);
  const extractedDir = path.join(workDir, 'extracted');
  const nextZipPath = path.join(workDir, 'upgraded.wptemplate.zip');
  await fs.mkdir(extractedDir, { recursive: true });

  try {
    await extractZipEntries(entries, extractedDir);
    const result = await upgradeExtractedTemplateToV5(extractedDir);
    await writeTemplateZip(extractedDir, nextZipPath);
    const stat = await fs.stat(nextZipPath);
    if (!dryRun) {
      await replaceFile(nextZipPath, zipPath);
    }
    return {
      ...result,
      size: Number(stat.size) || 0,
    };
  } finally {
    await fs.rm(workDir, { recursive: true, force: true }).catch(() => undefined);
  }
}

/** 用新文件原子替换旧文件；Windows 下若被占用或跨盘符则回退为复制覆写。 */
async function replaceFile(sourcePath, targetPath) {
  try {
    await fs.rename(sourcePath, targetPath);
    return;
  } catch (error) {
    if (error?.code !== 'EPERM' && error?.code !== 'EBUSY' && error?.code !== 'EXDEV') {
      throw error;
    }
  }
  await fs.copyFile(sourcePath, targetPath);
  await fs.rm(sourcePath, { force: true });
}

/** 读取并校验 JSON 对象文件。 */
async function readJsonObjectFile(filePath, label) {
  const raw = await fs.readFile(filePath, 'utf8');
  const value = JSON.parse(raw);
  if (!isPlainObject(value)) {
    throw new Error(`${label} 必须是 JSON 对象。`);
  }
  return value;
}

/** 按项目约定写入格式化 UTF-8 JSON 文件。 */
async function writeJsonFile(filePath, payload) {
  await fs.writeFile(filePath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
}

/** 将输入裁剪为闭区间整数；非有限数字回退默认值。 */
function clampInteger(value, min, max, fallback) {
  if (typeof value === 'boolean' || value === null || value === undefined || value === '') {
    return fallback;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return fallback;
  }
  const intValue = Math.trunc(num);
  return Math.min(max, Math.max(min, intValue));
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function jsonEquals(left, right) {
  return JSON.stringify(left) === JSON.stringify(right);
}
