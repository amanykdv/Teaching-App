export type UserRole = 'admin' | 'teacher' | 'student' | 'guest';

export interface UserProfile {
  id: string;
  role: UserRole;
  fullName: string;
  emailOrPhone: string;
  password?: string; // Stored in backend user store for admin audit & login authentication
  iemisCode?: string; // Nepal Government IEMIS ID (optional at signup, editable in profile)
  avatarUrl?: string; // User profile picture (base64 or avatar URL)
  classId?: string; // For students e.g. "grade-10"
  rollNumber?: string; // For students
  assignedClasses?: string[]; // For teachers e.g. ['grade-6', 'grade-7', 'grade-8', 'grade-9', 'grade-10']
  assignedSubjects?: string[]; // For teachers e.g. ['विज्ञान तथा प्रविधि (Science)', 'स्वास्थ्य तथा शारीरिक (Health & PE)']
  isVerified: boolean;
  points?: number;
  createdAt?: string;
}

export type GradeLevel = '6' | '7' | '8' | '9' | '10';

export interface ClassGradeInfo {
  id: string;
  grade: GradeLevel;
  title: string;
  titleNepali: string;
  scienceFocus: string;
  studentCount: number;
  totalPresentations: number;
  totalBooks: number;
  activeAssignments: number;
}

export interface QuizQuestion {
  id: string;
  questionNepali: string;
  questionEnglish: string;
  optionsNepali: string[];
  optionsEnglish: string[];
  correctIndex: number; // 0-based
  explanationNepali: string;
  explanationEnglish: string;
  points: number;
}

export interface ExerciseQA {
  id: string;
  category: 'परिभाषा (Definition)' | 'कारण दिनुहोस् (Give Reason)' | 'प्रश्नोत्तर (Short Q&A)' | 'अभ्यास (Exercise)';
  questionNepali: string;
  questionEnglish: string;
  answerNepali: string;
  answerEnglish: string;
}

export interface SlideItem {
  id: string;
  slideNumber: number;
  titleNepali: string;
  titleEnglish: string;
  keyPointsNepali: string[];
  keyPointsEnglish: string[];
  diagramLabel?: string;
  diagramUrl?: string;
  quiz?: QuizQuestion;
  exerciseQA?: ExerciseQA[];
  watermark: string; // "श्री अमन यादव | विज्ञान शिक्षक | WhatsApp: 9844050506"
}

export interface PresentationDeck {
  id: string;
  classId: string;
  title: string;
  titleNepali: string;
  subject: string;
  topic: string;
  dateCreated: string;
  pageCount: number; // original PDF pages
  slideCount: number; // enforced >= pageCount
  slides: SlideItem[];
  pdfOriginalName?: string;
  isVerifiedByTeacher: boolean;
  tags: string[];
  authorId?: string; // e.g. 'admin-aman-yadav' or teacher id
  authorName?: string; // e.g. 'श्री अमन यादव'
  authorRole?: 'admin' | 'teacher';
  authorEmail?: string;
  authorIemis?: string;
  sourceType?: 'interactive' | 'google-slides' | 'pptx-viewer' | 'pdf';
  externalEmbedUrl?: string;
}

export interface BookItem {
  id: string;
  classId: string;
  title: string;
  titleNepali: string;
  publisher: string;
  pages: number;
  category: 'Textbook' | 'Lab Manual' | 'Curriculum Guide' | 'Reference Notes';
  downloadUrl?: string;
  fileDataUrl?: string;
  fileSize: string;
  coverColor: string;
}

export interface AssignmentItem {
  id: string;
  classId: string;
  title: string;
  titleNepali: string;
  dueDate: string;
  totalPoints: number;
  submissionStatus: 'pending' | 'submitted' | 'graded' | 'late';
  earnedPoints?: number;
  description: string;
  totalSubmissions: number;
  maxStudents: number;
}

export interface HomeworkTask {
  id: string;
  classId: string;
  taskTitle: string;
  taskTitleNepali: string;
  dueDate: string;
  isCompleted: boolean;
  priority: 'High' | 'Medium' | 'Low';
  chapter: string;
}

export interface StudentRanking {
  id: string;
  name: string;
  rollNumber: string;
  classId: string;
  score: number;
  quizzesCompleted: number;
  assignmentsSubmitted: number;
  streakDays: number;
  rank: number;
  avatarInitials: string;
}

export interface AppNotification {
  id: string;
  message: string;
  type: 'info' | 'success' | 'warning';
  timestamp: string;
}
