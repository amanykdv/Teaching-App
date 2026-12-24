import React, { useState, useEffect, useRef } from 'react';
import {
  PresentationDeck,
  SlideItem,
  UserRole,
} from '../types';
import { evaluateQuizAnswer, TEACHER_WATERMARK } from '../utils/deckRules';
import {
  Maximize,
  Minimize,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  CheckCircle,
  XCircle,
  Sparkles,
  HelpCircle,
  Download,
  Languages,
  PenTool,
  Clock,
  Volume2,
  Share2,
  X,
  Plus,
  ExternalLink,
  MonitorPlay,
  Layers,
} from 'lucide-react';

interface PresentationViewerProps {
  deck: PresentationDeck;
  userRole: UserRole;
  canEdit?: boolean;
  onClose: () => void;
  onUpdateDeck?: (updated: PresentationDeck) => void;
  onExportPptx?: (deck: PresentationDeck) => void;
  onScoreEarned?: (points: number) => void;
}

export const PresentationViewerModal: React.FC<PresentationViewerProps> = ({
  deck,
  userRole,
  canEdit,
  onClose,
  onUpdateDeck,
  onExportPptx,
  onScoreEarned,
}) => {
  const isEditable = canEdit ?? (userRole === 'admin' || userRole === 'teacher');
  const [viewMode, setViewMode] = useState<'embed' | 'slides'>(
    deck.externalEmbedUrl ? 'embed' : 'slides'
  );
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [bilingualMode, setBilingualMode] = useState<'both' | 'nepali' | 'english'>('both');
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({});
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [answerResults, setAnswerResults] = useState<Record<string, 'correct' | 'wrong'>>({});
  const [isLaserPointerActive, setIsLaserPointerActive] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [showSpeakerNotes, setShowSpeakerNotes] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isTimerRunning, setIsTimerRunning] = useState(true);
  const [isGeneratingGk, setIsGeneratingGk] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  const containerRef = useRef<HTMLDivElement>(null);
  const currentSlide: SlideItem = deck.slides[currentSlideIndex] || deck.slides[0];

  // Timer for presenter mode
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'Space') {
        goToNextSlide();
      } else if (e.key === 'ArrowLeft') {
        goToPrevSlide();
      } else if (e.key === 'Escape') {
        if (isFullscreen) {
          setIsFullscreen(false);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentSlideIndex, isFullscreen, deck.slides.length]);

  const goToNextSlide = () => {
    if (currentSlideIndex < deck.slides.length - 1) {
      setCurrentSlideIndex((prev) => prev + 1);
    }
  };

  const goToPrevSlide = () => {
    if (currentSlideIndex > 0) {
      setCurrentSlideIndex((prev) => prev - 1);
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {
        setIsFullscreen(!isFullscreen);
      });
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleOptionSelect = (quizId: string, optionIdx: number, correctIdx: number, points: number) => {
    if (selectedAnswers[quizId] !== undefined) return; // already answered

    setSelectedAnswers((prev) => ({ ...prev, [quizId]: optionIdx }));
    const result = evaluateQuizAnswer(optionIdx, correctIdx, points);
    setAnswerResults((prev) => ({ ...prev, [quizId]: result.status }));

    if (result.isCorrect) {
      setFeedbackToast(`सही उत्तर! +${result.scoreDelta} अंक प्राप्त भयो!`);
      if (onScoreEarned) {
        onScoreEarned(result.scoreDelta);
      }
    } else {
      setFeedbackToast('उत्तर गलत भयो! व्याख्या हेर्न "उत्तर देखाउनुहोस्" थिच्नुहोस्।');
    }

    setTimeout(() => {
      setFeedbackToast(null);
    }, 3500);
  };

  const toggleRevealAnswer = (quizId: string) => {
    setRevealedAnswers((prev) => ({
      ...prev,
      [quizId]: !prev[quizId],
    }));
  };

  // Instant GK & MCQ Generator
  const handleGenerateInstantGk = () => {
    setIsGeneratingGk(true);
    setTimeout(() => {
      const newQuestion = {
        id: `gk-gen-${Date.now()}`,
        questionNepali: `${currentSlide.titleNepali} सम्बन्धित नयाँ सामान्य ज्ञान (GK) प्रश्न:`,
        questionEnglish: `Quick GK Question related to ${currentSlide.titleEnglish}:`,
        optionsNepali: [
          'नेपालको राष्ट्रिय पाठ्यक्रम केन्द्र (CDC) द्वारा प्रमाणित तथ्य (सत्य)',
          'दैनिक व्यवहारमा विपरीत प्रभाव पर्छ',
          'यसले कुनै उर्जा उत्सर्जन गर्दैन',
          'माथिका सबै असत्य हुन्',
        ],
        optionsEnglish: [
          'Empirical standard verified by CDC Nepal (Correct)',
          'Inverse effect in daily observation',
          'Does not release any energy',
          'None of the above',
        ],
        correctIndex: 0,
        explanationNepali: 'यस विषयमा श्री अमन यादवको व्याख्या: सैद्धान्तिक तथा प्रयोगात्मक नियम जहिले पनि स्थिर रहन्छ।',
        explanationEnglish: 'Teacher Aman Yadav Note: Theoretical and empirical principles remain consistent across syllabus testing.',
        points: 20,
      };

      const updatedSlides = [...deck.slides];
      updatedSlides[currentSlideIndex] = {
        ...currentSlide,
        quiz: newQuestion,
      };

      const updatedDeck = {
        ...deck,
        slides: updatedSlides,
      };

      if (onUpdateDeck) {
        onUpdateDeck(updatedDeck);
      }
      setIsGeneratingGk(false);
      setFeedbackToast('नयाँ सामान्य ज्ञान तथा बहु-वैकल्पिक प्रश्न (MCQ) सफलतापूर्वक थपियो!');
      setTimeout(() => setFeedbackToast(null), 3000);
    }, 600);
  };

  // Add new blank interactive slide (Admin / Author Teacher)
  const handleAddSlide = () => {
    const nextNum = deck.slides.length + 1;
    const newSlide: SlideItem = {
      id: `slide-${nextNum}-${Date.now()}`,
      slideNumber: nextNum,
      titleNepali: `${deck.titleNepali} — थप स्लाइड ${nextNum}`,
      titleEnglish: `${deck.title} — Slide ${nextNum}`,
      keyPointsNepali: [
        'कक्षा शिक्षणका मुख्य बुँदाहरू यहाँ प्रस्तुत गरिनेछ।',
        'विद्यार्थीहरूका लागि प्रयोगात्मक उदाहरण र प्रश्नोत्तर।',
      ],
      keyPointsEnglish: [
        'Key classroom teaching concepts and board notes.',
        'Practical demonstration and student discussion.',
      ],
      watermark: TEACHER_WATERMARK,
    };
    const updatedDeck: PresentationDeck = {
      ...deck,
      slideCount: nextNum,
      slides: [...deck.slides, newSlide],
    };
    if (onUpdateDeck) {
      onUpdateDeck(updatedDeck);
    }
    setViewMode('slides');
    setCurrentSlideIndex(nextNum - 1);
    setFeedbackToast(`स्लाइड ${nextNum} थपियो!`);
    setTimeout(() => setFeedbackToast(null), 2500);
  };

  const formatTimer = (totalSeconds: number) => {
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 z-50 flex flex-col bg-slate-950 text-white ${
        isFullscreen ? 'w-screen h-screen' : ''
      }`}
      onMouseMove={(e) => {
        if (isLaserPointerActive) {
          const rect = containerRef.current?.getBoundingClientRect();
          if (rect) {
            setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
          }
        }
      }}
    >
      {/* Laser Pointer overlay */}
      {isLaserPointerActive && (
        <div
          className="pointer-events-none fixed z-50 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-red-500 shadow-[0_0_15px_4px_rgba(239,68,68,0.9)] opacity-90 transition-transform duration-75"
          style={{ left: mousePos.x, top: mousePos.y }}
        />
      )}

      {/* Top Presenter Toolbar */}
      <header className="flex items-center justify-between px-5 py-3 border-b border-slate-800 bg-slate-900/90 backdrop-blur-md shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg transition-colors"
            title="Exit Presentation"
          >
            <X className="w-4 h-4" />
            <span>बन्द गर्नुहोस् (Close)</span>
          </button>

          <div className="h-5 w-[1px] bg-slate-700" />

          <div>
            <h2 className="text-sm font-bold text-white tracking-tight truncate max-w-md">
              {deck.titleNepali}
            </h2>
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="text-indigo-400 font-medium">{deck.topic}</span>
              <span>·</span>
              <span>Slide {currentSlideIndex + 1} of {deck.slides.length}</span>
              <span>·</span>
              <span className="text-emerald-400 font-medium">
                {isEditable ? 'शिक्षक / एडमिन सम्पादन र प्रस्तुति' : 'विद्यार्थी मोड (Student View)'}
              </span>
            </div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 flex-wrap">
          {deck.externalEmbedUrl && (
            <div className="flex items-center bg-slate-800 rounded-lg p-1 text-xs font-medium border border-slate-700">
              <button
                type="button"
                onClick={() => setViewMode('embed')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded transition-colors cursor-pointer ${
                  viewMode === 'embed' ? 'bg-[#DC143C] text-white font-semibold' : 'text-slate-300 hover:text-white'
                }`}
              >
                <MonitorPlay className="w-3.5 h-3.5" />
                <span>लाइभ स्लाइड / PDF</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('slides')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded transition-colors cursor-pointer ${
                  viewMode === 'slides' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-300 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>नोट्स र क्विज</span>
              </button>
            </div>
          )}

          {/* Bilingual Toggle */}
          <div className="flex items-center bg-slate-800 rounded-lg p-1 text-xs font-medium">
            <button
              onClick={() => setBilingualMode('both')}
              className={`px-2.5 py-1 rounded transition-colors ${
                bilingualMode === 'both' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              दुवै (Bilingual)
            </button>
            <button
              onClick={() => setBilingualMode('nepali')}
              className={`px-2.5 py-1 rounded transition-colors ${
                bilingualMode === 'nepali' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              नेपाली
            </button>
            <button
              onClick={() => setBilingualMode('english')}
              className={`px-2.5 py-1 rounded transition-colors ${
                bilingualMode === 'english' ? 'bg-indigo-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
              }`}
            >
              English
            </button>
          </div>

          {/* Laser Pointer button */}
          <button
            onClick={() => setIsLaserPointerActive(!isLaserPointerActive)}
            className={`p-2 rounded-lg text-xs font-medium border transition-colors ${
              isLaserPointerActive
                ? 'bg-red-500/20 text-red-400 border-red-500/50'
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:text-white hover:bg-slate-700'
            }`}
            title="Toggle Laser Pointer"
          >
            <PenTool className="w-4 h-4" />
          </button>

          {/* Presentation Timer */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-800/80 border border-slate-700 rounded-lg text-xs font-mono text-slate-300">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            <span>{formatTimer(elapsedSeconds)}</span>
          </div>

          {/* Add Slide & MCQ / GK Generator buttons */}
          {isEditable && (
            <>
              <button
                type="button"
                onClick={handleAddSlide}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer"
                title="नयाँ स्लाइड थप्नुहोस्"
              >
                <Plus className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">नयाँ स्लाइड</span>
              </button>

              <button
                onClick={handleGenerateInstantGk}
                disabled={isGeneratingGk}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs rounded-lg transition-transform active:scale-95 shadow-sm cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isGeneratingGk ? 'उत्पादन गर्दै...' : 'MCQ / GK थप्नुहोस्'}</span>
              </button>
            </>
          )}

          {/* Export PPTX button */}
          {onExportPptx && (
            <button
              onClick={() => onExportPptx(deck)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white text-xs font-semibold rounded-lg transition-colors"
              title="Download PPTX Export Payload"
            >
              <Download className="w-3.5 h-3.5 text-indigo-400" />
              <span className="hidden md:inline">PPTX निर्यात</span>
            </button>
          )}

          {/* Fullscreen Button */}
          <button
            onClick={toggleFullscreen}
            className="p-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Enter Presenter Fullscreen'}
          >
            {isFullscreen ? <Minimize className="w-4 h-4" /> : <Maximize className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Slide Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Slide Thumbnails Column */}
        <aside className="w-48 sm:w-56 bg-slate-900 border-r border-slate-800 p-3 overflow-y-auto hidden md:flex flex-col gap-2.5 shrink-0">
          <div className="flex items-center justify-between px-1 mb-1 text-xs font-bold text-slate-400 tracking-wider">
            <span>स्लाइड सूची (SLIDES)</span>
            <span>{deck.slides.length} कुल</span>
          </div>

          {deck.slides.map((s, idx) => {
            const isSelected = idx === currentSlideIndex;
            return (
              <button
                key={s.id}
                onClick={() => setCurrentSlideIndex(idx)}
                className={`relative flex flex-col text-left p-2.5 rounded-xl border transition-all text-xs ${
                  isSelected
                    ? 'bg-indigo-950/70 border-indigo-500 ring-2 ring-indigo-500/40 text-white'
                    : 'bg-slate-800/60 border-slate-700/80 hover:bg-slate-800 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-bold text-[10px] uppercase text-indigo-400">
                    Slide {idx + 1}
                  </span>
                  <div className="flex items-center gap-1">
                    {s.quiz && (
                      <span className="text-[10px] bg-amber-500/20 text-amber-300 px-1.5 py-0.5 rounded font-semibold">
                        MCQ
                      </span>
                    )}
                    {s.exerciseQA && s.exerciseQA.length > 0 && (
                      <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-1.5 py-0.5 rounded font-semibold">
                        Q&A
                      </span>
                    )}
                  </div>
                </div>
                <p className="font-semibold line-clamp-1">{s.titleNepali}</p>
                <p className="text-[11px] text-slate-400 line-clamp-1">{s.titleEnglish}</p>
              </button>
            );
          })}
        </aside>

        {/* Center Presentation Stage */}
        <main className="flex-1 flex flex-col p-4 sm:p-6 overflow-y-auto items-center justify-center bg-slate-950 relative">
          {/* Toast Notification */}
          {feedbackToast && (
            <div className="absolute top-4 z-40 px-4 py-2 bg-indigo-600 text-white font-semibold text-xs rounded-full shadow-lg border border-indigo-400 animate-bounce">
              {feedbackToast}
            </div>
          )}

          {/* 16:9 Presentation Canvas Container OR Live Google Slides / PPTX / PDF Embed */}
          {viewMode === 'embed' && deck.externalEmbedUrl ? (
            <div className="w-full max-w-6xl h-[76vh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
              <div className="flex items-center justify-between px-4 py-2.5 bg-slate-800/90 border-b border-slate-700 text-xs">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-[#DC143C] text-white font-bold text-[10px]">
                    {deck.sourceType === 'google-slides'
                      ? 'Google Slides Live'
                      : deck.sourceType === 'pptx-viewer'
                      ? 'PowerPoint Viewer'
                      : 'PDF Teaching Viewer'}
                  </span>
                  <span className="text-slate-200 font-semibold truncate max-w-md">
                    {deck.titleNepali}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  {!deck.externalEmbedUrl.startsWith('data:') && (
                    <a
                      href={deck.externalEmbedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 px-2.5 py-1 rounded bg-slate-700 hover:bg-slate-600 text-white text-[11px] font-semibold"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>नयाँ ट्याबमा खोल्नुहोस्</span>
                    </a>
                  )}
                  <a
                    href={deck.externalEmbedUrl}
                    download={deck.pdfOriginalName || `${deck.title}.pdf`}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-semibold"
                  >
                    <Download className="w-3 h-3" />
                    <span>फाइल डाउनलोड</span>
                  </a>
                </div>
              </div>

              {deck.sourceType === 'pptx-viewer' && deck.externalEmbedUrl.startsWith('data:') ? (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-950 gap-4">
                  <div className="p-4 rounded-2xl bg-slate-900 border border-slate-700 max-w-lg space-y-3">
                    <h3 className="text-base font-extrabold text-white">
                      PowerPoint (.pptx) लोकल फाइल: {deck.pdfOriginalName || deck.titleNepali}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      लोकल कम्प्युटरबाट अपलोड गरिएको `.pptx` फाइललाई सीधै डाउनलोड गरी PowerPoint / Smart Board मा खोल्न सक्नुहुन्छ, वा सार्वजनिक Google Slides / OneDrive URL प्रयोग गर्दा यही स्क्रिन भित्र लाइभ स्लाइड चल्नेछ।
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                      <a
                        href={deck.externalEmbedUrl}
                        download={deck.pdfOriginalName || `${deck.title}.pptx`}
                        className="px-4 py-2 bg-[#DC143C] hover:bg-[#B31031] text-white font-bold text-xs rounded-xl flex items-center gap-1.5"
                      >
                        <Download className="w-4 h-4" />
                        <span>PPTX फाइल डाउनलोड गर्नुहोस्</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => setViewMode('slides')}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl cursor-pointer"
                      >
                        स्लाइड नोट्स र क्विज खोल्नुहोस्
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <iframe
                  src={deck.externalEmbedUrl}
                  title={deck.titleNepali}
                  allowFullScreen
                  className="w-full flex-1 bg-white border-0"
                />
              )}

              <div className="px-4 py-2 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-[11px] text-indigo-300">
                <span>{TEACHER_WATERMARK}</span>
                <span className="text-slate-400">श्री राष्ट्रिय माध्यमिक विद्यालय मुसहरनिया</span>
              </div>
            </div>
          ) : (
          <div className="w-full max-w-5xl min-h-[540px] max-h-[85vh] aspect-video bg-gradient-to-br from-slate-900 via-slate-900/95 to-slate-950 border border-slate-700/70 rounded-2xl shadow-2xl p-5 sm:p-8 flex flex-col justify-between relative overflow-hidden">
            {/* Slide Header */}
            <div className="border-b border-slate-800 pb-3 shrink-0">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  {(bilingualMode === 'both' || bilingualMode === 'nepali') && (
                    <h1 className="text-lg sm:text-xl md:text-2xl font-extrabold text-white tracking-tight text-balance">
                      {currentSlide.titleNepali}
                    </h1>
                  )}
                  {(bilingualMode === 'both' || bilingualMode === 'english') && (
                    <h2 className="text-xs sm:text-sm md:text-base font-semibold text-indigo-300 mt-0.5">
                      {currentSlide.titleEnglish}
                    </h2>
                  )}
                </div>

                <div className="text-right shrink-0">
                  <div className="text-xs font-mono font-bold text-slate-400">
                    PAGE {currentSlide.slideNumber} / {deck.slideCount}
                  </div>
                  <div className="text-[11px] text-emerald-400 font-medium mt-0.5">
                    राष्ट्रिय पाठ्यक्रम प्रमाणित
                  </div>
                </div>
              </div>
            </div>

            {/* Slide Body Content */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 my-3 overflow-y-auto pr-1 items-start">
              {/* Bullet Points */}
              <div
                className={`${
                  currentSlide.diagramUrl ? 'lg:col-span-7' : 'lg:col-span-12'
                } flex flex-col gap-3`}
              >
                {currentSlide.keyPointsNepali.map((pointNepali, pIdx) => {
                  const pointEnglish = currentSlide.keyPointsEnglish[pIdx] || '';
                  return (
                    <div
                      key={pIdx}
                      className="flex items-start gap-3 p-3 rounded-xl bg-slate-800/40 border border-slate-800/80 hover:border-indigo-500/40 transition-colors"
                    >
                      <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-900/70 text-indigo-300 font-bold text-xs shrink-0 mt-0.5">
                        {pIdx + 1}
                      </span>
                      <div className="flex-1">
                        {(bilingualMode === 'both' || bilingualMode === 'nepali') && (
                          <p className="text-sm sm:text-base font-medium text-slate-100 leading-relaxed">
                            {pointNepali}
                          </p>
                        )}
                        {(bilingualMode === 'both' || bilingualMode === 'english') && (
                          <p className="text-xs sm:text-sm text-slate-400 mt-0.5 leading-normal">
                            {pointEnglish}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Interactive Quiz / MCQ Section if slide has quiz */}
                {currentSlide.quiz && (
                  <div className="mt-2 p-4 rounded-xl bg-slate-800/70 border border-amber-500/40 shadow-inner">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-amber-400">
                        <HelpCircle className="w-4 h-4" />
                        <span>अन्तरक्रियात्मक परीक्षा (Interactive MCQ & GK)</span>
                      </div>
                      <span className="text-[11px] text-amber-300 font-bold bg-amber-950/80 px-2 py-0.5 rounded border border-amber-600/30">
                        +{currentSlide.quiz.points} Points
                      </span>
                    </div>

                    {/* Question text */}
                    {(bilingualMode === 'both' || bilingualMode === 'nepali') && (
                      <p className="text-sm font-semibold text-white mb-1">
                        {currentSlide.quiz.questionNepali}
                      </p>
                    )}
                    {(bilingualMode === 'both' || bilingualMode === 'english') && (
                      <p className="text-xs text-slate-300 mb-3 italic">
                        {currentSlide.quiz.questionEnglish}
                      </p>
                    )}

                    {/* Options Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 my-2">
                      {currentSlide.quiz.optionsNepali.map((optNepali, optIdx) => {
                        const optEnglish = currentSlide.quiz?.optionsEnglish[optIdx] || '';
                        const quizId = currentSlide.quiz!.id;
                        const isSelected = selectedAnswers[quizId] === optIdx;
                        const isCorrectOption = optIdx === currentSlide.quiz!.correctIndex;
                        const hasAnswered = selectedAnswers[quizId] !== undefined;
                        const isRevealed = revealedAnswers[quizId];

                        let btnStyle = 'bg-slate-900 border-slate-700 text-slate-200 hover:border-indigo-400';

                        if (hasAnswered) {
                          if (isSelected) {
                            if (isCorrectOption) {
                              btnStyle = 'bg-emerald-950/80 border-emerald-500 text-emerald-200 ring-2 ring-emerald-500/50';
                            } else {
                              btnStyle = 'bg-rose-950/80 border-rose-500 text-rose-200 ring-2 ring-rose-500/50';
                            }
                          } else if (isRevealed && isCorrectOption) {
                            btnStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-300';
                          }
                        } else if (isRevealed && isCorrectOption) {
                          btnStyle = 'bg-emerald-950/60 border-emerald-500 text-emerald-300';
                        }

                        return (
                          <button
                            key={optIdx}
                            onClick={() =>
                              handleOptionSelect(
                                quizId,
                                optIdx,
                                currentSlide.quiz!.correctIndex,
                                currentSlide.quiz!.points
                              )
                            }
                            className={`p-2.5 rounded-lg border text-left flex items-start gap-2 text-xs transition-all ${btnStyle}`}
                          >
                            <span className="font-bold shrink-0">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            <div className="flex-1">
                              <span>{optNepali}</span>
                              {bilingualMode !== 'nepali' && (
                                <span className="block text-[11px] opacity-75 mt-0.5">
                                  {optEnglish}
                                </span>
                              )}
                            </div>
                            {hasAnswered && isSelected && (
                              isCorrectOption ? (
                                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                              ) : (
                                <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                              )
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Click-to-reveal Answer Button */}
                    <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-700/60">
                      <button
                        onClick={() => toggleRevealAnswer(currentSlide.quiz!.id)}
                        className="flex items-center gap-1.5 text-xs font-semibold text-indigo-300 hover:text-indigo-200 transition-colors"
                      >
                        {revealedAnswers[currentSlide.quiz.id] ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>उत्तर लुकाउनुहोस् (Hide Answer)</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>उत्तर हेर्न यहाँ थिच्नुहोस् (Click to Reveal Answer)</span>
                          </>
                        )}
                      </button>

                      {answerResults[currentSlide.quiz.id] && (
                        <div className="flex items-center gap-1 text-xs font-bold">
                          {answerResults[currentSlide.quiz.id] === 'correct' ? (
                            <span className="text-emerald-400 flex items-center gap-1">
                              <CheckCircle className="w-3.5 h-3.5" /> सही उत्तर!
                            </span>
                          ) : (
                            <span className="text-rose-400 flex items-center gap-1">
                              <XCircle className="w-3.5 h-3.5" /> गलत उत्तर
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Revealed Answer & Teacher Note */}
                    {revealedAnswers[currentSlide.quiz.id] && (
                      <div className="mt-2.5 p-2.5 rounded-lg bg-emerald-950/40 border border-emerald-500/40 text-xs text-emerald-200">
                        <div className="font-bold mb-1">
                          सही उत्तर: विकल्प {String.fromCharCode(65 + currentSlide.quiz.correctIndex)}
                        </div>
                        <p>{currentSlide.quiz.explanationNepali}</p>
                        <p className="text-[11px] text-emerald-300/80 mt-0.5">
                          {currentSlide.quiz.explanationEnglish}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Interactive Q&A Exercises (Hidden until clicked) */}
                {currentSlide.exerciseQA && currentSlide.exerciseQA.length > 0 && (
                  <div className="mt-3 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold text-indigo-300 border-b border-slate-800 pb-1.5">
                      <span>अभ्यास प्रश्नोत्तर तथा परिभाषा (Interactive Q&A - Click to Reveal Answers)</span>
                      <span className="text-[11px] text-slate-400 font-mono">
                        {currentSlide.exerciseQA.length} Questions
                      </span>
                    </div>

                    {currentSlide.exerciseQA.map((qa) => {
                      const isRevealed = !!revealedAnswers[qa.id];
                      return (
                        <div
                          key={qa.id}
                          className="p-3.5 rounded-xl bg-slate-800/80 border border-slate-700 hover:border-slate-600 transition-colors"
                        >
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400 bg-amber-950/80 border border-amber-600/40 px-2 py-0.5 rounded">
                              {qa.category}
                            </span>
                            <button
                              type="button"
                              onClick={() => toggleRevealAnswer(qa.id)}
                              className="flex items-center gap-1 text-[11px] font-semibold text-indigo-300 hover:text-indigo-100 bg-indigo-950/60 hover:bg-indigo-900 border border-indigo-700/60 px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                            >
                              {isRevealed ? (
                                <>
                                  <EyeOff className="w-3.5 h-3.5 text-indigo-400" />
                                  <span>उत्तर लुकाउनुहोस् (Hide)</span>
                                </>
                              ) : (
                                <>
                                  <Eye className="w-3.5 h-3.5 text-indigo-400" />
                                  <span>उत्तर हेर्नुहोस् (Reveal Answer)</span>
                                </>
                              )}
                            </button>
                          </div>

                          {/* Question text */}
                          {(bilingualMode === 'both' || bilingualMode === 'nepali') && (
                            <p className="text-xs sm:text-sm font-bold text-white leading-snug">
                              {qa.questionNepali}
                            </p>
                          )}
                          {(bilingualMode === 'both' || bilingualMode === 'english') && (
                            <p className="text-[11px] sm:text-xs text-slate-300 mt-0.5 italic">
                              {qa.questionEnglish}
                            </p>
                          )}

                          {/* Revealed Answer Box */}
                          {isRevealed && (
                            <div className="mt-2.5 p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/50 text-xs text-emerald-100 animate-in fade-in slide-in-from-top-1 duration-150">
                              <span className="font-bold text-emerald-400 block mb-1">
                                ✓ शिक्षक अमन यादवको आधिकारिक उत्तर (Official Answer):
                              </span>
                              {(bilingualMode === 'both' || bilingualMode === 'nepali') && (
                                <p className="leading-relaxed font-medium">{qa.answerNepali}</p>
                              )}
                              {(bilingualMode === 'both' || bilingualMode === 'english') && (
                                <p className="text-[11px] text-emerald-300/80 mt-1 leading-normal">
                                  {qa.answerEnglish}
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Optional Diagram / Media Section */}
              {currentSlide.diagramUrl && (
                <div className="lg:col-span-5 flex flex-col items-center justify-center">
                  <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-950 shadow-md w-full">
                    <img
                      src={currentSlide.diagramUrl}
                      alt={currentSlide.diagramLabel || 'Lesson Diagram'}
                      className="w-full h-48 sm:h-56 object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <div className="p-2 bg-slate-900/90 text-center border-t border-slate-800">
                      <span className="text-xs font-semibold text-slate-300">
                        {currentSlide.diagramLabel || 'चित्र अवलोकन'}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* MANDATORY WATERMARK FOOTER */}
            <div className="border-t border-slate-800/80 pt-3 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
              <div className="flex items-center gap-2 font-medium tracking-wide text-indigo-400">
                <span className="inline-block w-2 h-2 rounded-full bg-indigo-500" />
                <span>{currentSlide.watermark}</span>
              </div>
              <div className="text-[11px] text-slate-500">
                श्री राष्ट्रिय माध्यमिक विद्यालय मुसहरनिया · विज्ञान प्रयोगशाला
              </div>
            </div>
          </div>
          )}
        </main>
      </div>

      {/* Bottom Slide Controller Bar */}
      <footer className="flex items-center justify-between px-6 py-3 bg-slate-900 border-t border-slate-800 shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={goToPrevSlide}
            disabled={currentSlideIndex === 0}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:hover:bg-slate-800 text-white text-xs font-bold rounded-lg transition-colors"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>अघिल्लो (Previous)</span>
          </button>

          <span className="text-xs font-mono font-bold text-slate-300 px-2">
            {currentSlideIndex + 1} / {deck.slides.length}
          </span>

          <button
            onClick={goToNextSlide}
            disabled={currentSlideIndex === deck.slides.length - 1}
            className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white text-xs font-bold rounded-lg transition-colors"
          >
            <span>पछिल्लो (Next)</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Keyboard help hint */}
        <div className="hidden sm:flex items-center gap-4 text-xs text-slate-400">
          <span>कीबोर्ड: Space / Arrow Keys प्रयोग गर्न सक्नुहुन्छ</span>
          <span>Esc: Fullscreen बन्द</span>
        </div>
      </footer>
    </div>
  );
};
