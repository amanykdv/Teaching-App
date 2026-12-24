import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizePresentationEmbedUrl, detectSourceType } from './embedUrl';

test('normalizes Google Slides edit URL to embed URL', () => {
  const input = 'https://docs.google.com/presentation/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit#slide=id.p1';
  const result = normalizePresentationEmbedUrl(input, 'google-slides');
  assert.equal(
    result,
    'https://docs.google.com/presentation/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/embed?start=false&loop=false&delayms=5000'
  );
});

test('wraps public PPTX URL in Microsoft Office Web Viewer', () => {
  const input = 'https://example.edu.np/slides/force_and_motion.pptx';
  const result = normalizePresentationEmbedUrl(input, 'pptx-viewer');
  assert.equal(
    result,
    'https://view.officeapps.live.com/op/embed.aspx?src=https%3A%2F%2Fexample.edu.np%2Fslides%2Fforce_and_motion.pptx'
  );
});

test('converts Google Drive PDF view link to preview link', () => {
  const input = 'https://drive.google.com/file/d/12345_XYZ/view?usp=sharing';
  const result = normalizePresentationEmbedUrl(input, 'pdf');
  assert.equal(result, 'https://drive.google.com/file/d/12345_XYZ/preview');
});

test('detects source types accurately', () => {
  assert.equal(detectSourceType('https://docs.google.com/presentation/d/abc/edit'), 'google-slides');
  assert.equal(detectSourceType('grade10_physics.pptx'), 'pptx-viewer');
  assert.equal(detectSourceType('science_book.pdf'), 'pdf');
  assert.equal(detectSourceType('custom lesson'), 'interactive');
});
