/**
 * 文件功能：批量将站点存量案例的 template.wptemplate.zip 从旧版 schema 升级到 schema v5。
 *
 * 仅重写发生升级的 ZIP 并同步更新对应 showcase.json 的 template.size；
 * 保留原有 updatedAt、createdAt 与 importedAt，避免打乱站点展示顺序。
 * 支持 `--dry-run` 预演检查而不写入任何文件。
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathExists, siteRoot } from './shared/site-utils.mjs';
import {
  listShowcaseSlugs,
  publicShowcaseRoot,
  readShowcaseRecord,
  templatePackageFileName,
  writeShowcaseRecord,
} from './shared/showcase-store.mjs';
import { upgradeTemplateZipFile } from './shared/template-schema-upgrade.mjs';

const dryRun = process.argv.includes('--dry-run');
const tempRoot = path.join(siteRoot, '.manage-staging');

async function main() {
  const slugs = await listShowcaseSlugs();
  if (slugs.length === 0) {
    console.log('未发现案例记录。');
    return;
  }

  let upgradedCount = 0;
  let skippedCount = 0;

  for (const slug of slugs) {
    const record = await readShowcaseRecord(slug);
    if (!record) {
      continue;
    }

    const packageFile = String(record?.template?.file || templatePackageFileName).trim() || templatePackageFileName;
    const zipPath = path.join(publicShowcaseRoot, slug, packageFile);
    if (!(await pathExists(zipPath))) {
      console.warn(`[跳过] ${slug}：缺少模板包 ${zipPath}`);
      skippedCount += 1;
      continue;
    }

    const previousSize = (await fs.stat(zipPath)).size;
    const result = await upgradeTemplateZipFile(zipPath, { tempRoot, dryRun });
    if (!result.upgraded) {
      console.log(`[已是 v5] ${slug}（${previousSize} B）`);
      skippedCount += 1;
      continue;
    }

    upgradedCount += 1;
    if (!dryRun) {
      const nextRecord = {
        ...record,
        template: {
          ...(record.template && typeof record.template === 'object' ? record.template : {}),
          file: packageFile,
          size: result.size,
        },
      };
      await writeShowcaseRecord(slug, nextRecord);
    }

    console.log(
      `[${dryRun ? '预演升级' : '已升级'}] ${slug}: v${result.fromVersion} -> v${result.toVersion} (${previousSize} B -> ${result.size} B) | ${result.changes.join('；')}`,
    );
  }

  console.log(`完成：${dryRun ? '预演' : '升级'} ${upgradedCount} 个案例，跳过 ${skippedCount} 个案例。`);
}

await main();
