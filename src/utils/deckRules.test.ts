import test from 'node:test';
import assert from 'node:assert/strict';
import {
  enforceSlideCount,
  calculateLeaderboardRanks,
  evaluateQuizAnswer,
  buildDeckFromPdfSource,
  TEACHER_WATERMARK,
} from './deckRules';

test('enforceSlideCount guarantees slide count >= PDF page count', () => {
  // If PDF has 10 pages and user requested 5, final slides must be at least 10
  assert.equal(enforceSlideCount(10, 5), 10);

  // If PDF has 8 pages and user requested 12, it allows 12
  assert.equal(enforceSlideCount(8, 12), 12);

  // If user requested undefined or 0, returns the pdf page count
  assert.equal(enforceSlideCount(15, 0), 15);
  assert.equal(enforceSlideCount(6), 6);
});

test('calculateLeaderboardRanks accurately sorts and assigns ranks', () => {
  const mockStudents = [
    {
      id: 's1',
      name: 'Rohan Sharma',
      rollNumber: '1',
      classId: 'grade-10',
      score: 450,
      quizzesCompleted: 10,
      assignmentsSubmitted: 5,
      streakDays: 4,
      avatarInitials: 'RS',
    },
    {
      id: 's2',
      name: 'Pooja Yadav',
      rollNumber: '2',
      classId: 'grade-10',
      score: 520, // highest score
      quizzesCompleted: 12,
      assignmentsSubmitted: 6,
      streakDays: 7,
      avatarInitials: 'PY',
    },
    {
      id: 's3',
      name: 'Binod Sah',
      rollNumber: '3',
      classId: 'grade-10',
      score: 480, // second highest
      quizzesCompleted: 11,
      assignmentsSubmitted: 5,
      streakDays: 5,
      avatarInitials: 'BS',
    },
  ];

  const ranked = calculateLeaderboardRanks(mockStudents);

  assert.equal(ranked[0].name, 'Pooja Yadav');
  assert.equal(ranked[0].rank, 1);
  assert.equal(ranked[1].name, 'Binod Sah');
  assert.equal(ranked[1].rank, 2);
  assert.equal(ranked[2].name, 'Rohan Sharma');
  assert.equal(ranked[2].rank, 3);
});

test('evaluateQuizAnswer gives correct status and score', () => {
  const correctResult = evaluateQuizAnswer(0, 0, 20);
  assert.equal(correctResult.isCorrect, true);
  assert.equal(correctResult.scoreDelta, 20);
  assert.equal(correctResult.status, 'correct');

  const wrongResult = evaluateQuizAnswer(2, 0, 20);
  assert.equal(wrongResult.isCorrect, false);
  assert.equal(wrongResult.scoreDelta, 0);
  assert.equal(wrongResult.status, 'wrong');
});

test('buildDeckFromPdfSource enforces watermark and minimum slides', () => {
  const deck = buildDeckFromPdfSource({
    titleNepali: 'बल र गति',
    titleEnglish: 'Force and Motion',
    classId: 'grade-9',
    pdfPages: 4,
    requestedSlides: 2, // smaller than 4
  });

  assert.equal(deck.slideCount, 4);
  assert.equal(deck.slides.length, 4);
  assert.equal(deck.slides[0].watermark, TEACHER_WATERMARK);
  assert.ok(deck.slides[0].watermark.includes('श्री अमन यादव'));
  assert.ok(deck.slides[0].watermark.includes('9844050506'));
});

test('GRADE_8_HEALTH_UNIT_5_DECK preserves all cover metadata, slides >= pages, and watermark', async () => {
  const { GRADE_8_HEALTH_UNIT_5_DECK } = await import('../data/grade8HealthDeck');
  const { generatePptxExportBlob } = await import('./deckRules');

  // Slide count >= source PDF page count (11 slides >= 8 pages)
  assert.ok(GRADE_8_HEALTH_UNIT_5_DECK.slideCount >= GRADE_8_HEALTH_UNIT_5_DECK.pageCount);
  assert.equal(GRADE_8_HEALTH_UNIT_5_DECK.pageCount, 8);
  assert.equal(GRADE_8_HEALTH_UNIT_5_DECK.slideCount, 11);

  // Cover metadata verification on slide 1
  const slide1 = GRADE_8_HEALTH_UNIT_5_DECK.slides[0];
  const combinedText = slide1.keyPointsNepali.join(' ');
  assert.ok(combinedText.includes('श्री राष्ट्रिय माध्यमिक विद्यालय मुसहरनिया'));
  assert.ok(combinedText.includes('स्वास्थ्य, शारीरिक तथा सिर्जनात्मक कला (कक्षा ८)'));
  assert.ok(combinedText.includes('एकाइ ५'));
  assert.ok(combinedText.includes('श्री अमन यादव'));
  assert.ok(combinedText.includes('9844050506'));

  // Non-intrusive watermark on every single slide
  for (const slide of GRADE_8_HEALTH_UNIT_5_DECK.slides) {
    assert.equal(slide.watermark, 'श्री अमन यादव | विज्ञान शिक्षक | WhatsApp: 9844050506');
  }

  // Verify export payload contains exercisesQA with answers
  const exportPayload = generatePptxExportBlob(GRADE_8_HEALTH_UNIT_5_DECK);
  const parsed = JSON.parse(exportPayload.content);
  assert.equal(parsed.totalSlides, 11);
  assert.ok(parsed.slides.some((s: any) => s.exercisesQA && s.exercisesQA.length > 0));
});

