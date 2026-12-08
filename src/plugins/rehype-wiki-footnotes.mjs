/**
 * 将 GFM 脚注末尾重复的 ↩ ↩² ↩³... 压缩为百科风格：
 * - 单次引用：↑（可点击）
 * - 多次引用：↑ a b c d ...（起始箭头 + 紧凑独立可点击锚点）
 */
function toAlpha(index) {
  let s = '';
  let n = index;
  while (n >= 0) {
    s = String.fromCharCode(97 + (n % 26)) + s;
    n = Math.floor(n / 26) - 1;
  }
  return s;
}

function isBackref(node) {
  if (!node || node.type !== 'element' || node.tagName !== 'a') return false;
  const props = node.properties || {};
  const classes = Array.isArray(props.className) ? props.className : [];
  return (
    'dataFootnoteBackref' in props ||
    'data-footnote-backref' in props ||
    classes.includes('data-footnote-backref')
  );
}

function isFootnotesSection(node) {
  if (!node || node.type !== 'element' || node.tagName !== 'section') return false;
  const props = node.properties || {};
  const classes = Array.isArray(props.className) ? props.className : [];
  return 'dataFootnotes' in props || 'data-footnotes' in props || classes.includes('footnotes');
}

function transformListItem(li, useNumbers) {
  const backrefs = [];

  function collect(parent) {
    if (!parent.children) return;
    for (const child of parent.children) {
      if (isBackref(child)) {
        backrefs.push({ parent, node: child });
      } else if (child.type === 'element') {
        collect(child);
      }
    }
  }
  collect(li);

  if (backrefs.length === 0) return;

  const firstParent = backrefs[0].parent;
  const firstNode = backrefs[0].node;
  const removedParents = new Set(backrefs.map((b) => b.parent));
  const backrefNodes = new Set(backrefs.map((b) => b.node));

  let insertIdx = 0;
  for (const parent of removedParents) {
    const original = parent.children;
    const kept = [];
    for (let idx = 0; idx < original.length; idx++) {
      const child = original[idx];
      if (parent === firstParent && child === firstNode) {
        insertIdx = kept.length;
      }
      if (backrefNodes.has(child)) continue;
      if (
        child.type === 'text' &&
        /^\s+$/.test(child.value) &&
        (backrefNodes.has(original[idx - 1]) || backrefNodes.has(original[idx + 1]))
      ) {
        continue;
      }
      kept.push(child);
    }
    parent.children = kept;
  }

  let groupChildren;
  if (backrefs.length === 1) {
    const single = backrefs[0].node;
    single.children = [{ type: 'text', value: '↑' }];
    groupChildren = [single];
  } else {
    groupChildren = [
      {
        type: 'element',
        tagName: 'span',
        properties: { className: ['fn-backref-arrow'], ariaHidden: 'true' },
        children: [{ type: 'text', value: '↑' }],
      },
      ...backrefs.map(({ node }, i) => {
        const label = useNumbers ? String(i + 1) : toAlpha(i);
        node.children = [{ type: 'text', value: label }];
        return node;
      }),
    ];
  }

  const wrapper = {
    type: 'element',
    tagName: 'span',
    properties: { className: ['fn-backrefs'] },
    children: groupChildren,
  };

  firstParent.children.splice(insertIdx, 0, wrapper);
}

export default function rehypeWikiFootnotes({ mode = 'alpha' } = {}) {
  const useNumbers = mode === 'numeric';

  return (tree) => {
    function walk(node) {
      if (!node || !node.children) return;
      if (isFootnotesSection(node)) {
        for (const child of node.children) {
          if (child.type === 'element' && child.tagName === 'ol') {
            for (const li of child.children || []) {
              if (li.type === 'element' && li.tagName === 'li') {
                transformListItem(li, useNumbers);
              }
            }
          }
        }
        return;
      }
      for (const child of node.children) {
        walk(child);
      }
    }
    walk(tree);
  };
}
