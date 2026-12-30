/**
 * 将 Markdown 正文生成的 <table> 包裹在 .nc-table-scroll 横向滚动容器中：
 * - 短表内部 display: table; width: 100%，彻底消除右侧空白区域
 * - 宽表自然撑开并在圆角边框内平滑横向滚动，不裁切内容
 */
function hasClass(node, cls) {
  const cn = node?.properties?.className;
  if (Array.isArray(cn)) return cn.includes(cls);
  if (typeof cn === 'string') return cn.split(/\s+/).includes(cls);
  return false;
}

function wrapTables(node, insideExcluded = false) {
  if (!node || !Array.isArray(node.children)) return;
  const skipChildren =
    insideExcluded ||
    (node.type === 'element' && (hasClass(node, 'not-content') || hasClass(node, 'nc-table-scroll')));

  for (let i = 0; i < node.children.length; i++) {
    const child = node.children[i];
    if (
      !skipChildren &&
      child &&
      child.type === 'element' &&
      child.tagName === 'table'
    ) {
      node.children[i] = {
        type: 'element',
        tagName: 'div',
        properties: { className: ['nc-table-scroll'] },
        children: [child],
      };
    } else {
      wrapTables(child, skipChildren);
    }
  }
}

export default function rehypeTableWrap() {
  return (tree) => {
    wrapTables(tree, false);
  };
}
