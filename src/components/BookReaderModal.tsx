import React, { useState } from 'react';
import { BookItem } from '../types';
import {
  X,
  BookOpen,
  Download,
  ChevronLeft,
  ChevronRight,
  ZoomIn,
  ZoomOut,
  FileCheck,
  Search,
  Bookmark,
} from 'lucide-react';

interface BookReaderModalProps {
  book: BookItem | null;
  onClose: () => void;
}

export const BookReaderModal: React.FC<BookReaderModalProps> = ({ book, onClose }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [zoomLevel, setZoomLevel] = useState(100);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'reader' | 'toc'>('reader');

  if (!book) return null;

  const tableOfContents = [
    { page: 1, title: 'पाठ्यक्रम तथा शिक्षण सिकाइ उद्देश्य (Curriculum Objectives)' },
    { page: 12, title: 'एकाइ १: बल र गति (Unit 1: Force and Motion)' },
    { page: 48, title: 'एकाइ २: चाप र पास्कलको नियम (Unit 2: Pressure)' },
    { page: 86, title: 'एकाइ ३: प्रकाश र परावर्तन (Unit 3: Optics & Light)' },
    { page: 124, title: 'एकाइ ४: रासायनिक प्रतिक्रिया (Unit 4: Chemical Reactions)' },
    { page: 172, title: 'एकाइ ५: वनस्पति कोष र जीवन प्रक्रिया (Unit 5: Biology & Genetics)' },
    { page: 220, title: 'प्रयोगात्मक परीक्षा अभ्यास तथा नमुना प्रश्नहरू (Practical Lab Manual)' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-2 sm:p-4">
      <div className="bg-white rounded-2xl border border-slate-200 w-full max-w-4xl h-[88vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Top Header */}
        <header className="flex items-center justify-between px-5 py-3 border-b border-slate-200 bg-slate-50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 line-clamp-1">
                {book.titleNepali}
              </h3>
              <p className="text-[11px] text-slate-500 line-clamp-1">
                {book.publisher} · {book.pages} Pages · {book.fileSize}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Download Button */}
            {book.fileDataUrl || book.downloadUrl ? (
              <a
                href={book.fileDataUrl || book.downloadUrl}
                download={book.fileDataUrl ? `${book.title.replace(/\s+/g, '_')}.pdf` : undefined}
                target={book.downloadUrl ? '_blank' : undefined}
                rel={book.downloadUrl ? 'noopener noreferrer' : undefined}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-semibold transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>PDF डाउनलोड</span>
              </a>
            ) : (
              <span className="text-[11px] text-slate-500 font-semibold px-2 py-1 bg-slate-100 rounded-lg">
                अध्ययन मोड (Read Mode)
              </span>
            )}

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Reader Sub-nav Controls */}
        <div className="flex items-center justify-between px-5 py-2 bg-slate-100 border-b border-slate-200 text-xs">
          <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200">
            <button
              onClick={() => setActiveTab('reader')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                activeTab === 'reader'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              पुस्तक पृष्ठ (Page View)
            </button>
            <button
              onClick={() => setActiveTab('toc')}
              className={`px-3 py-1 rounded text-xs font-semibold transition-colors ${
                activeTab === 'toc'
                  ? 'bg-indigo-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              विषयसूची (Index)
            </button>
          </div>

          {activeTab === 'reader' && !book.fileDataUrl && !book.downloadUrl && (
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setZoomLevel((z) => Math.max(70, z - 10))}
                  className="p-1 rounded bg-white border border-slate-200 hover:bg-slate-50"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5 text-slate-600" />
                </button>
                <span className="font-mono text-[11px] text-slate-600 px-1">{zoomLevel}%</span>
                <button
                  onClick={() => setZoomLevel((z) => Math.min(150, z + 10))}
                  className="p-1 rounded bg-white border border-slate-200 hover:bg-slate-50"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5 text-slate-600" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => p - 1)}
                  className="p-1 rounded bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-700" />
                </button>
                <span className="font-mono font-bold text-slate-800">
                  {currentPage} / {book.pages}
                </span>
                <button
                  disabled={currentPage >= book.pages}
                  onClick={() => setCurrentPage((p) => p + 1)}
                  className="p-1 rounded bg-white border border-slate-200 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4 text-slate-700" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Main Area */}
        <div className="flex-1 overflow-y-auto bg-slate-200/80 p-4 sm:p-6 flex justify-center items-start">
          {activeTab === 'toc' ? (
            <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-2xl w-full shadow-sm">
              <h4 className="text-sm font-bold text-slate-900 mb-4 pb-2 border-b border-slate-100 flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-indigo-600" />
                <span>पाठ्यपुस्तकको आधिकारिक विषयसूची (Curriculum Table of Contents)</span>
              </h4>
              <div className="space-y-2">
                {tableOfContents.map((item, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setCurrentPage(item.page);
                      setActiveTab('reader');
                    }}
                    className="w-full text-left p-3 rounded-lg hover:bg-slate-50 border border-slate-100 hover:border-indigo-200 flex items-center justify-between text-xs transition-colors group"
                  >
                    <span className="font-semibold text-slate-800 group-hover:text-indigo-600">
                      {item.title}
                    </span>
                    <span className="font-mono text-slate-400 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                      पृष्ठ {item.page}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          ) : book.fileDataUrl || book.downloadUrl ? (
            <div className="w-full h-full min-h-[540px] bg-white rounded-xl border border-slate-300 overflow-hidden shadow-lg">
              <iframe
                src={book.fileDataUrl || book.downloadUrl}
                title={book.titleNepali}
                className="w-full h-full border-0"
              />
            </div>
          ) : (
            /* Page Canvas Simulator */
            <div
              className="bg-white rounded-xl shadow-lg border border-slate-300 max-w-2xl w-full p-8 sm:p-12 transition-transform duration-150 relative min-h-[500px] flex flex-col justify-between"
              style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
            >
              {/* Page Header */}
              <div className="border-b border-slate-200 pb-4 flex items-center justify-between text-xs text-slate-400">
                <span>नेपाल सरकार · शिक्षा, विज्ञान तथा प्रविधि मन्त्रालय</span>
                <span>पाठ्यक्रम विकास केन्द्र (CDC)</span>
              </div>

              {/* Book Content Rendering */}
              <div className="my-8 space-y-4">
                <div className="text-center mb-6">
                  <span className="text-xs uppercase font-bold text-indigo-600 tracking-wider">
                    कक्षा १० विज्ञान तथा प्रविधि
                  </span>
                  <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                    एकाइ १: बल, गुरुत्वाकर्षण र प्रवेग
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    (पृष्ठ {currentPage} / {book.pages})
                  </p>
                </div>

                <div className="space-y-3 text-xs text-slate-700 leading-relaxed text-justify">
                  <p>
                    <strong>१.१ गुरुत्वाकर्षण बल (Gravitational Force):</strong> न्यूटनले रुखबाट स्याउ भुइँमा खसेको घटना अवलोकन गरी ब्रम्हाण्डका सबै पिण्डहरू बीच परस्पर आकर्षण बल हुने तथ्य पत्ता लगाएका थिए। यो बल पिण्डहरूको द्रव्यमान र केन्द्र बीचको दूरीमा निर्भर गर्दछ।
                  </p>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-center font-mono font-bold text-slate-800 my-2">
                    F = G × (m₁ × m₂) / d²
                  </div>
                  <p>
                    जहाँ G विश्वव्यापी गुरुत्वाकर्षण अचर हो। यसको मान हेनरी क्याभेन्डिसले 6.67 × 10⁻¹¹ N m²/kg² प्रमाणित गरेका थिए।
                  </p>
                  <p>
                    <strong>१.२ शिक्षक टिपोट (Aman Sir Note):</strong> एस.ई.ई. परीक्षामा २ अंकको परिभाषा र ३ अंकको गणितीय हिसाब अनिवार्य सोधिने गर्दछ। सूत्र लेख्दा सधैं एकाइ (Unit) अनिवार्य उल्लेख गर्नुहोस्।
                  </p>
                </div>
              </div>

              {/* Page Footer */}
              <div className="border-t border-slate-200 pt-3 flex items-center justify-between text-[11px] text-slate-400">
                <span>श्री राष्ट्रिय माध्यमिक विद्यालय मुसहरनिया डिजिटल पुस्तकालय</span>
                <span className="font-mono font-bold text-slate-600">PAGE {currentPage}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
