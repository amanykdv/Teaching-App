import React, { useState, useEffect } from 'react';
import {
  UserProfile,
  PresentationDeck,
  BookItem,
  AssignmentItem,
  HomeworkTask,
  StudentRanking,
} from './types';
import {
  CLASSES_LIST,
  INITIAL_DECKS,
  INITIAL_BOOKS,
  INITIAL_ASSIGNMENTS,
  INITIAL_HOMEWORK,
  INITIAL_STUDENTS,
} from './data/curriculumData';
import {
  calculateLeaderboardRanks,
  generatePptxExportBlob,
  TEACHER_WATERMARK,
} from './utils/deckRules';
import {
  checkIsAdmin,
  ADMIN_EMAIL,
  syncUsersFromCloud,
  canUserEditDeck,
} from './services/userService';
import {
  testConnection,
  signOutFirebase,
  syncDeckToFirestore,
  fetchDecksFromFirestore,
  deleteDeckFromFirestore,
  syncBookToFirestore,
  fetchBooksFromFirestore,
  deleteBookFromFirestore,
} from './services/firebase';
import { HeroSection } from './components/HeroSection';
import { ClassHub } from './components/ClassHub';
import { PdfToDeckPortal } from './components/PdfToDeckPortal';
import { PresentationViewerModal } from './components/PresentationViewerModal';
import { BookReaderModal } from './components/BookReaderModal';
import { LeaderboardView } from './components/LeaderboardView';
import { AuthModal } from './components/AuthModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { ProfileEditModal } from './components/ProfileEditModal';
import {
  User,
  GraduationCap,
  LogOut,
  Sparkles,
  Layers,
  Award,
  Phone,
  BookOpen,
  Smartphone,
  ExternalLink,
  Shield,
  UserCheck,
  IdCard,
  LogIn,
  Presentation,
  FileCheck,
  CalendarCheck,
} from 'lucide-react';

export default function App() {
  // User Authentication State: Stored in sessionStorage so closing the website auto-logs out
  const [currentUser, setCurrentUser] = useState<UserProfile>(() => {
    try {
      localStorage.removeItem('aman_yadav_user');
      const saved = sessionStorage.getItem('aman_yadav_session_user');
      if (saved) {
        return JSON.parse(saved);
      }
    } catch {
      // fallback to guest
    }
    return {
      id: 'guest-visitor',
      role: 'guest',
      fullName: 'पाहुना पाठक (Guest View)',
      emailOrPhone: '',
      isVerified: false,
    };
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAdminPanelOpen, setIsAdminPanelOpen] = useState(false);
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [selectedClassId, setSelectedClassId] = useState<string>('grade-10');
  const [classHubTab, setClassHubTab] = useState<'pptx' | 'books' | 'assignments' | 'homework'>('pptx');

  // Track explicitly deleted sample/custom IDs so they don't resurrect on reload or cloud sync
  const [deletedIds, setDeletedIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('aman_yadav_deleted_ids');
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  // Decks state
  const [allDecks, setAllDecks] = useState<Record<string, PresentationDeck[]>>(() => {
    const saved = localStorage.getItem('aman_yadav_decks');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return INITIAL_DECKS;
  });

  // Books state (Admin/Teachers can add or delete books/PDFs)
  const [allBooks, setAllBooks] = useState<Record<string, BookItem[]>>(() => {
    const saved = localStorage.getItem('aman_yadav_books');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        // fallback
      }
    }
    return INITIAL_BOOKS;
  });

  // Homework state
  const [allHomeworks, setAllHomeworks] = useState<Record<string, HomeworkTask[]>>(() => {
    const saved = localStorage.getItem('aman_yadav_homework');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_HOMEWORK;
  });

  // Assignments state
  const [allAssignments, setAllAssignments] = useState<Record<string, AssignmentItem[]>>(() => {
    const saved = localStorage.getItem('aman_yadav_assignments');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // fallback
      }
    }
    return INITIAL_ASSIGNMENTS;
  });

  // Active Modals
  const [activePresenterDeck, setActivePresenterDeck] = useState<PresentationDeck | null>(null);
  const [activeReadingBook, setActiveReadingBook] = useState<BookItem | null>(null);

  // Active navigation anchor
  const [activeNav, setActiveNav] = useState<
    'all' | 'pptx' | 'books' | 'homework' | 'leaderboard' | 'pdf' | 'roadmap'
  >('all');

  // Save session auth in sessionStorage (auto-logout when website/browser is closed)
  useEffect(() => {
    localStorage.removeItem('aman_yadav_user');
    if (currentUser.role === 'guest' || !currentUser.isVerified) {
      sessionStorage.removeItem('aman_yadav_session_user');
    } else {
      sessionStorage.setItem('aman_yadav_session_user', JSON.stringify(currentUser));
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('aman_yadav_deleted_ids', JSON.stringify(deletedIds));
  }, [deletedIds]);

  useEffect(() => {
    try {
      localStorage.setItem('aman_yadav_decks', JSON.stringify(allDecks));
    } catch {
      // Ignore quota exceeded for large embedded files
    }
  }, [allDecks]);

  useEffect(() => {
    try {
      localStorage.setItem('aman_yadav_books', JSON.stringify(allBooks));
    } catch {
      // Ignore quota exceeded
    }
  }, [allBooks]);

  useEffect(() => {
    localStorage.setItem('aman_yadav_homework', JSON.stringify(allHomeworks));
  }, [allHomeworks]);

  useEffect(() => {
    localStorage.setItem('aman_yadav_assignments', JSON.stringify(allAssignments));
  }, [allAssignments]);

  // Sync Users, Decks & Books with Google Firebase Firestore on startup
  useEffect(() => {
    let active = true;
    (async () => {
      const ok = await testConnection();
      if (!ok || !active) return;

      await syncUsersFromCloud();

      const cloudDecks = await fetchDecksFromFirestore();
      if (active && cloudDecks.length > 0) {
        setAllDecks((prev) => {
          const next = { ...prev };
          for (const cd of cloudDecks) {
            if (deletedIds.includes(cd.id)) continue;
            const list = next[cd.classId] || [];
            const idx = list.findIndex((d) => d.id === cd.id);
            if (idx >= 0) {
              list[idx] = { ...list[idx], ...cd };
              next[cd.classId] = [...list];
            } else {
              next[cd.classId] = [cd, ...list];
            }
          }
          return next;
        });
      }

      const cloudBooks = await fetchBooksFromFirestore();
      if (active && cloudBooks.length > 0) {
        setAllBooks((prev) => {
          const next = { ...prev };
          for (const cb of cloudBooks) {
            if (deletedIds.includes(cb.id)) continue;
            const list = next[cb.classId] || [];
            const idx = list.findIndex((b) => b.id === cb.id);
            if (idx >= 0) {
              list[idx] = { ...list[idx], ...cb };
              next[cb.classId] = [...list];
            } else {
              next[cb.classId] = [cb, ...list];
            }
          }
          return next;
        });
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const isAdmin = checkIsAdmin(currentUser);
  const isGuest = currentUser.role === 'guest' || !currentUser.isVerified;

  // Derived current class items
  const currentClassDecks = allDecks[selectedClassId] || [];
  const currentClassBooks = allBooks[selectedClassId] || [];
  const currentClassAssignments = allAssignments[selectedClassId] || [];
  const currentClassHomeworks = allHomeworks[selectedClassId] || [];

  // Ranked students for selected class
  const rawClassStudents = INITIAL_STUDENTS[selectedClassId] || INITIAL_STUDENTS['grade-10'];
  const rankedStudents = calculateLeaderboardRanks(rawClassStudents);
  const currentClassObj = CLASSES_LIST.find((c) => c.id === selectedClassId) || CLASSES_LIST[0];

  // Handler: New Deck created from PDF Portal, Google Slides / PPTX uploader, or Teacher Deck Creator
  const handleDeckCreated = (deck: PresentationDeck) => {
    setAllDecks((prev) => {
      const classId = deck.classId;
      const existing = prev[classId] || [];
      return {
        ...prev,
        [classId]: [deck, ...existing],
      };
    });
    syncDeckToFirestore(deck).catch(() => {});
    setSelectedClassId(deck.classId);
    setClassHubTab('pptx');
    setActiveNav('pptx');
    scrollToSection('classes-hub-section');
  };

  // Handler: Update deck from Presenter Mode
  const handleUpdateDeck = (updatedDeck: PresentationDeck) => {
    setAllDecks((prev) => {
      const classId = updatedDeck.classId;
      const existing = prev[classId] || [];
      const index = existing.findIndex((d) => d.id === updatedDeck.id);
      if (index >= 0) {
        const copy = [...existing];
        copy[index] = updatedDeck;
        return { ...prev, [classId]: copy };
      }
      return prev;
    });
    syncDeckToFirestore(updatedDeck).catch(() => {});
    setActivePresenterDeck(updatedDeck);
  };

  // Handler: Delete deck (sample or custom)
  const handleDeleteDeck = (deckId: string) => {
    setAllDecks((prev) => ({
      ...prev,
      [selectedClassId]: (prev[selectedClassId] || []).filter((d) => d.id !== deckId),
    }));
    setDeletedIds((prev) => (prev.includes(deckId) ? prev : [...prev, deckId]));
    deleteDeckFromFirestore(deckId).catch(() => {});
  };

  // Handler: Add new Book / PDF
  const handleAddBook = (book: BookItem) => {
    setAllBooks((prev) => ({
      ...prev,
      [book.classId]: [book, ...(prev[book.classId] || [])],
    }));
    syncBookToFirestore(book).catch(() => {});
  };

  // Handler: Delete Book / PDF
  const handleDeleteBook = (bookId: string) => {
    setAllBooks((prev) => ({
      ...prev,
      [selectedClassId]: (prev[selectedClassId] || []).filter((b) => b.id !== bookId),
    }));
    setDeletedIds((prev) => (prev.includes(bookId) ? prev : [...prev, bookId]));
    deleteBookFromFirestore(bookId).catch(() => {});
  };

  // Handler: Toggle homework task completion
  const handleToggleHomework = (taskId: string) => {
    setAllHomeworks((prev) => {
      const currentTasks = prev[selectedClassId] || [];
      const updated = currentTasks.map((t) =>
        t.id === taskId ? { ...t, isCompleted: !t.isCompleted } : t
      );
      return {
        ...prev,
        [selectedClassId]: updated,
      };
    });
  };

  // Handler: Submit assignment
  const handleSubmitAssignment = (asgId: string) => {
    setAllAssignments((prev) => {
      const currentAsgs = prev[selectedClassId] || [];
      const updated = currentAsgs.map((a) =>
        a.id === asgId
          ? {
              ...a,
              submissionStatus: 'submitted' as const,
              totalSubmissions: a.totalSubmissions + 1,
              earnedPoints: a.totalPoints,
            }
          : a
      );
      return {
        ...prev,
        [selectedClassId]: updated,
      };
    });
  };

  // Handler: PPTX Export Blob hook
  const handleExportPptx = (deck: PresentationDeck) => {
    const exportData = generatePptxExportBlob(deck);
    const blob = new Blob([exportData.content], { type: exportData.mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = exportData.fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Handle Logout (Resets to Guest mode & signs out Firebase)
  const handleLogout = () => {
    sessionStorage.removeItem('aman_yadav_session_user');
    localStorage.removeItem('aman_yadav_user');
    signOutFirebase().catch(() => {});
    setCurrentUser({
      id: 'guest-visitor',
      role: 'guest',
      fullName: 'पाहुना पाठक (Guest View)',
      emailOrPhone: '',
      isVerified: false,
    });
  };

  // Scroll to section helper
  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Top Bar with Nepal Flag Crimson & Navy Theme */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b-2 border-[#DC143C] shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 py-3">
          {/* Zone 1: Single text element wordmark */}
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setActiveNav('all');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="flex items-center gap-2 group whitespace-nowrap shrink-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[#003893] text-white flex items-center justify-center font-black text-xs border border-[#DC143C] shadow-xs">
              AY
            </div>
            <div className="flex flex-col">
              <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 group-hover:text-[#003893] transition-colors leading-none">
                अमन यादव <span className="text-[#DC143C]">Official</span>
              </span>
              <span className="text-[10px] text-slate-500 font-semibold leading-tight">
                श्री रा.मा.वि. मुसहरनिया
              </span>
            </div>
          </a>

          {/* Zone 2: Navigation Section Links (Preserved 100% per user instructions) */}
          <nav className="hidden lg:flex items-center gap-4 text-xs font-bold text-slate-600">
            <button
              onClick={() => {
                setActiveNav('all');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer px-2 py-1 rounded-md ${
                activeNav === 'all' ? 'text-[#003893] bg-blue-50 font-extrabold' : ''
              }`}
            >
              गृहपृष्ठ (Home)
            </button>

            <button
              onClick={() => {
                setActiveNav('pptx');
                setClassHubTab('pptx');
                scrollToSection('classes-hub-section');
              }}
              className={`flex items-center gap-1 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer px-2 py-1 rounded-md ${
                activeNav === 'pptx' ? 'text-[#DC143C] bg-red-50 font-extrabold' : ''
              }`}
            >
              <Presentation className="w-3.5 h-3.5 text-[#DC143C]" />
              <span>प्रेजेन्टेसन (PPTX)</span>
            </button>

            <button
              onClick={() => {
                setActiveNav('books');
                setClassHubTab('books');
                scrollToSection('classes-hub-section');
              }}
              className={`flex items-center gap-1 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer px-2 py-1 rounded-md ${
                activeNav === 'books' ? 'text-[#003893] bg-blue-50 font-extrabold' : ''
              }`}
            >
              <BookOpen className="w-3.5 h-3.5 text-[#003893]" />
              <span>स्टडी मेटेरियल (Books)</span>
            </button>

            <button
              onClick={() => {
                setActiveNav('homework');
                setClassHubTab('homework');
                scrollToSection('classes-hub-section');
              }}
              className={`flex items-center gap-1 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer px-2 py-1 rounded-md ${
                activeNav === 'homework' ? 'text-[#003893] bg-blue-50 font-extrabold' : ''
              }`}
            >
              <CalendarCheck className="w-3.5 h-3.5 text-amber-600" />
              <span>गृहकार्य र कार्यसूची</span>
            </button>

            <button
              onClick={() => {
                setActiveNav('leaderboard');
                scrollToSection('leaderboard-section');
              }}
              className={`hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer px-2 py-1 rounded-md ${
                activeNav === 'leaderboard' ? 'text-[#003893] bg-blue-50 font-extrabold' : ''
              }`}
            >
              लिडरबोर्ड
            </button>

            {isAdmin && (
              <button
                onClick={() => {
                  setActiveNav('pdf');
                  scrollToSection('pdf-portal-section');
                }}
                className={`flex items-center gap-1 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer px-2 py-1 rounded-md ${
                  activeNav === 'pdf' ? 'text-[#DC143C] bg-red-50 font-extrabold' : ''
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                <span>PDF-to-Deck (Admin)</span>
              </button>
            )}
          </nav>

          {/* Zone 3: Actions & Auth / Profile */}
          <div className="flex items-center gap-2.5 shrink-0">
            {/* Admin Dashboard Button (Only for Admin Aman Yadav) */}
            {isAdmin && (
              <button
                onClick={() => setIsAdminPanelOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#DC143C] hover:bg-[#B31031] text-white font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
                title="प्रशासकीय ब्याकइन्ड नियन्त्रण कक्ष"
              >
                <Shield className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">प्रशासकीय प्यानल</span>
                <span className="sm:hidden">एडमिन</span>
              </button>
            )}

            {!isGuest ? (
              <div className="flex items-center gap-1.5">
                {/* Profile Chip Button */}
                <button
                  onClick={() => setIsProfileModalOpen(true)}
                  className="flex items-center gap-2 text-xs font-semibold py-1 px-2.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-slate-800 transition-colors border border-slate-200 cursor-pointer"
                  title="प्रोफाइल सम्पादन तथा IEMIS कोड अद्यावधिक गर्नुहोस्"
                >
                  <div className="w-6 h-6 rounded-full overflow-hidden border border-[#003893] bg-[#003893]/10 flex items-center justify-center font-bold text-[10px] text-[#003893] shrink-0">
                    {currentUser.avatarUrl ? (
                      <img src={currentUser.avatarUrl} alt="" className="w-full h-full object-cover" />
                    ) : (
                      currentUser.fullName.slice(0, 1)
                    )}
                  </div>
                  <span className="font-bold text-slate-900 max-w-[120px] truncate">
                    {currentUser.fullName}
                  </span>
                  <span className="text-[10px] text-white bg-[#003893] px-1.5 py-0.2 rounded font-bold">
                    {isAdmin ? 'एडमिन' : currentUser.role === 'teacher' ? 'शिक्षक' : 'विद्यार्थी'}
                  </span>
                  {currentUser.iemisCode && (
                    <span className="text-[9px] font-mono bg-emerald-100 text-emerald-800 px-1 py-0.2 rounded font-bold hidden sm:inline">
                      {currentUser.iemisCode}
                    </span>
                  )}
                </button>

                {/* Logout Button */}
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                  title="लगआउट गर्नुहोस् (पाहुना मोडमा फर्कनुहोस्)"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              /* Guest Mode: Direct Sign In / Sign Up Trigger */
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="px-4 py-2 text-xs font-bold text-white bg-[#DC143C] hover:bg-[#B31031] rounded-xl transition-all whitespace-nowrap shrink-0 shadow flex items-center gap-1.5 cursor-pointer"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>प्रवेश / दर्ता (Login / Sign Up)</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content Sections */}
      <main className="flex-1 flex flex-col gap-10">
        {/* SECTION 1: Portfolio Hero & Social Hubs */}
        <HeroSection
          isAdmin={isAdmin}
          onExploreClasses={() => {
            setActiveNav('all');
            scrollToSection('classes-hub-section');
          }}
          onOpenPdfPortal={() => {
            if (!isAdmin) return;
            setActiveNav('pdf');
            scrollToSection('pdf-portal-section');
          }}
          onOpenAuth={() => setIsAuthModalOpen(true)}
        />

        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 space-y-12 pb-16">
          {/* SECTION 2: Multi-Class Hub (Grade 6, 7, 8, 9, 10) */}
          <section id="classes-hub-section" className="scroll-mt-20">
            <ClassHub
              classes={CLASSES_LIST}
              selectedClassId={selectedClassId}
              onSelectClass={(id) => setSelectedClassId(id)}
              decks={currentClassDecks}
              books={currentClassBooks}
              assignments={currentClassAssignments}
              homeworks={currentClassHomeworks}
              userRole={currentUser.role}
              currentUser={currentUser}
              onOpenDeck={(deck) => setActivePresenterDeck(deck)}
              onOpenBook={(book) => setActiveReadingBook(book)}
              onToggleHomework={handleToggleHomework}
              onSubmitAssignment={handleSubmitAssignment}
              onAddNewDeckPrompt={() => {
                if (isAdmin) {
                  setActiveNav('pdf');
                  scrollToSection('pdf-portal-section');
                } else {
                  setIsAuthModalOpen(true);
                }
              }}
              onAddCustomDeck={handleDeckCreated}
              onDeleteDeck={handleDeleteDeck}
              onAddBook={handleAddBook}
              onDeleteBook={handleDeleteBook}
              onExportPptx={handleExportPptx}
              activeTabProp={classHubTab}
              onTabChange={(t) => setClassHubTab(t)}
            />
          </section>

          {/* SECTION 3: PDF-to-Deck Portal (Strictly Visible Only When Logged In as Admin Aman Yadav) */}
          {isAdmin && (
            <section id="pdf-portal-section" className="scroll-mt-20">
              <PdfToDeckPortal
                currentClassId={selectedClassId}
                currentUser={currentUser}
                onDeckCreated={handleDeckCreated}
                onLaunchPresenter={(deck) => setActivePresenterDeck(deck)}
                onOpenAuthForAdmin={() => setIsAuthModalOpen(true)}
              />
            </section>
          )}

          {/* SECTION 4: Class Leaderboard (Every Student + Top 3) */}
          <section id="leaderboard-section" className="scroll-mt-20">
            <LeaderboardView
              students={rankedStudents}
              currentClassName={currentClassObj.titleNepali}
            />
          </section>
        </div>
      </main>

      {/* Modals */}
      {/* 1. In-App PowerPoint-Style Viewer & Quiz Builder */}
      {activePresenterDeck && (
        <PresentationViewerModal
          deck={activePresenterDeck}
          userRole={currentUser.role}
          canEdit={canUserEditDeck(currentUser, activePresenterDeck)}
          onClose={() => setActivePresenterDeck(null)}
          onUpdateDeck={handleUpdateDeck}
          onExportPptx={handleExportPptx}
          onScoreEarned={(delta) => {
            // Update points for logged-in student
            if (currentUser.role === 'student') {
              setCurrentUser((prev) => ({
                ...prev,
                points: (prev.points || 0) + delta,
              }));
            }
          }}
        />
      )}

      {/* 2. Interactive Book Reader Modal */}
      {activeReadingBook && (
        <BookReaderModal
          book={activeReadingBook}
          onClose={() => setActiveReadingBook(null)}
        />
      )}

      {/* 3. Auth & OTP Modal (Teacher & Student Sign-Up / Login) */}
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={(user) => {
          setCurrentUser(user);
        }}
        initialRole={currentUser.role === 'teacher' || currentUser.role === 'admin' ? 'teacher' : 'student'}
      />

      {/* 4. Admin Control Panel Modal (Admin Aman Yadav Master Backend) */}
      <AdminPanelModal
        isOpen={isAdminPanelOpen}
        onClose={() => setIsAdminPanelOpen(false)}
        currentUser={currentUser}
        allDecks={allDecks}
      />

      {/* 5. User Profile Edit Modal (Image upload, password, IEMIS code, subjects/classes) */}
      <ProfileEditModal
        isOpen={isProfileModalOpen}
        onClose={() => setIsProfileModalOpen(false)}
        currentUser={currentUser}
        onProfileUpdated={(updated) => {
          setCurrentUser(updated);
        }}
      />

      {/* Patriotic Nepal Flag Themed Footer */}
      <footer className="border-t-2 border-[#DC143C] bg-white py-8 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 rounded bg-[#003893] text-white flex items-center justify-center font-bold text-[10px]">
              🇳🇵
            </div>
            <div>
              <span className="font-bold text-slate-800">
                श्री अमन यादव (विज्ञान शिक्षक)
              </span>
              <span className="mx-2">·</span>
              <span>श्री राष्ट्रिय माध्यमिक विद्यालय मुसहरनिया</span>
              <span className="mx-2">·</span>
              <span className="font-mono text-[#DC143C] font-bold">WhatsApp: 9844050506</span>
            </div>
          </div>

          <div className="flex items-center gap-3 text-slate-600">
            <span>SEE Science Board Ready</span>
            <span>·</span>
            <span>CDC Curriculum Verified</span>
            <span>·</span>
            <span>© 2026 Aman Yadav Official</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
