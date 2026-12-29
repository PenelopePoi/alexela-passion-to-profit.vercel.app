import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('studio document keyboard navigation', () => {
  for (const page of ['intake.html', 'price-guide.html']) {
    it(`${page} provides a first-focus skip link and current-page navigation`, () => {
      const html = readFileSync('public/' + page, 'utf8');
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const skip = doc.body.firstElementChild;
      expect(skip?.matches('a.doc-skip-link.no-print')).toBe(true);
      const target = skip?.getAttribute('href');
      expect(target).toBe('#main-content');
      expect(doc.querySelectorAll(target!)).toHaveLength(1);
      expect(doc.querySelector(target!)?.matches('main[tabindex="-1"]')).toBe(true);
      expect(doc.querySelector('nav[aria-label="Studio pages"] a[aria-current="page"]')?.getAttribute('href')).toBe('/' + page);
    });
  }
  it('reveals the bypass link on focus and omits it from print', () => {
    const css = readFileSync('public/studio-docs.css', 'utf8');
    expect(css).toContain('.doc-skip-link:focus{transform:none}');
    expect(css).toContain('@media print{.doc-skip-link{display:none!important}}');
  });
});
