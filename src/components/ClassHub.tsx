import React, { useState } from 'react';
import {
  ClassGradeInfo,
  PresentationDeck,
  BookItem,
  AssignmentItem,
  HomeworkTask,
  UserRole,
} from '../types';
import {
  Presentation,
  BookOpen,
  FileCheck,
  CalendarCheck,
  Play,
  Download,
  Upload,
  CheckCircle,
  Clock,
  AlertTriangle,
  Plus,
  Eye,
  Check,
  ChevronRight,
  ExternalLink,
  Shield,
  UserCheck,
} from 'lucide-react';
import { UserProfile } from '../types';
import { canUserEditDeck, checkIsAdmin } from '../services/userService';

interface ClassHubProps {
  classes: ClassGradeInfo[];
  selectedClassId: string;
  onSelectClass: (classId: string) => void;
  decks: PresentationDeck[];
  books: BookItem[];
  assignments: AssignmentItem[];
  homeworks: HomeworkTask[];
  userRole: UserRole;
  currentUser?: UserProfile | null;
  onOpenDeck: (deck: PresentationDeck) => void;
  onOpenBook: (book: BookItem) => void;
  onToggleHomework: (taskId: string) => void;
  onSubmitAssignment: (assignmentId: string) => void;
  onAddNewDeckPrompt: () => void;
  onExportPptx: (deck: PresentationDeck) => void;
  activeTabProp?: 'pptx' | 'books' | 'assignments' | 'homework';
  onTabChange?: (tab: 'pptx' | 'books' | 'assignments' | 'homework') => void;
}

export const ClassHub: React.FC<ClassHubProps> = ({
  classes,
  selectedClassId,
  onSelectClass,
  decks,
  books,
  assignments,
  homeworks,
  userRole,
  currentUser,
  onOpenDeck,
  onOpenBook,
  onToggleHomework,
  onSubmitAssignment,
  onAddNewDeckPrompt,
  onExportPptx,
  activeTabProp,
  onTabChange,
}) => {
  const [internalTab, setInternalTab] = useState<'pptx' | 'books' | 'assignments' | 'homework'>('pptx');
  const activeTab = activeTabProp || internalTab;
  const setActiveTab = (tab: 'pptx' | 'books' | 'assignments' | 'homework') => {
    setInternalTab(tab);
    if (onTabChange) onTabChange(tab);
  };
  const [submissionModalAsg, setSubmissionModalAsg] = useState<AssignmentItem | null>(null);
  const [submissionFile, setSubmissionFile] = useState<File | null>(null);
  const [submissionNotes, setSubmissionNotes] = useState('');

  const currentClass = classes.find((c) => c.id === selectedClassId) || classes[0];

  const handleConfirmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (submissionModalAsg) {
      onSubmitAssignment(submissionModalAsg.id);
      setSubmissionModalAsg(null);
      setSubmissionFile(null);
      setSubmissionNotes('');
    }
  };

  return (
    <div className="bg-white rounded-2xl border-2 border-[#003893] shadow-sm overflow-hidden">
      {/* Top Class Switcher Bar with Nepal flag theme */}
      <div className="gradient-nepal-flag text-white p-4 sm:p-6 border-b-2 border-[#DC143C]">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-red-200 uppercase tracking-wider">
                श्री राष्ट्रिय माध्यमिक विद्यालय मुसहरनिया
              </span>
              <span className="bg-[#DC143C] text-white text-[10px] font-bold px-2 py-0.2 rounded">
                नेपाल
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
              बहु-कक्षा विज्ञान केन्द्र (Multi-Class Science LMS Hub)
            </h2>
            <p className="text-xs text-blue-100 mt-0.5">
              कक्षा ६ देखि १० सम्मका विज्ञान पाठ्यसामग्री, प्रस्तुति र मूल्याङ्कन
            </p>
          </div>

          {/* User Status and Teacher Subjects Badge */}
          <div className="flex flex-col items-start md:items-end gap-1.5">
            <div className="flex items-center gap-2">
              <span className="text-xs px-3 py-1 rounded-lg bg-white/10 text-white font-medium border border-white/20 backdrop-blur-sm">
                भूमिका:{' '}
                <strong className="text-amber-300">
                  {checkIsAdmin(currentUser)
                    ? 'मुख्य व्यवस्थापक (श्री अमन यादव)'
                    : currentUser?.role === 'teacher'
                    ? `शिक्षक (${currentUser.fullName})`
                    : currentUser?.role === 'student'
                    ? `विद्यार्थी (${currentUser.fullName})`
                    : 'पाहुना पाठक (Guest View)'}
                </strong>
              </span>
            </div>
            {currentUser?.role === 'teacher' && currentUser.assignedSubjects && (
              <span className="text-[11px] text-blue-100 bg-[#003893]/70 px-2.5 py-0.5 rounded border border-blue-300/30">
                अध्यापन: {currentUser.assignedSubjects.slice(0, 2).join(', ')}
              </span>
            )}
          </div>
        </div>

        {/* Grade Level Selector Buttons */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {classes.map((cls) => {
            const isSelected = cls.id === selectedClassId;
            const isAssignedToTeacher =
              currentUser?.role === 'teacher' &&
              currentUser.assignedClasses?.includes(cls.id);

            return (
              <button
                key={cls.id}
                onClick={() => onSelectClass(cls.id)}
                className={`flex flex-col text-left px-4 py-2.5 rounded-xl border transition-all shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-[#DC143C] border-white text-white shadow-lg ring-2 ring-white/30'
                    : 'bg-white/10 border-white/20 text-white hover:bg-white/20'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm">{cls.titleNepali}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded font-mono font-bold ${
                      isSelected ? 'bg-white text-[#DC143C]' : 'bg-white/20 text-white'
                    }`}
                  >
                    Grade {cls.grade}
                  </span>
                  {isAssignedToTeacher && (
                    <span className="w-2 h-2 rounded-full bg-emerald-400" title="तपाईंको कक्षा" />
                  )}
                </div>
                <span className="text-[11px] opacity-85 mt-0.5 truncate max-w-[200px]">
                  {cls.scienceFocus}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Separate Sub-Sections Navigation Tabs */}
      <div className="border-b border-slate-200 bg-slate-50 px-4 sm:px-6">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('pptx')}
            className={`flex items-center gap-2 py-3.5 px-4 text-xs font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'pptx'
                ? 'border-[#003893] text-[#003893] bg-white shadow-xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Presentation className="w-4 h-4 text-[#DC143C]" />
            <span>१. PPTX प्रस्तुति (Slide Decks & Quizzes)</span>
            <span className="ml-1 text-[11px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded-full font-mono">
              {decks.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('books')}
            className={`flex items-center gap-2 py-3.5 px-4 text-xs font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'books'
                ? 'border-[#003893] text-[#003893] bg-white shadow-xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4 text-[#003893]" />
            <span>२. पुस्तक पुस्तकालय (Books & Lab Manuals)</span>
            <span className="ml-1 text-[11px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded-full font-mono">
              {books.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('assignments')}
            className={`flex items-center gap-2 py-3.5 px-4 text-xs font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'assignments'
                ? 'border-[#003893] text-[#003893] bg-white shadow-xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileCheck className="w-4 h-4 text-emerald-600" />
            <span>३. असाइनमेन्ट (Assignments & Submissions)</span>
            <span className="ml-1 text-[11px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded-full font-mono">
              {assignments.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('homework')}
            className={`flex items-center gap-2 py-3.5 px-4 text-xs font-bold border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'homework'
                ? 'border-[#003893] text-[#003893] bg-white shadow-xs'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarCheck className="w-4 h-4 text-amber-600" />
            <span>४. गृहकार्य कार्यसूची (Homework Tasks & Deadlines)</span>
            <span className="ml-1 text-[11px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded-full font-mono">
              {homeworks.length}
            </span>
          </button>
        </div>
      </div>

      {/* Main Tab Content Display */}
      <div className="p-6 sm:p-8">
        {/* SECTION 1: PPTX DECKS */}
        {activeTab === 'pptx' && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  {currentClass.titleNepali} — अन्तरक्रियात्मक स्लाइड डेकहरू
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {checkIsAdmin(currentUser)
                    ? 'मुख्य व्यवस्थापक मोड: सबै स्लाइड सम्पादन, नयाँ प्रश्न थप, तथा पूर्ण पर्दा प्रेजेन्टर मोड उपलब्ध।'
                    : currentUser?.role === 'teacher'
                    ? 'शिक्षक मोड: आफ्नो स्लाइड मात्र सम्पादन गर्न पाइने, अन्य शिक्षक र एडमिनका स्लाइडहरू प्रस्तुति/भ्यु मात्र गर्न सकिने।'
                    : 'विद्यार्थी/पाहुना मोड: अध्ययन र अन्तरक्रियात्मक क्विज हल गर्न मात्र अनुमति (View & Quiz Only)।'}
                </p>
              </div>

              {(checkIsAdmin(currentUser) || currentUser?.role === 'teacher') && (
                <button
                  onClick={onAddNewDeckPrompt}
                  className="flex items-center gap-1.5 px-4 py-2 bg-[#DC143C] hover:bg-[#B31031] text-white font-bold text-xs rounded-xl shadow-sm transition-colors cursor-pointer self-start"
                >
                  <Plus className="w-4 h-4" />
                  <span>नयाँ PPTX डेक बनाउनुहोस्</span>
                </button>
              )}
            </div>

            {decks.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-slate-300 rounded-xl text-slate-500 text-xs">
                यस कक्षाको लागि कुनै स्लाइड डेक उपलब्ध छैन। माथिको पोर्टलबाट नयाँ डेक थप्नुहोस्।
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {decks.map((deck) => {
                  const canEdit = canUserEditDeck(currentUser, deck);
                  const isAmanAuthor =
                    !deck.authorEmail ||
                    deck.authorEmail === 'amanydv.k@gmail.com' ||
                    deck.authorRole === 'admin';

                  return (
                    <div
                      key={deck.id}
                      className="flex flex-col justify-between p-5 rounded-2xl border border-slate-200 hover:border-[#003893] bg-white hover:shadow-md transition-all group"
                    >
                      <div>
                        {/* Top tags */}
                        <div className="flex items-center justify-between text-[11px] mb-2 text-slate-500">
                          <span className="font-semibold text-[#003893]">{deck.subject}</span>
                          <span className="font-mono bg-slate-100 px-2 py-0.5 rounded font-bold">
                            {deck.slideCount} Slides
                          </span>
                        </div>

                        <h4 className="text-sm font-bold text-slate-900 group-hover:text-[#003893] transition-colors">
                          {deck.titleNepali}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{deck.title}</p>

                        {/* Author info pill */}
                        <div className="mt-2.5 flex items-center justify-between text-[11px] bg-slate-50 p-2 rounded-lg border border-slate-100">
                          <div className="flex items-center gap-1.5 truncate">
                            <span className="text-slate-500">लेखक:</span>
                            <span className="font-bold text-slate-800 truncate">
                              {deck.authorName || 'श्री अमन यादव'}
                            </span>
                          </div>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[10px] font-bold shrink-0 ${
                              isAmanAuthor
                                ? 'bg-[#DC143C]/10 text-[#DC143C]'
                                : 'bg-[#003893]/10 text-[#003893]'
                            }`}
                          >
                            {isAmanAuthor ? 'व्यवस्थापक' : 'शिक्षक'}
                          </span>
                        </div>

                        <div className="mt-2 p-2 rounded-lg bg-slate-50/70 border border-slate-100 text-[11px] text-slate-600">
                          <div className="font-medium text-slate-800">{deck.topic}</div>
                          <div className="text-slate-400 mt-0.5">मिति: {deck.dateCreated}</div>
                        </div>
                      </div>

                      {/* Action buttons with strict permission handling */}
                      <div className="pt-3 mt-3 border-t border-slate-100 flex flex-col gap-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            onClick={() => onOpenDeck(deck)}
                            className={`flex-1 py-2 px-3 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                              canEdit
                                ? 'bg-[#003893] hover:bg-[#002d75]'
                                : 'bg-[#DC143C] hover:bg-[#B31031]'
                            }`}
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>
                              {canEdit
                                ? 'सम्पादन र प्रस्तुति'
                                : currentUser?.role === 'teacher'
                                ? 'प्रस्तुति हेर्नुहोस् (View Only)'
                                : 'अध्ययन र क्विज'}
                            </span>
                          </button>

                          <button
                            onClick={() => onExportPptx(deck)}
                            className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors"
                            title="Download PPTX Export Payload"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>

                        {currentUser?.role === 'teacher' && !canEdit && (
                          <span className="text-[10px] text-amber-700 italic text-center">
                            (पढ्न/सिकाउन खुला · सम्पादन लेखक शिक्षक मात्र)
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* SECTION 2: BOOKS & LAB MANUALS */}
        {activeTab === 'books' && (
          <div>
            <div className="mb-6">
              <h3 className="text-base font-extrabold text-slate-900">
                {currentClass.titleNepali} — डिजिटल पुस्तक पुस्तकालय (Textbooks & Lab Manuals)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                नेपाल सरकार पाठ्यक्रम विकास केन्द्र (CDC) द्वारा स्वीकृत पाठ्यपुस्तक, अमन सरको नमुना प्रश्न संग्रह तथा प्रयोगात्मक पुस्तिका।
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {books.map((book) => (
                <div
                  key={book.id}
                  className="flex flex-col justify-between p-5 rounded-2xl border border-slate-200 hover:border-emerald-300 bg-white hover:shadow-md transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        {book.category}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {book.fileSize}
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-900 leading-snug">
                      {book.titleNepali}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">{book.title}</p>

                    <div className="my-3 text-xs text-slate-600">
                      <span className="block text-slate-400 text-[11px]">प्रकाशन:</span>
                      <span className="font-medium text-slate-700">{book.publisher}</span>
                    </div>
                  </div>

                  <div className="pt-4 mt-2 border-t border-slate-100 flex items-center gap-2">
                    <button
                      onClick={() => onOpenBook(book)}
                      className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>पुस्तक पढ्नुहोस् (Read Online)</span>
                    </button>

                    <button
                      onClick={() => alert(`"${book.titleNepali}" PDF सफलतापूर्वक सुरक्षित गरियो!`)}
                      className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg border border-slate-200 transition-colors"
                      title="Download PDF"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SECTION 3: ASSIGNMENTS */}
        {activeTab === 'assignments' && (
          <div>
            <div className="mb-6">
              <h3 className="text-base font-extrabold text-slate-900">
                {currentClass.titleNepali} — विज्ञान असाइनमेन्ट तथा मूल्याङ्कन (Assignments)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                समयमै काम बुझाउनुहोस् र कक्षा लिडरबोर्डमा आफ्नो अंक वृद्धि गर्नुहोस्।
              </p>
            </div>

            <div className="space-y-4">
              {assignments.map((asg) => {
                const isSubmitted = asg.submissionStatus === 'submitted';
                return (
                  <div
                    key={asg.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-white hover:border-slate-300 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 text-xs mb-1">
                        <span className="font-bold text-indigo-600">पूर्णाङ्क: {asg.totalPoints} Marks</span>
                        <span>·</span>
                        <span className="text-slate-500 flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-amber-500" />
                          <span>अन्तिम मिति: {asg.dueDate}</span>
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-slate-900">{asg.titleNepali}</h4>
                      <p className="text-xs text-slate-600 mt-1">{asg.description}</p>

                      <div className="flex items-center gap-4 text-[11px] text-slate-400 mt-2">
                        <span>
                          कुल बुझाइएको: {asg.totalSubmissions} / {asg.maxStudents} विद्यार्थी
                        </span>
                        {isSubmitted && asg.earnedPoints !== undefined && (
                          <span className="text-emerald-600 font-bold">
                            प्राप्ताङ्क: {asg.earnedPoints} / {asg.totalPoints}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 flex items-center gap-3">
                      {isSubmitted ? (
                        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 font-bold text-xs border border-emerald-200">
                          <CheckCircle className="w-4 h-4" />
                          <span>सफलतापूर्वक बुझाइयो (Submitted)</span>
                        </div>
                      ) : (
                        <button
                          onClick={() => setSubmissionModalAsg(asg)}
                          className="py-2 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>कार्य बुझाउनुहोस् (Submit Work)</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SECTION 4: HOMEWORK TASKS & DEADLINES */}
        {activeTab === 'homework' && (
          <div>
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  {currentClass.titleNepali} — दैनिक गृहकार्य तथा पुनरावलोकन कार्यसूची (Daily Homework)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  गृहकार्य पूरा भएपछि चेक लगाउनुहोस्। यो तपाईंको दैनिक अध्ययन स्ट्रिकमा गणना हुनेछ।
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {homeworks.map((task) => (
                <div
                  key={task.id}
                  onClick={() => onToggleHomework(task.id)}
                  className={`p-4 rounded-xl border transition-all flex items-center justify-between gap-4 cursor-pointer select-none ${
                    task.isCompleted
                      ? 'bg-slate-50 border-slate-200 opacity-80'
                      : 'bg-white border-slate-200 hover:border-indigo-300 shadow-sm'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        task.isCompleted
                          ? 'bg-emerald-600 border-emerald-600 text-white'
                          : 'border-slate-300 bg-white'
                      }`}
                    >
                      {task.isCompleted && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>

                    <div>
                      <h4
                        className={`text-xs sm:text-sm font-bold ${
                          task.isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {task.taskTitleNepali}
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {task.chapter} · {task.taskTitle}
                      </p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        task.priority === 'High'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : 'bg-amber-50 text-amber-700 border border-amber-200'
                      }`}
                    >
                      {task.priority} Priority
                    </span>
                    <span className="block text-[11px] text-slate-400 mt-1 font-mono">
                      {task.dueDate}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Assignment Submission Modal */}
      {submissionModalAsg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-lg w-full p-6 shadow-2xl">
            <h4 className="text-sm font-bold text-slate-900 mb-1">
              असाइनमेन्ट बुझाउने फारम (Submit Assignment)
            </h4>
            <p className="text-xs text-slate-500 mb-4">{submissionModalAsg.titleNepali}</p>

            <form onSubmit={handleConfirmSubmit} className="space-y-4">
              <div className="border-2 border-dashed border-slate-300 rounded-xl p-6 text-center bg-slate-50">
                <input
                  type="file"
                  id="asg-file"
                  onChange={(e) => setSubmissionFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <label htmlFor="asg-file" className="cursor-pointer flex flex-col items-center">
                  <Upload className="w-8 h-8 text-indigo-600 mb-1" />
                  <span className="text-xs font-bold text-slate-800">
                    {submissionFile ? submissionFile.name : 'कापीको फोटो वा PDF फाइल छनोट गर्नुहोस्'}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-0.5">
                    JPG, PNG वा PDF (Max 15MB)
                  </span>
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  शिक्षकलाई थप टिपोट (Optional Notes for Aman Sir)
                </label>
                <textarea
                  rows={2}
                  value={submissionNotes}
                  onChange={(e) => setSubmissionNotes(e.target.value)}
                  placeholder="मैले सबै हिसाब र सुत्र कापीमा समाधान गरेको छु सर..."
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg p-2.5 text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSubmissionModalAsg(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  रद्द गर्नुहोस्
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-sm"
                >
                  असाइनमेन्ट बुझाउनुहोस्
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
