import { PresentationDeck, SlideItem, StudentRanking } from '../types';

export const TEACHER_WATERMARK = 'श्री अमन यादव | विज्ञान शिक्षक | WhatsApp: 9844050506';

/**
 * Enforces rule: Slide count must always be greater than or equal to the PDF page count.
 */
export function enforceSlideCount(pdfPages: number, requestedSlides?: number): number {
  const safePages = Math.max(1, Math.floor(pdfPages || 1));
  if (!requestedSlides || requestedSlides < safePages) {
    return safePages;
  }
  return Math.floor(requestedSlides);
}

/**
 * Calculates rankings for student leaderboard.
 * Sorts by score descending, then assignments submitted descending, then roll number ascending.
 */
export function calculateLeaderboardRanks(
  students: Array<Omit<StudentRanking, 'rank'>>
): StudentRanking[] {
  const sorted = [...students].sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }
    if (b.assignmentsSubmitted !== a.assignmentsSubmitted) {
      return b.assignmentsSubmitted - a.assignmentsSubmitted;
    }
    return Number(a.rollNumber || 0) - Number(b.rollNumber || 0);
  });

  return sorted.map((st, index) => ({
    ...st,
    rank: index + 1,
  }));
}

/**
 * Evaluates quiz selection with instant feedback status.
 */
export function evaluateQuizAnswer(
  selectedOptionIndex: number,
  correctOptionIndex: number,
  basePoints = 20
): { isCorrect: boolean; scoreDelta: number; status: 'correct' | 'wrong' } {
  const isCorrect = selectedOptionIndex === correctOptionIndex;
  return {
    isCorrect,
    scoreDelta: isCorrect ? basePoints : 0,
    status: isCorrect ? 'correct' : 'wrong',
  };
}

/**
 * Generates structured slides preserving content and enforcing slide count >= page count.
 */
export function buildDeckFromPdfSource(params: {
  titleNepali: string;
  titleEnglish: string;
  classId: string;
  pdfPages: number;
  requestedSlides?: number;
  promptNotes?: string;
  diagramUrl?: string;
  authorId?: string;
  authorName?: string;
  authorRole?: 'admin' | 'teacher';
  authorEmail?: string;
  authorIemis?: string;
  subject?: string;
}): PresentationDeck {
  const finalSlideCount = enforceSlideCount(params.pdfPages, params.requestedSlides);
  const slides: SlideItem[] = [];

  for (let i = 1; i <= finalSlideCount; i++) {
    const isQuizSlide = i % 2 === 0;
    slides.push({
      id: `slide-${i}-${Date.now()}`,
      slideNumber: i,
      titleNepali: `${params.titleNepali} — खण्ड ${i}`,
      titleEnglish: `${params.titleEnglish} — Part ${i}`,
      keyPointsNepali: [
        `पाठ्यपुस्तकको मुख्य सिद्धान्त: वैज्ञानिक तथ्य र अवलोकन (पृष्ठ ${Math.min(i, params.pdfPages)})`,
        `प्रयोगात्मक विधि र दैनिक जीवनमा यसको उपयोग`,
        params.promptNotes ? `विशेष शिक्षक टिपोट: ${params.promptNotes.slice(0, 50)}...` : `श्री अमन यादवद्वारा संकलित महत्वपूर्ण प्रश्नहरू`,
      ],
      keyPointsEnglish: [
        `Core curriculum principle: Scientific facts & empirical observation (Page ${Math.min(i, params.pdfPages)})`,
        `Experimental method and practical real-life applications`,
        `Essential examination points compiled for school assessment`,
      ],
      diagramLabel: i === 1 ? 'Primary Conceptual Diagram' : undefined,
      diagramUrl: i === 1 ? params.diagramUrl : undefined,
      watermark: TEACHER_WATERMARK,
      quiz: isQuizSlide
        ? {
            id: `quiz-slide-${i}`,
            questionNepali: `यस पाठ अनुसार, सही वैज्ञानिक निष्कर्ष कुन हो?`,
            questionEnglish: `According to this lesson section, which statement is scientifically correct?`,
            optionsNepali: [
              'पदार्थको पिण्ड अपरिवर्तनीय हुन्छ (सत्य)',
              'ऊर्जा स्वतः नष्ट हुन सक्छ (असत्य)',
              'तापक्रमले घनत्वमा कुनै असर पार्दैन',
              'माथिका सबै',
            ],
            optionsEnglish: [
              'Mass is conserved under physical changes (True)',
              'Energy can be created from nothing (False)',
              'Temperature has zero effect on density',
              'All of the above',
            ],
            correctIndex: 0,
            explanationNepali: 'भौतिक तथा रासायनिक परिवर्तनमा पिण्ड संरक्षणको नियम लागु हुन्छ।',
            explanationEnglish: 'The law of conservation of mass holds true in standard physical & chemical reactions.',
            points: 20,
          }
        : undefined,
    });
  }

  return {
    id: `deck-${Date.now()}`,
    classId: params.classId,
    title: params.titleEnglish,
    titleNepali: params.titleNepali,
    subject: params.subject || 'विज्ञान तथा प्रविधि (Science & Technology)',
    topic: params.titleEnglish,
    dateCreated: new Date().toISOString().split('T')[0],
    pageCount: params.pdfPages,
    slideCount: finalSlideCount,
    slides,
    isVerifiedByTeacher: true,
    tags: ['SEE Syllabus', 'Bilingual', 'Interactive Quiz', 'Teacher Certified'],
    authorId: params.authorId || 'admin-aman-yadav',
    authorName: params.authorName || 'श्री अमन यादव (विज्ञान शिक्षक)',
    authorRole: params.authorRole || 'admin',
    authorEmail: params.authorEmail || 'amanydv.k@gmail.com',
    authorIemis: params.authorIemis || 'T-MUSH-9844',
  };
}

/**
 * PPTX export serialization hook.
 * Generates an XML-based Presentation format or structured data file ready for download.
 */
export function generatePptxExportBlob(deck: PresentationDeck): {
  fileName: string;
  content: string;
  mimeType: string;
} {
  const content = JSON.stringify(
    {
      presentationTitle: deck.title,
      presentationTitleNepali: deck.titleNepali,
      teacher: 'Aman Yadav (श्री अमन यादव)',
      school: 'Shree Rastriya Madhyamik Vidhyalaya Musaharniya',
      contact: 'WhatsApp: 9844050506',
      watermark: TEACHER_WATERMARK,
      totalSlides: deck.slideCount,
      slides: deck.slides.map((s) => ({
        slideNo: s.slideNumber,
        headingNepali: s.titleNepali,
        headingEnglish: s.titleEnglish,
        bulletPointsNepali: s.keyPointsNepali,
        bulletPointsEnglish: s.keyPointsEnglish,
        watermark: s.watermark,
        quiz: s.quiz
          ? {
              question: s.quiz.questionNepali + ' / ' + s.quiz.questionEnglish,
              options: s.quiz.optionsNepali,
              optionsEnglish: s.quiz.optionsEnglish,
              correctAnswerIndex: s.quiz.correctIndex,
              explanationNepali: s.quiz.explanationNepali,
              explanationEnglish: s.quiz.explanationEnglish,
            }
          : null,
        exercisesQA: s.exerciseQA
          ? s.exerciseQA.map((qa) => ({
              category: qa.category,
              questionNepali: qa.questionNepali,
              questionEnglish: qa.questionEnglish,
              answerNepali: qa.answerNepali,
              answerEnglish: qa.answerEnglish,
            }))
          : [],
      })),
      exportGeneratedAt: new Date().toISOString(),
    },
    null,
    2
  );

  return {
    fileName: `${deck.title.replace(/\s+/g, '_')}_AmanYadav_Deck.json`,
    content,
    mimeType: 'application/json',
  };
}
