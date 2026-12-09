import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createExcerpt,
  filterNewsArticles,
  isValidLayoutStyle,
  isValidThemeConcept,
  moveItemByStep,
  parseVideoEmbedUrl,
  reorderItemsById,
  stripHtmlToText,
  validateInquiry,
} from './contentHelpers';
import { NewsArticle } from '../types/school';

test('reorderItemsById moves item and reindexes order sequentially', () => {
  const items = [
    { id: 'a', order: 0 },
    { id: 'b', order: 1 },
    { id: 'c', order: 2 },
  ];
  const reordered = reorderItemsById(items, 'c', 'a');
  assert.deepEqual(
    reordered.map((i) => ({ id: i.id, order: i.order })),
    [
      { id: 'c', order: 0 },
      { id: 'a', order: 1 },
      { id: 'b', order: 2 },
    ]
  );
});

test('moveItemByStep swaps adjacent items and respects list boundaries', () => {
  const items = [
    { id: 'hero', order: 0 },
    { id: 'profile', order: 1 },
    { id: 'majors', order: 2 },
  ];
  const movedUp = moveItemByStep(items, 'majors', 'up');
  assert.deepEqual(
    movedUp.map((i) => i.id),
    ['hero', 'majors', 'profile']
  );

  // Moving first item up should remain unchanged
  const atTop = moveItemByStep(items, 'hero', 'up');
  assert.deepEqual(
    atTop.map((i) => i.id),
    ['hero', 'profile', 'majors']
  );
});

test('parseVideoEmbedUrl parses YouTube, Vimeo, and MP4 URLs safely', () => {
  assert.deepEqual(parseVideoEmbedUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), {
    kind: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0',
  });
  assert.deepEqual(parseVideoEmbedUrl('https://youtu.be/abcDEF12345'), {
    kind: 'youtube',
    embedUrl: 'https://www.youtube.com/embed/abcDEF12345?rel=0',
  });
  assert.deepEqual(parseVideoEmbedUrl('https://vimeo.com/76979871'), {
    kind: 'vimeo',
    embedUrl: 'https://player.vimeo.com/video/76979871',
  });
  assert.deepEqual(parseVideoEmbedUrl('https://cdn.example.edu/campus.mp4'), {
    kind: 'mp4',
    embedUrl: 'https://cdn.example.edu/campus.mp4',
  });
});

test('stripHtmlToText and createExcerpt remove tags cleanly', () => {
  const html = '<h2>Judul</h2><p>Halo <strong>Nusantara</strong> &amp; Siswa Berprestasi.</p>';
  assert.equal(stripHtmlToText(html), 'Judul Halo Nusantara & Siswa Berprestasi.');
  assert.equal(createExcerpt(html, 20), 'Judul Halo Nusantara...');
});

test('filterNewsArticles filters by category and search query', () => {
  const sample: NewsArticle[] = [
    {
      id: '1',
      title: 'Juara LKS Robotika Nasional',
      summary: 'Tim siswa meraih medali emas',
      contentHtml: '<p>Detail</p>',
      category: 'Prestasi',
      author: 'Humas',
      publishedDate: '10 Des 2026',
      readTime: '3 menit',
      imageUrl: '/a.jpg',
      isHeadline: true,
      order: 0,
    },
    {
      id: '2',
      title: 'Kunjungan Industri Perangkat Lunak',
      summary: 'Siswa RPL mengunjungi mitra',
      contentHtml: '<p>Detail</p>',
      category: 'Akademik',
      author: 'Kurikulum',
      publishedDate: '08 Des 2026',
      readTime: '4 menit',
      imageUrl: '/b.jpg',
      isHeadline: false,
      order: 1,
    },
  ];

  assert.equal(filterNewsArticles(sample, 'Prestasi', '').length, 1);
  assert.equal(filterNewsArticles(sample, 'Semua', 'rpl').length, 1);
  assert.equal(filterNewsArticles(sample, 'Semua', '').length, 2);
});

test('validateInquiry catches invalid inputs and passes valid inputs', () => {
  const bad = validateInquiry({
    studentName: 'A',
    email: 'invalid-email',
    phone: '123',
    targetMajor: '',
    message: 'Hi',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.studentName);
  assert.ok(bad.errors.email);
  assert.ok(bad.errors.phone);
  assert.ok(bad.errors.targetMajor);
  assert.ok(bad.errors.message);

  const good = validateInquiry({
    studentName: 'Budi Santoso',
    email: 'budi@example.com',
    phone: '081234567890',
    targetMajor: 'Rekayasa Perangkat Lunak',
    message: 'Mohon informasi jadwal tes seleksi jalur prestasi.',
  });
  assert.equal(good.valid, true);
  assert.deepEqual(good.errors, {});
});

test('theme and layout type guards accept valid options only', () => {
  assert.equal(isValidThemeConcept('parallax'), true);
  assert.equal(isValidThemeConcept('neo-brutalism'), true);
  assert.equal(isValidThemeConcept('unknown-theme'), false);
  assert.equal(isValidLayoutStyle('split-screen'), true);
  assert.equal(isValidLayoutStyle('horizontal-infinite'), true);
  assert.equal(isValidLayoutStyle('invalid-layout'), false);
});
