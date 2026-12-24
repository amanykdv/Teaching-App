import React, { useState } from 'react';
import { StudentRanking } from '../types';
import {
  Trophy,
  Medal,
  Flame,
  Award,
  Search,
  CheckCircle,
  TrendingUp,
  User,
} from 'lucide-react';

interface LeaderboardViewProps {
  students: StudentRanking[];
  currentClassName: string;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({
  students,
  currentClassName,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredStudents = students.filter(
    (s) =>
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.rollNumber.includes(searchQuery)
  );

  const top1 = students[0];
  const top2 = students[1];
  const top3 = students[2];

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden p-6 sm:p-8">
      {/* Title & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-amber-600 uppercase tracking-wider mb-1">
            <Trophy className="w-4 h-4 text-amber-500" />
            <span>कक्षा प्रतिस्पर्धा तथा उत्कृष्ट नतिजा बोर्ड</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            {currentClassName} — विद्यार्थी लिडरबोर्ड (Class Leaderboard)
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            क्विज, गृहकार्य तथा कक्षा सहभागितामा आधारित प्रत्यक्ष अंक तालिका।
          </p>
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="विद्यार्थी वा रोल नं खोज्नुहोस्..."
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800"
          />
        </div>
      </div>

      {/* Prominent Top 3 Highlights Podium */}
      {students.length >= 3 && !searchQuery && (
        <div className="my-8">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 text-center mb-6">
            शीर्ष ३ उत्कृष्ट स्थान प्राप्तकर्ताहरू (Top 3 Academic Performers)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end max-w-4xl mx-auto">
            {/* 2nd Place (Left) */}
            {top2 && (
              <div className="order-2 md:order-1 bg-gradient-to-b from-slate-50 to-slate-100/80 rounded-2xl border-2 border-slate-300 p-5 text-center flex flex-col items-center relative shadow-sm">
                <div className="w-10 h-10 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-sm mb-2 shadow-inner">
                  २
                </div>
                <div className="w-14 h-14 rounded-full bg-slate-700 text-white flex items-center justify-center font-bold text-base mb-2">
                  {top2.avatarInitials}
                </div>
                <span className="text-[11px] font-bold text-slate-600 bg-slate-200 px-2 py-0.5 rounded-full mb-1">
                  दोस्रो स्थान (Silver)
                </span>
                <h4 className="font-extrabold text-slate-900 text-sm">{top2.name}</h4>
                <span className="text-xs text-slate-500">रोल नं: {top2.rollNumber}</span>

                <div className="mt-3 pt-3 border-t border-slate-200 w-full flex items-center justify-around text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">कुल अंक</span>
                    <span className="font-mono font-extrabold text-slate-800 text-sm">
                      {top2.score}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">स्ट्रिक</span>
                    <span className="font-bold text-amber-600 flex items-center gap-0.5">
                      <Flame className="w-3.5 h-3.5 fill-current" /> {top2.streakDays}d
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 1st Place (Center - Prominent & Tallest) */}
            {top1 && (
              <div className="order-1 md:order-2 bg-gradient-to-b from-amber-50 via-amber-50/60 to-white rounded-2xl border-2 border-amber-400 p-6 text-center flex flex-col items-center relative shadow-xl transform md:-translate-y-2">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center font-extrabold text-lg mb-2 shadow-md">
                  👑
                </div>
                <div className="w-16 h-16 rounded-full bg-amber-500 text-white flex items-center justify-center font-extrabold text-lg mb-2 ring-4 ring-amber-200">
                  {top1.avatarInitials}
                </div>
                <span className="text-xs font-extrabold text-amber-900 bg-amber-200/80 px-3 py-1 rounded-full mb-1">
                  प्रथम स्थान (Class Topper)
                </span>
                <h4 className="font-extrabold text-slate-900 text-base">{top1.name}</h4>
                <span className="text-xs text-slate-500 font-medium">रोल नं: {top1.rollNumber}</span>

                <div className="mt-4 pt-3 border-t border-amber-200/80 w-full flex items-center justify-around text-xs">
                  <div>
                    <span className="text-[10px] text-amber-800/80 block font-semibold">अन्तरक्रिया अंक</span>
                    <span className="font-mono font-extrabold text-amber-600 text-base">
                      {top1.score}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-amber-800/80 block font-semibold">दैनिक स्ट्रिक</span>
                    <span className="font-bold text-amber-600 flex items-center gap-0.5 text-sm">
                      <Flame className="w-4 h-4 fill-current" /> {top1.streakDays} दिन
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 3rd Place (Right) */}
            {top3 && (
              <div className="order-3 bg-gradient-to-b from-amber-50/40 to-slate-100/60 rounded-2xl border-2 border-amber-700/40 p-5 text-center flex flex-col items-center relative shadow-sm">
                <div className="w-10 h-10 rounded-full bg-amber-700/20 text-amber-800 flex items-center justify-center font-bold text-sm mb-2 shadow-inner">
                  ३
                </div>
                <div className="w-14 h-14 rounded-full bg-amber-800 text-white flex items-center justify-center font-bold text-base mb-2">
                  {top3.avatarInitials}
                </div>
                <span className="text-[11px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full mb-1">
                  तेस्रो स्थान (Bronze)
                </span>
                <h4 className="font-extrabold text-slate-900 text-sm">{top3.name}</h4>
                <span className="text-xs text-slate-500">रोल नं: {top3.rollNumber}</span>

                <div className="mt-3 pt-3 border-t border-slate-200 w-full flex items-center justify-around text-xs">
                  <div>
                    <span className="text-[10px] text-slate-400 block">कुल अंक</span>
                    <span className="font-mono font-extrabold text-slate-800 text-sm">
                      {top3.score}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block">स्ट्रिक</span>
                    <span className="font-bold text-amber-600 flex items-center gap-0.5">
                      <Flame className="w-3.5 h-3.5 fill-current" /> {top3.streakDays}d
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Roster of EVERY Single Student */}
      <div className="overflow-x-auto">
        <div className="flex items-center justify-between py-2 text-xs font-bold text-slate-500">
          <span>सम्पूर्ण विद्यार्थी नामावली ({filteredStudents.length} जना)</span>
          <span>श्री राष्ट्रिय माध्यमिक विद्यालय मुसहरनिया</span>
        </div>

        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-semibold uppercase text-[11px]">
              <th className="py-3 px-4">रैङ्क (Rank)</th>
              <th className="py-3 px-4">विद्यार्थीको नाम (Student Name)</th>
              <th className="py-3 px-4">रोल नम्बर</th>
              <th className="py-3 px-4 text-right">प्राप्त अंक (Score)</th>
              <th className="py-3 px-4 text-center">क्विज हल</th>
              <th className="py-3 px-4 text-center">असाइनमेन्ट</th>
              <th className="py-3 px-4 text-center">स्ट्रिक</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredStudents.map((st) => {
              const isTop3 = st.rank <= 3;
              return (
                <tr
                  key={st.id}
                  className={`hover:bg-slate-50/80 transition-colors ${
                    isTop3 ? 'bg-amber-50/20 font-semibold' : ''
                  }`}
                >
                  <td className="py-3.5 px-4 font-mono font-bold">
                    {st.rank === 1 ? (
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-400 text-slate-900 font-bold text-xs">
                        १
                      </span>
                    ) : st.rank === 2 ? (
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-300 text-slate-800 font-bold text-xs">
                        २
                      </span>
                    ) : st.rank === 3 ? (
                      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-700/20 text-amber-900 font-bold text-xs">
                        ३
                      </span>
                    ) : (
                      <span className="text-slate-500 pl-1">#{st.rank}</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center font-bold text-[11px]">
                        {st.avatarInitials}
                      </div>
                      <span className="text-slate-900">{st.name}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-600">#{st.rollNumber}</td>
                  <td className="py-3.5 px-4 text-right font-mono font-bold text-indigo-600 tabular-nums text-sm">
                    {st.score}
                  </td>
                  <td className="py-3.5 px-4 text-center font-mono text-slate-600 tabular-nums">
                    {st.quizzesCompleted}
                  </td>
                  <td className="py-3.5 px-4 text-center font-mono text-slate-600 tabular-nums">
                    {st.assignmentsSubmitted}
                  </td>
                  <td className="py-3.5 px-4 text-center">
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-amber-600">
                      <Flame className="w-3.5 h-3.5 fill-current" />
                      <span>{st.streakDays}d</span>
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
