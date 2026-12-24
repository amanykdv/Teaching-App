import React, { useState } from 'react';
import {
  Smartphone,
  Apple,
  Globe,
  CheckCircle2,
  Clock,
  DollarSign,
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Layers,
  Lock,
} from 'lucide-react';

export const MobileRoadmapPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'roadmap' | 'monetization'>('roadmap');
  const [purchasedCourses, setPurchasedCourses] = useState<string[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleSimulatePurchase = (courseId: string, courseTitle: string) => {
    if (purchasedCourses.includes(courseId)) return;
    setPurchasedCourses((prev) => [...prev, courseId]);
    setToastMessage(`"${courseTitle}" को डेमो सदस्यता सफलतापूर्वक सक्रिय गरियो!`);
    setTimeout(() => setToastMessage(null), 3000);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden p-6 sm:p-8">
      {/* Toast */}
      {toastMessage && (
        <div className="mb-4 p-3 bg-emerald-600 text-white font-semibold text-xs rounded-xl shadow-md animate-bounce">
          {toastMessage}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <Smartphone className="w-4 h-4 text-indigo-500" />
            <span>मोबाइल एप्लिकेसन र व्यवसायिक विस्तार रोडम्याप</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Web → Android (Play Store) → iOS रोडम्याप तथा मोनेटाइजेसन
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            श्री अमन यादव आधिकारिक डिजिटल प्लेटफर्मको विस्तार कार्ययोजना र शैक्षिक नीतिहरू।
          </p>
        </div>

        {/* Switcher Tab */}
        <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-semibold self-start">
          <button
            onClick={() => setActiveTab('roadmap')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'roadmap'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            स्टोर चेकलिस्ट (Store Roadmap)
          </button>
          <button
            onClick={() => setActiveTab('monetization')}
            className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
              activeTab === 'monetization'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            शुल्क तथा नीति (Monetization & Policy)
          </button>
        </div>
      </div>

      {activeTab === 'roadmap' ? (
        /* Store Roadmap Grid */
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
          {/* Stage 1: Responsive Web & PWA */}
          <div className="p-5 rounded-2xl border-2 border-emerald-500 bg-emerald-50/20 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="p-2 rounded-xl bg-emerald-100 text-emerald-700">
                  <Globe className="w-5 h-5" />
                </span>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded-full">
                  चरण १: प्रत्यक्ष (LIVE)
                </span>
              </div>
              <h3 className="font-extrabold text-slate-900 text-sm">
                १. रेस्पोन्सिभ वेब र अफलाइन PWA
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                कुनै पनि कम्प्युटर, ल्यापटप वा स्मार्टफोन ब्राउजरबाट तत्काल पहुँच।
              </p>

              <div className="mt-4 space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="text-slate-700">
                    मुसहरनिया लगायत ग्रामीण भेगका लागि द्रुत गति र न्यून डाटा खपत
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="text-slate-700">
                    मोबाइल तथा ट्याब्लेटका लागि १००% अनुकूलित टच इन्टरफेस
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span className="text-slate-700">
                    नेपाली तथा अंग्रेजी दुईभाषी (Bilingual) प्रस्तुति इन्जिन
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-emerald-200/60 text-[11px] text-emerald-800 font-semibold">
              सम्पन्न स्थिति: १००% तैनाथी (Verified Working)
            </div>
          </div>

          {/* Stage 2: Android Play Store */}
          <div className="p-5 rounded-2xl border-2 border-indigo-500 bg-indigo-50/20 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
                  <Smartphone className="w-5 h-5" />
                </span>
                <span className="text-[11px] font-bold text-indigo-700 bg-indigo-100 px-2.5 py-0.5 rounded-full">
                  चरण २: तयारी (Q1 2027)
                </span>
              </div>
              <h3 className="font-extrabold text-slate-900 text-sm">
                २. एन्ड्रोइड प्ले स्टोर (Google Play APK/TWA)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                नेपालका ८५%+ विद्यार्थी तथा अभिभावकहरूका लागि एन्ड्रोइड एप।
              </p>

              <div className="mt-4 space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span className="text-slate-700">
                    Trusted Web Activity (TWA) आर्किटेक्चर र assetlinks.json
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <span className="text-slate-700">
                    अभिभावकका लागि दैनिक उपस्थिति र गृहकार्य पुश नोटिफिकेसन
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                  <span className="text-slate-700">
                    eSewa तथा Khalti मार्फत सिधै इन-एप भुक्तानी तयारी
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-indigo-200/60 text-[11px] text-indigo-800 font-semibold">
              सम्पन्न स्थिति: ८५% प्राविधिक तयारी सम्पन्न
            </div>
          </div>

          {/* Stage 3: iOS App Store */}
          <div className="p-5 rounded-2xl border-2 border-slate-300 bg-slate-50/50 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="p-2 rounded-xl bg-slate-200 text-slate-700">
                  <Apple className="w-5 h-5" />
                </span>
                <span className="text-[11px] font-bold text-slate-600 bg-slate-200 px-2.5 py-0.5 rounded-full">
                  चरण ३: योजना (Q3 2027)
                </span>
              </div>
              <h3 className="font-extrabold text-slate-900 text-sm">
                ३. एप्पल एप स्टोर (iOS / iPadOS)
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                आईप्याड र डिजिटल ह्वाइटबोर्ड प्रयोग गर्ने शिक्षक र विद्यालयका लागि।
              </p>

              <div className="mt-4 space-y-2 text-xs">
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span className="text-slate-700">
                    Capacitor / SwiftUI हाइब्रिड कन्टेनर समायोजन
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span className="text-slate-700">
                    एप्पल पेन्सिल (Apple Pencil) ले स्लाइड कोर्न मिल्ने सुबिधा
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                  <span className="text-slate-700">
                    Apple School Manager र शैक्षिक संस्थान इजाजतपत्र
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-200 text-[11px] text-slate-500 font-semibold">
              सम्पन्न स्थिति: वास्तुकला डिजाइन चरण
            </div>
          </div>
        </div>
      ) : (
        /* Monetization & Policy Panel */
        <div className="pt-6 space-y-6">
          {/* Ethical Policy Card */}
          <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-900 mb-1">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              <span>श्री राष्ट्रिय माध्यमिक विद्यालय मुसहरनिया — शैक्षिक नैतिकता नीति</span>
            </div>
            <p className="text-xs text-amber-800 leading-relaxed">
              सरकारी विद्यालयका सम्पूर्ण विद्यार्थीहरूका लागि आधारभूत विज्ञान पाठ्यपुस्तक, दैनिक कक्षा स्लाइड, र गृहकार्य १००% नि:शुल्क रहनेछ। कुनै पनि विद्यार्थी आर्थिक अभावका कारण अध्ययनबाट वञ्चित हुनुपर्ने छैन।
            </p>
          </div>

          {/* Premium Courses & Toolkits */}
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 mb-3">
              ऐच्छिक प्रिमियम कोर्स तथा शिक्षक टूलकिटहरू (Optional Premium Add-ons)
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Course 1 */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                      एस.ई.ई. विशेष
                    </span>
                    <span className="font-mono font-bold text-slate-900 text-sm">रु. ४९९/-</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    एस.ई.ई. १००% विज्ञान नतिजा ग्यारेन्टी बूस्टर (SEE A+ Booster)
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    अमन सरद्वारा विगत १० वर्षका बोर्ड प्रश्नहरू, ५००+ गणितीय हिसाब हल, र व्यक्तिगत शंका समाधान।
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-emerald-600 font-semibold">
                    {purchasedCourses.includes('c1') ? 'सक्रिय छ (Enrolled)' : 'जीवनभर पहुँच (Lifetime Access)'}
                  </span>
                  <button
                    onClick={() => handleSimulatePurchase('c1', 'SEE A+ Booster')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      purchasedCourses.includes('c1')
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    }`}
                  >
                    {purchasedCourses.includes('c1') ? 'पहुँच खुला छ' : 'डेमो खरिद (NPR 499)'}
                  </button>
                </div>
              </div>

              {/* Course 2 */}
              <div className="p-5 rounded-2xl border border-slate-200 bg-white shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
                      शिक्षक विशेष
                    </span>
                    <span className="font-mono font-bold text-slate-900 text-sm">रु. ९९९ / वर्ष</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">
                    डिजिटल विज्ञान शिक्षक टूलकिट (PPTX + प्रश्नपत्र जनरेटर)
                  </h4>
                  <p className="text-xs text-slate-500 mt-1">
                    नेपालभरिका विज्ञान शिक्षकहरूका लागि तयार पारिएका २५०+ सम्पादनयोग्य PPTX स्लाइड र वार्षिक परीक्षा प्रश्नपत्र।
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-emerald-600 font-semibold">
                    {purchasedCourses.includes('c2') ? 'सक्रिय छ (Enrolled)' : 'वार्षिक संस्थागत अनुमति'}
                  </span>
                  <button
                    onClick={() => handleSimulatePurchase('c2', 'Teacher Toolkit')}
                    className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                      purchasedCourses.includes('c2')
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                    }`}
                  >
                    {purchasedCourses.includes('c2') ? 'पहुँच खुला छ' : 'डेमो सदस्यता (NPR 999)'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
