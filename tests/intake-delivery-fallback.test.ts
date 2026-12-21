import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
const html = readFileSync('public/intake.html', 'utf8');
describe('intake delivery recovery', () => {
  it('preserves the configured delivery address and submission method', () => {
    expect(html).toContain('action="https://formsubmit.co/alexelas.studio@gmail.com" method="POST" enctype="multipart/form-data"');
  });
  it('provides backup and contact instructions before submitting', () => {
    const review = html.split('data-step="3"')[1]?.split('</section>')[0];
    expect(review).toContain('save a draft or print your brief as a PDF');
    expect(review).toContain('mailto:alexelas.studio@gmail.com');
    expect(review).toContain('tel:3213759685');
    expect(review).toContain('does not confirm that AleXelA received it');
  });
});
