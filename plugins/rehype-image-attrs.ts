/*
 * @Description: Post image handling for speed and SEO.
 * - Images alone in a paragraph become <figure>. Alt text stays alt text (for search
 *   engines, AI and screen readers); a visible <figcaption> comes only from the
 *   markdown title: ![descriptive alt](/photo.webp "Visible caption").
 * - Adds width/height (no layout shift), lazy loading and async decoding. The first image
 *   is the likely LCP element, so it loads eagerly with high priority.
 * Sizes come from src/data/image-sizes.json (written by scripts/optimize-images.mjs).
 */
import { readFileSync } from 'node:fs';

type Node = {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

let sizes: Record<string, [number, number]> = {};
try {
  sizes = JSON.parse(readFileSync(new URL('../src/data/image-sizes.json', import.meta.url), 'utf8'));
} catch {
  // No manifest: images still get lazy loading, just without intrinsic sizes.
}

const el = (tagName: string, properties: Record<string, unknown>, children: Node[]): Node => ({
  type: 'element',
  tagName,
  properties,
  children,
});

function toFigure(img: Node): Node {
  const props = img.properties ?? {};
  const caption = typeof props.title === 'string' ? props.title.trim() : '';
  delete props.title;
  const children = [img];
  if (caption) children.push(el('figcaption', {}, [{ type: 'text', value: caption }]));
  return el('figure', { className: ['rehype-figure'] }, children);
}

export function rehypeImageAttrs() {
  return function (tree: Node) {
    // 1. Wrap images that stand alone in a paragraph in <figure>.
    const wrap = (node: Node) => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        if (child.type === 'element' && child.tagName === 'p' && child.children?.length) {
          const meaningful = child.children.filter((c) => !(c.type === 'text' && !c.value?.trim()));
          if (meaningful.length && meaningful.every((c) => c.type === 'element' && c.tagName === 'img')) {
            const figures = meaningful.map(toFigure);
            return figures.length === 1 ? figures[0] : el('div', { className: ['rehype-figure-container'] }, figures);
          }
        }
        wrap(child);
        return child;
      });
    };
    wrap(tree);

    // 2. Loading attributes and intrinsic sizes.
    let index = 0;
    const visit = (node: Node) => {
      if (node.type === 'element' && node.tagName === 'img' && node.properties) {
        const props = node.properties;
        const size = typeof props.src === 'string' ? sizes[decodeURI(props.src)] : undefined;
        if (size && props.width === undefined) {
          props.width = size[0];
          props.height = size[1];
        }
        props.decoding = 'async';
        if (index === 0) {
          props.loading = 'eager';
          props.fetchpriority = 'high';
        } else {
          props.loading = 'lazy';
        }
        index++;
      }
      node.children?.forEach(visit);
    };
    visit(tree);
  };
}
