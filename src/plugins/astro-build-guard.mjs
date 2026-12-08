import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

/**
 * Astro Integration: 静态产物正文 Markdown 符号泄露门禁检查
 * 
 * 作用：在 astro build 完成后扫描 dist 目录下的全部 HTML，
 * 剔除 <script>、<style>、<code>、<pre> 等合法代码标签后，
 * 若发现正文渲染文本中仍存在未解析的 Markdown 粗体标记 `**`，
 * 则在控制台清晰打印出错位置并终止构建（process.exit(1)）。
 */
export default function buildGuard() {
  return {
    name: 'astro-build-guard',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const leakedList = [];

        function scanDir(currentDir) {
          const entries = fs.readdirSync(currentDir, { withFileTypes: true });
          for (const entry of entries) {
            const fullPath = path.join(currentDir, entry.name);
            if (entry.isDirectory()) {
              scanDir(fullPath);
            } else if (entry.name.endsWith('.html')) {
              checkHtml(fullPath);
            }
          }
        }

        function checkHtml(filePath) {
          const html = fs.readFileSync(filePath, 'utf8');

          // 移除不需要检查的非正文标签：脚本、样式、预格式化代码、行内代码
          const cleanHtml = html
            .replace(/<script[\s\S]*?<\/script>/gi, '')
            .replace(/<style[\s\S]*?<\/style>/gi, '')
            .replace(/<pre[\s\S]*?<\/pre>/gi, '')
            .replace(/<code[\s\S]*?<\/code>/gi, '');

          // 提取纯文本内容
          const textOnly = cleanHtml.replace(/<[^>]+>/g, ' ');

          let searchIndex = 0;
          while ((searchIndex = textOnly.indexOf('**', searchIndex)) !== -1) {
            const start = Math.max(0, searchIndex - 25);
            const end = Math.min(textOnly.length, searchIndex + 45);
            const snippet = textOnly.substring(start, end).replace(/\s+/g, ' ').trim();
            const relativePath = path.relative(outDir, filePath).replace(/\\/g, '/');

            leakedList.push({
              file: relativePath,
              snippet,
            });

            searchIndex += 2;
          }
        }

        scanDir(outDir);

        if (leakedList.length > 0) {
          logger.error(`\n❌ [Build Guard] 检测到 ${leakedList.length} 处 Markdown 加粗符号（**）泄露到正文：\n`);
          for (const item of leakedList) {
            logger.error(`  - 文件: ${item.file}`);
            logger.error(`    片段: "${item.snippet}"\n`);
          }
          logger.error('请检查对应 Markdown 源文件，在中文标点/括号边界的 ** 前后补充半角空格。\n');
          process.exit(1);
        } else {
          logger.info('✔ [Build Guard] 静态产物 Markdown 符号泄露校验通过（0 处泄露）。');
        }
      },
    },
  };
}
