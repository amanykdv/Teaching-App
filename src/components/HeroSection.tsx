import React, { useState } from 'react';
import {
  Youtube,
  Facebook,
  Phone,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Sparkles,
  BookOpen,
  Award,
  Users,
  Compass,
  ArrowRight,
  ExternalLink,
} from 'lucide-react';

interface HeroSectionProps {
  onExploreClasses: () => void;
  onOpenPdfPortal: () => void;
  onOpenAuth: () => void;
  isAdmin?: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExploreClasses,
  onOpenPdfPortal,
  onOpenAuth,
  isAdmin = false,
}) => {
  const [isPlayingVideo, setIsPlayingVideo] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [videoProgress, setVideoProgress] = useState(38); // 38% progress demo

  const toggleVideoPlay = () => {
    setIsPlayingVideo(!isPlayingVideo);
  };

  return (
    <section className="bg-gradient-to-b from-[#07152E] via-[#0A192F] to-[#07152E] text-white pt-8 pb-14 px-4 sm:px-6 lg:px-8 border-b-2 border-[#DC143C]">
      <div className="max-w-7xl mx-auto">
        {/* Main Grid: Teacher Profile & Info (Left) + Video Player & Channels (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Teacher Intro & Pedagogy */}
          <div className="lg:col-span-7 flex flex-col gap-5">
            {/* School & Designation Trust Markers */}
            <div className="flex items-center gap-2 text-xs font-semibold text-blue-200">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#DC143C] ring-2 ring-white/30" />
              <span>श्री राष्ट्रिय माध्यमिक विद्यालय मुसहरनिया · धनुषा</span>
              <span className="text-slate-500">·</span>
              <span className="text-emerald-400">सक्रिय विज्ञान प्रयोगशाला</span>
            </div>

            {/* Teacher Headline & Name */}
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="bg-[#DC143C] text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded uppercase tracking-wider">
                  नेपालको झण्डा समर्पित विज्ञान पोर्टल
                </span>
              </div>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight text-white text-balance">
                श्री अमन यादव
                <span className="block text-xl sm:text-2xl font-medium text-slate-300 mt-1">
                  विज्ञान शिक्षक (Science Educator & Digital Pedagogy Lead)
                </span>
              </h1>

              <p className="text-sm sm:text-base text-slate-400 mt-3 leading-relaxed max-w-2xl">
                कक्षा ६ देखि १० सम्मका विद्यार्थीहरूलाई प्रयोगात्मक विज्ञान, अन्तरक्रियात्मक PPTX प्रस्तुति, र एस.ई.ई. (SEE) परीक्षा केन्द्रित डिजिटल अध्ययन सामग्री प्रदान गर्ने आधिकारिक मञ्च।
              </p>
            </div>

            {/* Specializations and Key Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-2">
              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/80">
                <span className="text-[11px] text-slate-400 block">अध्यापन विषय</span>
                <span className="text-xs font-bold text-white">भौतिक / रसायन / जीव</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/80">
                <span className="text-[11px] text-slate-400 block">सम्बद्ध कक्षा</span>
                <span className="text-xs font-bold text-white">कक्षा ६, ७, ८, ९, १०</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/80">
                <span className="text-[11px] text-slate-400 block">SEE सफलता</span>
                <span className="text-xs font-bold text-emerald-400">१००% उत्तीर्ण नतिजा</span>
              </div>
              <div className="p-3 rounded-xl bg-slate-800/60 border border-slate-700/80">
                <span className="text-[11px] text-slate-400 block">सम्पर्क / WhatsApp</span>
                <span className="text-xs font-mono font-bold text-amber-400">9844050506</span>
              </div>
            </div>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={onExploreClasses}
                className="py-3 px-5 bg-[#DC143C] hover:bg-[#B31031] text-white font-bold text-xs sm:text-sm rounded-xl transition-all shadow-lg shadow-red-900/40 flex items-center gap-2 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" />
                <span>कक्षा हब हेर्नुहोस् (Explore Classes 6-10)</span>
              </button>

              {isAdmin && (
                <button
                  onClick={onOpenPdfPortal}
                  className="py-3 px-5 bg-[#003893] hover:bg-[#002d75] text-white font-bold text-xs sm:text-sm rounded-xl border border-blue-400/30 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>PDF-to-Deck पोर्टल (AI Presentation)</span>
                </button>
              )}
            </div>

            {/* Portfolio Social Hubs Channels (YouTube, Facebook, WhatsApp) */}
            <div className="pt-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
                आधिकारिक च्यानल तथा सामाजिक संजाल (Official Social Hubs)
              </span>

              <div className="flex flex-wrap items-center gap-2.5">
                {/* YouTube Button */}
                <a
                  href="https://youtube.com/@AmanYadavOfficial"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-600/20 hover:bg-red-600 text-red-200 hover:text-white border border-red-500/40 text-xs font-semibold transition-all group"
                >
                  <Youtube className="w-4 h-4 text-red-400 group-hover:text-white transition-colors" />
                  <span>YouTube च्यानल</span>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>

                {/* Facebook Button */}
                <a
                  href="https://facebook.com/amanyadav.official"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-blue-600/20 hover:bg-blue-600 text-blue-200 hover:text-white border border-blue-500/40 text-xs font-semibold transition-all group"
                >
                  <Facebook className="w-4 h-4 text-blue-400 group-hover:text-white transition-colors" />
                  <span>Facebook पेज</span>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>

                {/* WhatsApp Community Button */}
                <a
                  href="https://wa.me/9779844050506?text=नमस्ते%20अमन%20सर%2C%20म%20विज्ञान%20अध्ययन%20समूहमा%20जोडिन%20चाहन्छु।"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600 text-emerald-200 hover:text-white border border-emerald-500/40 text-xs font-semibold transition-all group"
                >
                  <Phone className="w-4 h-4 text-emerald-400 group-hover:text-white transition-colors" />
                  <span>WhatsApp समूह (+977 9844050506)</span>
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Teacher Portrait & Embedded Interactive Video Player */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            {/* Embedded Video Player */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-700 bg-slate-950 shadow-2xl">
              {/* Video Surface Preview */}
              <div className="relative aspect-video w-full bg-slate-900 overflow-hidden flex items-center justify-center">
                <img
                  src="/src/assets/images/aman_yadav_portrait_1798130393429.jpg"
                  alt="Aman Yadav Teaching Science"
                  className={`w-full h-full object-cover transition-transform duration-500 ${
                    isPlayingVideo ? 'scale-105 filter brightness-90' : 'filter brightness-75'
                  }`}
                  referrerPolicy="no-referrer"
                />

                {/* Video Watermark Overlay */}
                <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-sm px-2.5 py-1 rounded-md text-[10px] font-mono text-indigo-300 border border-slate-800 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                  <span>भिडियो पाठ पूर्वावलोकन (Classroom Live Lesson)</span>
                </div>

                {/* Center Play/Pause button */}
                <button
                  onClick={toggleVideoPlay}
                  className="absolute inset-0 m-auto w-14 h-14 rounded-full bg-indigo-600/90 hover:bg-indigo-600 text-white flex items-center justify-center shadow-2xl transition-transform active:scale-90 cursor-pointer"
                  title={isPlayingVideo ? 'पज गर्नुहोस्' : 'भिडियो बजाउनुहोस्'}
                >
                  {isPlayingVideo ? (
                    <Pause className="w-6 h-6 fill-current" />
                  ) : (
                    <Play className="w-6 h-6 fill-current translate-x-0.5" />
                  )}
                </button>

                {/* Live Caption Bar */}
                {isPlayingVideo && (
                  <div className="absolute bottom-12 inset-x-3 bg-slate-950/90 backdrop-blur-md p-2 rounded-lg text-center text-xs text-white border border-slate-800 animate-in fade-in">
                    <span className="text-amber-400 font-bold mr-1.5">[अमन सर]:</span>
                    "गुरुत्वाकर्षण बलले सम्पूर्ण ब्रम्हाण्डलाई एक सूत्रमा बाँधेको हुन्छ..."
                  </div>
                )}
              </div>

              {/* Video Player Control Bar */}
              <div className="p-3 bg-slate-900 border-t border-slate-800 flex flex-col gap-2">
                {/* Time Scrubber */}
                <div
                  className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden cursor-pointer"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const clickX = e.clientX - rect.left;
                    setVideoProgress(Math.round((clickX / rect.width) * 100));
                  }}
                >
                  <div
                    className="bg-indigo-500 h-full rounded-full transition-all"
                    style={{ width: `${videoProgress}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={toggleVideoPlay}
                      className="p-1 hover:text-white"
                      title="Play/Pause"
                    >
                      {isPlayingVideo ? (
                        <Pause className="w-3.5 h-3.5" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                    </button>
                    <span className="font-mono text-[11px] text-slate-400">
                      03:45 / 09:50
                    </span>
                  </div>

                  <div className="text-[11px] text-slate-400 truncate max-w-[200px]">
                    पाठ: बल र गुरुत्वप्रवेग (Grade 10 Force)
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setIsMuted(!isMuted)}
                      className="p-1 hover:text-white"
                    >
                      {isMuted ? (
                        <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* School Profile Card */}
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-300 flex items-center justify-between gap-3">
              <div>
                <span className="font-bold text-white block">श्री राष्ट्रिय माध्यमिक विद्यालय</span>
                <span className="text-[11px] text-slate-400">
                  मुसहरनिया, धनुषा · विज्ञान तथा प्रविधि शाखा
                </span>
              </div>
              <button
                onClick={onOpenAuth}
                className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold border border-slate-700 transition-colors shrink-0"
              >
                विद्यार्थी / शिक्षक लगइन
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
