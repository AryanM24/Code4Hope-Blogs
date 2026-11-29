/*
 * @Description: Add width/height, lazy loading and async decoding to post images.
 * The first image is the likely LCP element, so it loads eagerly with high priority.
 * Sizes come from src/data/image-sizes.json (written by scripts/optimize-images.mjs).
 */
import { readFileSync } from 'node:fs';

type Node = {
  type: string;
  tagName?: string;
  properties?: Record<string, unknown>;
  children?: Node[];
};

let sizes: Record<string, [number, number]> = {};
try {
  sizes = JSON.parse(readFileSync(new URL('../src/data/image-sizes.json', import.meta.url), 'utf8'));
} catch {
  // No manifest: images still get lazy loading, just without intrinsic sizes.
}

export function rehypeImageAttrs() {
  return function (tree: Node) {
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
