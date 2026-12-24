import React, { useState } from 'react';
import { PresentationDeck } from '../types';
import {
  buildDeckFromPdfSource,
  enforceSlideCount,
  generatePptxExportBlob,
  TEACHER_WATERMARK,
} from '../utils/deckRules';
import {
  UploadCloud,
  FileText,
  Sparkles,
  Layers,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Download,
  Play,
  Languages,
  BookOpen,
  Lock,
  ShieldAlert,
  LogIn,
} from 'lucide-react';

import { GRADE_8_HEALTH_UNIT_5_DECK } from '../data/grade8HealthDeck';
import { UserProfile } from '../types';
import { checkIsAdmin } from '../services/userService';

interface PdfToDeckPortalProps {
  onDeckCreated: (deck: PresentationDeck) => void;
  onLaunchPresenter: (deck: PresentationDeck) => void;
  currentClassId: string;
  currentUser?: UserProfile | null;
  onOpenAuthForAdmin?: () => void;
}

const PRESET_SAMPLE_PDFS = [
  {
    name: 'CDC_Grade8_Health_Unit5_Reproductive_Health.pdf',
    titleNepali: 'कक्षा ८: एकाइ ५ यौनिक तथा प्रजनन स्वास्थ्य',
    titleEnglish: 'Grade 8: Unit 5 Sexual and Reproductive Health',
    pages: 8,
    slides: 11,
    classId: 'grade-8',
    notes: 'श्री राष्ट्रिय माध्यमिक विद्यालय मुसहरनिया, स्वास्थ्य, शारीरिक तथा सिर्जनात्मक कला (कक्षा ८), एकाइ ५: यौनिक तथा प्रजनन स्वास्थ्य, श्री अमन यादव (विज्ञान शिक्षक), WhatsApp: 9844050506.',
    deckOverride: GRADE_8_HEALTH_UNIT_5_DECK,
  },
  {
    name: 'CDC_Grade10_Science_Unit1_Force_and_Gravity.pdf',
    titleNepali: 'कक्षा १०: बल, गुरुत्वाकर्षण र तौलविहीनता',
    titleEnglish: 'Grade 10: Force, Gravity & Weightlessness',
    pages: 5,
    slides: 5,
    classId: 'grade-10',
    notes: 'Include numerical problems on g = GM/R² and Moon weight calculations for SEE exam.',
    diagramUrl: '/src/assets/images/science_lab_classroom_1798130392835.jpg',
  },
  {
    name: 'CDC_Grade9_Biology_Unit2_Plant_Cell_Photosynthesis.pdf',
    titleNepali: 'कक्षा ९: वनस्पति कोष र प्रकाश संश्लेषण',
    titleEnglish: 'Grade 9: Plant Cell & Photosynthesis Mechanism',
    pages: 4,
    classId: 'grade-9',
    notes: 'Focus on chloroplast stroma vs thylakoid light reactions and oxygen release from water.',
    diagramUrl: '/src/assets/images/biology_cell_diagram_1798130391969.jpg',
  },
  {
    name: 'CDC_Grade8_Physics_Unit3_Pressure_Hydraulics.pdf',
    titleNepali: 'कक्षा ८: चाप, पास्कलको नियम र हाइड्रोलिक यन्त्र',
    titleEnglish: 'Grade 8: Pressure, Pascal Principle & Hydraulics',
    pages: 3,
    classId: 'grade-8',
    notes: 'Include BLE questions on hydraulic brakes and why needles pierce easily (P=F/A).',
  },
];

export const PdfToDeckPortal: React.FC<PdfToDeckPortalProps> = ({
  onDeckCreated,
  onLaunchPresenter,
  currentClassId,
  currentUser,
  onOpenAuthForAdmin,
}) => {
  const isAdmin = checkIsAdmin(currentUser);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedPresetIndex, setSelectedPresetIndex] = useState<number>(0);
  const [titleNepali, setTitleNepali] = useState(PRESET_SAMPLE_PDFS[0].titleNepali);
  const [titleEnglish, setTitleEnglish] = useState(PRESET_SAMPLE_PDFS[0].titleEnglish);
  const [pdfPages, setPdfPages] = useState<number>(PRESET_SAMPLE_PDFS[0].pages);
  const [requestedSlides, setRequestedSlides] = useState<number>(PRESET_SAMPLE_PDFS[0].pages);
  const [targetClass, setTargetClass] = useState<string>(currentClassId);
  const [promptNotes, setPromptNotes] = useState<string>(PRESET_SAMPLE_PDFS[0].notes);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [generationStep, setGenerationStep] = useState<string>('');
  const [generatedDeck, setGeneratedDeck] = useState<PresentationDeck | null>(null);
  const [errorNotice, setErrorNotice] = useState<string | null>(null);

  // Handle Preset selection
  const handleSelectPreset = (idx: number) => {
    setSelectedPresetIndex(idx);
    setSelectedFile(null);
    const p = PRESET_SAMPLE_PDFS[idx];
    setTitleNepali(p.titleNepali);
    setTitleEnglish(p.titleEnglish);
    setPdfPages(p.pages);
    setRequestedSlides(p.pages);
    setTargetClass(p.classId);
    setPromptNotes(p.notes);
    setErrorNotice(null);
  };

  // Real file upload simulation
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setSelectedPresetIndex(-1);

      // Estimate pages based on size or default
      const estimatedPages = Math.max(3, Math.min(15, Math.ceil(file.size / (100 * 1024))));
      setPdfPages(estimatedPages);
      setRequestedSlides(estimatedPages);

      const baseName = file.name.replace(/\.[^/.]+$/, '');
      setTitleEnglish(`Science Module: ${baseName}`);
      setTitleNepali(`विज्ञान पाठ्यांश: ${baseName}`);
      setErrorNotice(null);
    }
  };

  // Slide count change handler with enforcement
  const handleSlideCountChange = (val: number) => {
    if (val < pdfPages) {
      setErrorNotice(
        `नियम: स्लाइड संख्या PDF पृष्ठ संख्या (${pdfPages}) भन्दा कम हुन सक्दैन। स्लाइड संख्या कम्तीमा ${pdfPages} हुनुपर्छ।`
      );
      setRequestedSlides(pdfPages);
    } else {
      setErrorNotice(null);
      setRequestedSlides(val);
    }
  };

  // Generate Deck action
  const handleGenerateDeck = () => {
    const finalSlides = enforceSlideCount(pdfPages, requestedSlides);
    setIsProcessing(true);
    setGenerationStep('१/४: PDF कागजातको संरचना र पृष्ठहरू विश्लेषण गर्दै...');

    setTimeout(() => {
      setGenerationStep('२/४: नेपाली र अंग्रेजी दुईभाषी (Bilingual) बुँदाहरू तयार गर्दै...');
    }, 700);

    setTimeout(() => {
      setGenerationStep('३/४: अन्तरक्रियात्मक बहु-वैकल्पिक क्विज (MCQ) निर्माण गर्दै...');
    }, 1400);

    setTimeout(() => {
      setGenerationStep('४/४: श्री अमन यादव आधिकारिक वाटरमार्क प्रमाणीकरण जोड्दै...');
    }, 2000);

    setTimeout(() => {
      const preset = selectedPresetIndex >= 0 ? PRESET_SAMPLE_PDFS[selectedPresetIndex] : null;

      let newDeck: PresentationDeck;
      if (preset && 'deckOverride' in preset && preset.deckOverride) {
        newDeck = preset.deckOverride as PresentationDeck;
      } else {
        const diagram = preset?.diagramUrl;
        newDeck = buildDeckFromPdfSource({
          titleNepali,
          titleEnglish,
          classId: targetClass,
          pdfPages,
          requestedSlides: finalSlides,
          promptNotes,
          diagramUrl: diagram,
          authorId: currentUser?.id || 'admin-aman-yadav',
          authorName: currentUser?.fullName || 'श्री अमन यादव (विज्ञान शिक्षक)',
          authorRole: 'admin',
          authorEmail: currentUser?.emailOrPhone || 'amanydv.k@gmail.com',
          authorIemis: currentUser?.iemisCode || 'T-MUSH-9844',
        });
      }

      setGeneratedDeck(newDeck);
      onDeckCreated(newDeck);
      setIsProcessing(false);
      setGenerationStep('');
    }, 2400);
  };

  // PPTX Export hook
  const handleExportPptx = () => {
    if (!generatedDeck) return;
    const blobData = generatePptxExportBlob(generatedDeck);
    const blob = new Blob([blobData.content], { type: blobData.mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = blobData.fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (!isAdmin) {
    return (
      <div className="bg-white rounded-2xl border-2 border-[#003893] shadow-md overflow-hidden p-6 sm:p-8">
        <div className="flex flex-col items-center justify-center text-center py-10 max-w-xl mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-red-100 border-2 border-[#DC143C] text-[#DC143C] flex items-center justify-center shadow-lg">
            <Lock className="w-8 h-8" />
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DC143C]/10 text-[#DC143C] text-xs font-bold border border-[#DC143C]/20 uppercase tracking-wider">
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>व्यवस्थापक मात्र पहुँच (Admin Access Only)</span>
          </div>

          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            PDF-to-Deck रूपान्तरण पोर्टल (NotebookLM-Style Slide Generator)
          </h2>

          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            यो स्लाइड जेनेरेटर सेक्सन केवल मुख्य व्यवस्थापक <strong className="text-[#003893]">श्री अमन यादव (विज्ञान शिक्षक)</strong> का लागि मात्र सुरक्षित गरिएको छ।
            नयाँ PDF पाठ्यपुस्तकलाई आधिकारिक रूपमा स्लाइड तथा क्विज डेकमा रूपान्तरण गर्न व्यवस्थापकको रूपमा लगइन गर्नुहोस्।
          </p>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 text-left w-full space-y-1">
            <div className="font-bold text-slate-800">सूचना तथा नियमहरू:</div>
            <div>• विद्यार्थी तथा अन्य शिक्षकहरूले माथिको <strong>कक्षा हब (Class Hub)</strong> बाट सबै उपलब्ध PPTX स्लाइडहरू खुला रूपमा अध्ययन तथा प्रस्तुति गर्न सक्नुहुन्छ।</div>
            <div>• अन्य शिक्षकहरूले आफ्नै कक्षा र विषयका स्लाइडहरू सिर्जना तथा सम्पादन गर्न पाउनुहुन्छ।</div>
          </div>

          {onOpenAuthForAdmin && (
            <button
              onClick={onOpenAuthForAdmin}
              className="mt-2 px-6 py-2.5 bg-[#DC143C] hover:bg-[#B31031] text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <LogIn className="w-4 h-4" />
              <span>श्री अमन यादव (व्यवस्थापक) लगइन गर्नुहोस्</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border-2 border-[#003893] shadow-sm overflow-hidden p-6 sm:p-8">
      {/* Header with Nepal flag theme */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-[#DC143C] uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>NotebookLM-स्टाइल इन्टेलिजेन्ट पोर्टल (Admin Only)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            PDF-to-Deck रूपान्तरण पोर्टल (Interactive Slide Generator)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            कुनै पनि विज्ञान पाठ्यपुस्तक वा टिपोट PDF अपलोड गर्नुहोस् र तत्काल अन्तरक्रियात्मक स्लाइड, क्विज र वाटरमार्क सहितको प्रस्तुति प्राप्त गर्नुहोस्।
          </p>
        </div>

        {/* Certified Badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-50 border border-[#DC143C]/30 text-xs text-[#DC143C] font-bold self-start">
          <ShieldCheck className="w-4 h-4 text-[#DC143C]" />
          <span>अमन यादव प्रमाणित (Admin Certified)</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6">
        {/* Left Column: Upload & Configuration Form */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Preset Sample selection */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              नमुना पाठ्यपुस्तक छनोट (Select Pre-loaded CDC Chapter or Upload PDF)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {PRESET_SAMPLE_PDFS.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectPreset(idx)}
                  className={`p-3 rounded-xl border text-left transition-all text-xs flex flex-col justify-between ${
                    selectedPresetIndex === idx
                      ? 'border-indigo-600 bg-indigo-50/50 text-indigo-900 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-slate-50/50'
                  }`}
                >
                  <div className="font-semibold line-clamp-1">{preset.titleNepali}</div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {preset.pages} पृष्ठहरू (Pages) · {preset.classId.toUpperCase()}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Custom PDF Upload Zone */}
          <div className="border-2 border-dashed border-slate-300 rounded-xl p-5 text-center bg-slate-50/50 hover:bg-slate-50 transition-colors">
            <input
              type="file"
              id="pdf-upload-input"
              accept=".pdf"
              onChange={handleFileUpload}
              className="hidden"
            />
            <label
              htmlFor="pdf-upload-input"
              className="flex flex-col items-center justify-center cursor-pointer"
            >
              <UploadCloud className="w-8 h-8 text-indigo-600 mb-2" />
              <span className="text-xs font-bold text-slate-800">
                {selectedFile ? selectedFile.name : 'तपाईंको आफ्नै PDF यहाँ अपलोड गर्नुहोस् (Click to Upload PDF)'}
              </span>
              <span className="text-[11px] text-slate-500 mt-1">
                {selectedFile
                  ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB · अनुमानित ${pdfPages} पृष्ठ`
                  : 'विज्ञान टिपोट, नमुना प्रश्न वा सरकारी पाठ्यपुस्तक (PDF Supported)'}
              </span>
            </label>
          </div>

          {/* Target Class and Title Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                कक्षा छनोट (Target Grade)
              </label>
              <select
                value={targetClass}
                onChange={(e) => setTargetClass(e.target.value)}
                className="w-full text-xs font-medium bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="grade-10">कक्षा १० (Grade 10 SEE)</option>
                <option value="grade-9">कक्षा ९ (Grade 9)</option>
                <option value="grade-8">कक्षा ८ (Grade 8 BLE)</option>
                <option value="grade-7">कक्षा ७ (Grade 7)</option>
                <option value="grade-6">कक्षा ६ (Grade 6)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                PDF पृष्ठ संख्या (PDF Pages)
              </label>
              <input
                type="number"
                min={1}
                value={pdfPages}
                onChange={(e) => {
                  const p = Math.max(1, Number(e.target.value));
                  setPdfPages(p);
                  if (requestedSlides < p) {
                    setRequestedSlides(p);
                  }
                }}
                className="w-full text-xs font-mono font-bold bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Slide Count Enforcer */}
          <div className="p-4 rounded-xl bg-indigo-50/60 border border-indigo-100">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-bold text-indigo-950 flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-indigo-600" />
                <span>अपेक्षित स्लाइड संख्या (Target Slide Count)</span>
              </label>
              <span className="text-xs font-mono font-bold text-indigo-700 bg-white px-2 py-0.5 rounded border border-indigo-200">
                {requestedSlides} Slides
              </span>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="range"
                min={pdfPages}
                max={Math.max(pdfPages * 3, 20)}
                value={requestedSlides}
                onChange={(e) => handleSlideCountChange(Number(e.target.value))}
                className="flex-1 accent-indigo-600 cursor-pointer"
              />
              <span className="text-xs text-slate-600 shrink-0 font-medium">
                (न्यूनतम: {pdfPages})
              </span>
            </div>

            <p className="text-[11px] text-indigo-800 mt-2 flex items-center gap-1 font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
              <span>
                अनिवार्य नियम लागु: प्रत्येक PDF पृष्ठको सामग्री संरक्षण गर्न स्लाइड संख्या कम्तीमा पृष्ठ संख्या बराबर वा बढी हुनुपर्दछ (Slides ≥ {pdfPages})।
              </span>
            </p>

            {errorNotice && (
              <p className="text-xs text-rose-600 font-semibold mt-2 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errorNotice}</span>
              </p>
            )}
          </div>

          {/* Reference Notes & Prompt */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              थप शिक्षक टिपोट / परीक्षा केन्द्रित निर्देशनहरू (Optional Teacher Notes)
            </label>
            <textarea
              rows={2}
              value={promptNotes}
              onChange={(e) => setPromptNotes(e.target.value)}
              placeholder="उदा: एस.ई.ई. परीक्षाका महत्वपूर्ण सुत्रहरू र २ वटा गणितीय समस्या समावेश गर्नुहोस्..."
              className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Watermark Notice */}
          <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 font-medium">
            <span className="font-bold shrink-0">वाटरमार्क नीति:</span>
            <span className="font-mono text-[11px] bg-white px-2 py-0.5 rounded border border-amber-300">
              "{TEACHER_WATERMARK}"
            </span>
          </div>

          {/* Submit Generator Button */}
          <button
            type="button"
            onClick={handleGenerateDeck}
            disabled={isProcessing}
            className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>
              {isProcessing
                ? 'स्लाइडहरू निर्माण भइरहेको छ (Generating Presentation)...'
                : 'प्रस्तुति डेक निर्माण गर्नुहोस् (Generate Interactive Deck)'}
            </span>
          </button>

          {isProcessing && (
            <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-200 text-xs text-indigo-900 flex items-center gap-2 animate-pulse">
              <span className="w-2 h-2 rounded-full bg-indigo-600 animate-ping" />
              <span>{generationStep}</span>
            </div>
          )}
        </div>

        {/* Right Column: Live Output & Action Preview */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-slate-50 rounded-xl p-5 border border-slate-200">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span>निर्मित प्रस्तुति पूर्वावलोकन (Deck Preview)</span>
              </h3>
              {generatedDeck && (
                <span className="text-[11px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded">
                  तयार छ (Ready)
                </span>
              )}
            </div>

            {generatedDeck ? (
              <div className="mt-4 flex flex-col gap-3">
                <div className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm">
                  <div className="text-xs font-bold text-indigo-600">{generatedDeck.classId.toUpperCase()}</div>
                  <h4 className="text-sm font-extrabold text-slate-900 mt-0.5">
                    {generatedDeck.titleNepali}
                  </h4>
                  <p className="text-xs text-slate-500">{generatedDeck.title}</p>

                  <div className="grid grid-cols-2 gap-2 my-3 text-[11px]">
                    <div className="bg-slate-50 p-2 rounded border border-slate-100">
                      <span className="text-slate-400 block">कुल स्लाइड:</span>
                      <span className="font-bold text-slate-800">{generatedDeck.slideCount} Slides</span>
                    </div>
                    <div className="bg-slate-50 p-2 rounded border border-slate-100">
                      <span className="text-slate-400 block">मूल PDF पृष्ठ:</span>
                      <span className="font-bold text-slate-800">{generatedDeck.pageCount} Pages</span>
                    </div>
                  </div>

                  {/* Per-slide watermark check */}
                  <div className="text-[11px] text-slate-600 bg-indigo-50/50 p-2 rounded border border-indigo-100">
                    <span className="font-bold text-indigo-900 block">प्रत्येक स्लाइडमा वाटरमार्क:</span>
                    <span className="text-[10px] text-indigo-700 font-medium">
                      {generatedDeck.slides[0]?.watermark}
                    </span>
                  </div>
                </div>

                {/* First Slide Sample Snippet */}
                <div className="p-3 bg-white rounded-xl border border-slate-200 text-xs">
                  <span className="text-[10px] font-bold text-slate-400 uppercase">
                    पहिलो स्लाइड नमुना (Sample Slide 1)
                  </span>
                  <p className="font-bold text-slate-800 mt-1">
                    {generatedDeck.slides[0]?.titleNepali}
                  </p>
                  <ul className="list-disc list-inside text-slate-600 text-[11px] mt-1 space-y-0.5">
                    {generatedDeck.slides[0]?.keyPointsNepali.slice(0, 2).map((pt, i) => (
                      <li key={i} className="line-clamp-1">{pt}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="my-10 text-center flex flex-col items-center justify-center text-slate-400">
                <BookOpen className="w-10 h-10 mb-2 text-slate-300" />
                <p className="text-xs font-semibold text-slate-600">
                  कुनै पनि प्रस्तुति निर्माण गरिएको छैन
                </p>
                <p className="text-[11px] text-slate-400 max-w-xs mt-1">
                  बायाँतर्फको फारमबाट PDF छनोट गरी "प्रस्तुति डेक निर्माण गर्नुहोस्" थिच्नुहोस्।
                </p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-2 pt-4 border-t border-slate-200">
            {generatedDeck ? (
              <>
                <button
                  type="button"
                  onClick={() => onLaunchPresenter(generatedDeck)}
                  className="w-full sm:flex-1 py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors shadow-sm"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>प्रस्तुति सुरु गर्नुहोस् (Present)</span>
                </button>

                <button
                  type="button"
                  onClick={handleExportPptx}
                  className="w-full sm:w-auto py-2.5 px-3 bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                  title="Download PPTX Export Payload"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>PPTX डाउनलोड</span>
                </button>
              </>
            ) : (
              <div className="text-center w-full text-[11px] text-slate-400 italic">
                स्लाइड निर्माण भएपछि प्रेजेन्टर र PPTX डाउनलोड सक्रिय हुनेछ।
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
