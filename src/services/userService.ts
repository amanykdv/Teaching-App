import { UserProfile, UserRole } from '../types';

export const ADMIN_EMAIL = 'amanydv.k@gmail.com';
export const ADMIN_PHONE = '9844050506';

export const AVAILABLE_TEACHER_SUBJECTS = [
  'विज्ञान तथा प्रविधि (Science & Technology)',
  'स्वास्थ्य, शारीरिक तथा सिर्जनात्मक कला (Health & PE)',
  'गणित (Mathematics)',
  'ऐच्छिक गणित (Optional Mathematics)',
  'कम्प्युटर शिक्षा (Computer Science)',
  'नेपाली (Nepali)',
  'अंग्रेजी (English)',
  'सामाजिक अध्ययन (Social Studies)',
];

export const AVAILABLE_CLASSES = [
  { id: 'grade-6', label: 'कक्षा ६ (Grade 6)' },
  { id: 'grade-7', label: 'कक्षा ७ (Grade 7)' },
  { id: 'grade-8', label: 'कक्षा ८ (Grade 8)' },
  { id: 'grade-9', label: 'कक्षा ९ (Grade 9)' },
  { id: 'grade-10', label: 'कक्षा १० (Grade 10)' },
];

export const INITIAL_USERS: UserProfile[] = [
  {
    id: 'admin-aman-yadav',
    role: 'admin',
    fullName: 'श्री अमन यादव (विज्ञान शिक्षक / मुख्य व्यवस्थापक)',
    emailOrPhone: ADMIN_EMAIL,
    password: 'adminAMAN',
    iemisCode: 'T-MUSH-9844',
    avatarUrl: '/src/assets/images/science_teacher_aman_yadav_1798130391097.jpg',
    assignedClasses: ['grade-6', 'grade-7', 'grade-8', 'grade-9', 'grade-10'],
    assignedSubjects: [
      'विज्ञान तथा प्रविधि (Science & Technology)',
      'स्वास्थ्य, शारीरिक तथा सिर्जनात्मक कला (Health & PE)',
    ],
    isVerified: true,
    points: 1500,
    createdAt: '2026-01-10',
  },
  {
    id: 'teacher-ram-shrestha',
    role: 'teacher',
    fullName: 'राम शरण श्रेष्ठ (गणित शिक्षक)',
    emailOrPhone: 'ram.shrestha@gmail.com',
    password: 'math2081#nep',
    iemisCode: 'T-MUSH-7701',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    assignedClasses: ['grade-9', 'grade-10'],
    assignedSubjects: ['गणित (Mathematics)', 'ऐच्छिक गणित (Optional Mathematics)'],
    isVerified: true,
    points: 850,
    createdAt: '2026-02-01',
  },
  {
    id: 'teacher-sarita-adhikari',
    role: 'teacher',
    fullName: 'सरिता अधिकारी (स्वास्थ्य तथा शारीरिक)',
    emailOrPhone: '9851098765',
    password: 'sarita@health',
    iemisCode: 'T-MUSH-5542',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
    assignedClasses: ['grade-7', 'grade-8'],
    assignedSubjects: ['स्वास्थ्य, शारीरिक तथा सिर्जनात्मक कला (Health & PE)'],
    isVerified: true,
    points: 720,
    createdAt: '2026-02-15',
  },
  {
    id: 'student-pooja-yadav',
    role: 'student',
    fullName: 'पूजा कुमारी यादव',
    emailOrPhone: '9844112233',
    password: 'pooja#2081',
    iemisCode: 'S-2081-1001',
    classId: 'grade-10',
    rollNumber: '१',
    isVerified: true,
    points: 480,
    avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-03-01',
  },
  {
    id: 'student-bishal-pandit',
    role: 'student',
    fullName: 'विशाल पण्डित',
    emailOrPhone: 'bishal.pandit@gmail.com',
    password: 'bishal#see',
    iemisCode: 'S-2081-1002',
    classId: 'grade-10',
    rollNumber: '२',
    isVerified: true,
    points: 435,
    avatarUrl: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
    createdAt: '2026-03-02',
  },
];

const USER_STORAGE_KEY = 'aman_yadav_users_backend_db';

export function getAllUsers(): UserProfile[] {
  if (typeof window === 'undefined') return INITIAL_USERS;
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(INITIAL_USERS));
      return INITIAL_USERS;
    }
    // Ensure admin exists
    const hasAdmin = parsed.some((u: UserProfile) => u.emailOrPhone === ADMIN_EMAIL || u.role === 'admin');
    if (!hasAdmin) {
      parsed.unshift(INITIAL_USERS[0]);
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return INITIAL_USERS;
  }
}

export function saveAllUsers(users: UserProfile[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(users));
}

function syncUserAsync(user: UserProfile) {
  if (typeof window === 'undefined') return;
  import('./firebase')
    .then((m) => m.syncUserToFirestore(user))
    .catch(() => {});
}

function deleteUserAsync(userId: string) {
  if (typeof window === 'undefined') return;
  import('./firebase')
    .then((m) => m.deleteUserFromFirestore(userId))
    .catch(() => {});
}

export async function syncUsersFromCloud(): Promise<UserProfile[]> {
  const localUsers = getAllUsers();
  if (typeof window === 'undefined') return localUsers;
  try {
    const fb = await import('./firebase');
    if (!fb.auth.currentUser) return localUsers;
    const cloudUsers = await fb.fetchUsersFromFirestore();
    if (cloudUsers.length === 0) {
      // Seed local users to cloud on first sync
      for (const u of localUsers) {
        fb.syncUserToFirestore(u).catch(() => {});
      }
      return localUsers;
    }
    const mergedMap = new Map<string, UserProfile>();
    for (const u of localUsers) mergedMap.set(u.id, u);
    for (const cu of cloudUsers) mergedMap.set(cu.id, cu);
    const merged = Array.from(mergedMap.values());
    saveAllUsers(merged);
    return merged;
  } catch {
    return localUsers;
  }
}

export function registerUser(payload: {
  fullName: string;
  emailOrPhone: string;
  password?: string;
  role: 'teacher' | 'student';
  iemisCode?: string;
  avatarUrl?: string;
  classId?: string;
  rollNumber?: string;
  assignedClasses?: string[];
  assignedSubjects?: string[];
}): UserProfile {
  const users = getAllUsers();
  const normalizedContact = payload.emailOrPhone.trim().toLowerCase();

  // Check if exists
  const existing = users.find(
    (u) => u.emailOrPhone.trim().toLowerCase() === normalizedContact
  );

  if (existing) {
    if (
      existing.role === 'admin' ||
      normalizedContact === ADMIN_EMAIL.toLowerCase() ||
      normalizedContact === ADMIN_PHONE ||
      normalizedContact === `+977 ${ADMIN_PHONE}`
    ) {
      throw new Error('एडमिन खाता साइन अप बाट परिमार्जन गर्न मिल्दैन। कृपया पासवर्डबाट लगइन गर्नुहोस्।');
    }
    const updated: UserProfile = {
      ...existing,
      ...payload,
      password: payload.password || existing.password,
      iemisCode: payload.iemisCode?.trim() || existing.iemisCode,
      avatarUrl: payload.avatarUrl || existing.avatarUrl,
      isVerified: true,
    };
    saveAllUsers(users.map((u) => (u.id === existing.id ? updated : u)));
    syncUserAsync(updated);
    return updated;
  }

  const newUser: UserProfile = {
    id: `user-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
    role: payload.role,
    fullName: payload.fullName.trim(),
    emailOrPhone: payload.emailOrPhone.trim(),
    password: payload.password?.trim() || 'nepal#123',
    iemisCode: payload.iemisCode?.trim() || undefined,
    avatarUrl: payload.avatarUrl || undefined,
    classId: payload.role === 'student' ? payload.classId : undefined,
    rollNumber: payload.role === 'student' ? payload.rollNumber : undefined,
    assignedClasses: payload.role === 'teacher' ? (payload.assignedClasses || ['grade-8', 'grade-10']) : undefined,
    assignedSubjects: payload.role === 'teacher' ? (payload.assignedSubjects || ['विज्ञान तथा प्रविधि (Science & Technology)']) : undefined,
    isVerified: true,
    points: payload.role === 'student' ? 100 : undefined,
    createdAt: new Date().toISOString().split('T')[0],
  };

  users.push(newUser);
  saveAllUsers(users);
  syncUserAsync(newUser);
  return newUser;
}

export function loginOrRegisterWithGoogle(payload: {
  email: string;
  fullName: string;
  avatarUrl?: string;
  role: 'teacher' | 'student';
  classId?: string;
  rollNumber?: string;
  adminPassword?: string;
}): UserProfile {
  const users = getAllUsers();
  const cleanEmail = payload.email.trim().toLowerCase();

  // If Google account is Admin Aman Yadav, strictly enforce password verification
  if (cleanEmail === ADMIN_EMAIL.toLowerCase()) {
    if (!verifyAdminPassword(payload.adminPassword || '')) {
      throw new Error('एडमिन लगइनको लागि सही पासवर्ड अनिवार्य छ।');
    }
    const adminUser = users.find((u) => u.role === 'admin') || INITIAL_USERS[0];
    const updatedAdmin: UserProfile = {
      ...adminUser,
      avatarUrl: payload.avatarUrl || adminUser.avatarUrl,
      isVerified: true,
    };
    saveAllUsers(users.map((u) => (u.id === updatedAdmin.id ? updatedAdmin : u)));
    syncUserAsync(updatedAdmin);
    return updatedAdmin;
  }

  const existing = users.find((u) => u.emailOrPhone.trim().toLowerCase() === cleanEmail);
  if (existing) {
    const updated: UserProfile = {
      ...existing,
      avatarUrl: payload.avatarUrl || existing.avatarUrl,
      isVerified: true,
    };
    saveAllUsers(users.map((u) => (u.id === existing.id ? updated : u)));
    syncUserAsync(updated);
    return updated;
  }

  return registerUser({
    fullName: payload.fullName || cleanEmail.split('@')[0],
    emailOrPhone: payload.email.trim(),
    password: 'google-oauth-verified',
    role: payload.role,
    avatarUrl: payload.avatarUrl,
    classId: payload.role === 'student' ? payload.classId || 'grade-10' : undefined,
    rollNumber: payload.role === 'student' ? payload.rollNumber || '१' : undefined,
  });
}

export function loginUser(
  emailOrPhone: string,
  password?: string
): { success: boolean; user?: UserProfile; message?: string } {
  const users = getAllUsers();
  const cleanInput = emailOrPhone.trim().toLowerCase();

  // Special match for admin Aman Yadav
  if (
    cleanInput === ADMIN_EMAIL.toLowerCase() ||
    cleanInput === ADMIN_PHONE ||
    cleanInput === `+977 ${ADMIN_PHONE}` ||
    cleanInput === `+977${ADMIN_PHONE}`
  ) {
    const adminUser = users.find((u) => u.role === 'admin') || INITIAL_USERS[0];
    if (!password || !password.trim() || password.trim() !== adminUser.password) {
      return { success: false, message: 'गलत पासवर्ड प्रविष्ट गरियो। कृपया जाँच गर्नुहोस्।' };
    }
    return { success: true, user: adminUser };
  }

  const user = users.find(
    (u) =>
      u.emailOrPhone.trim().toLowerCase() === cleanInput ||
      u.emailOrPhone.trim().toLowerCase() === `+977 ${cleanInput}` ||
      (u.iemisCode && u.iemisCode.trim().toLowerCase() === cleanInput)
  );

  if (!user) {
    return {
      success: false,
      message: 'यो इमेल वा मोबाइल नम्बर दर्ता भएको छैन। कृपया पहिले साइन अप गर्नुहोस्।',
    };
  }

  if (!password || !password.trim() || (user.password && user.password !== password.trim())) {
    return {
      success: false,
      message: 'पासवर्ड मिलेन। कृपया सही पासवर्ड वा Google लगइन प्रयोग गर्नुहोस्।',
    };
  }

  return { success: true, user };
}

export function updateUser(id: string, updates: Partial<UserProfile>): UserProfile | null {
  const users = getAllUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx < 0) return null;

  const updated: UserProfile = {
    ...users[idx],
    ...updates,
  };
  users[idx] = updated;
  saveAllUsers(users);
  syncUserAsync(updated);
  return updated;
}

export function deleteUser(id: string): boolean {
  const users = getAllUsers();
  const filtered = users.filter((u) => u.id !== id);
  if (filtered.length !== users.length) {
    saveAllUsers(filtered);
    deleteUserAsync(id);
    return true;
  }
  return false;
}

export function checkIsAdmin(user?: UserProfile | null): boolean {
  if (!user) return false;
  return (
    user.role === 'admin' ||
    user.emailOrPhone.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase() ||
    user.emailOrPhone.trim() === ADMIN_PHONE
  );
}

export function verifyAdminPassword(password: string): boolean {
  if (!password || !password.trim()) return false;
  const users = getAllUsers();
  const adminUser = users.find((u) => u.role === 'admin') || INITIAL_USERS[0];
  return password.trim() === adminUser.password;
}

export function canUserEditDeck(
  user: UserProfile | null | undefined,
  deck: {
    authorId?: string;
    authorEmail?: string;
    authorRole?: string;
  }
): boolean {
  if (!user) return false;
  if (checkIsAdmin(user)) return true; // Admin Aman Yadav can edit ANY deck!
  if (user.role === 'teacher') {
    // Teacher can edit ONLY if they are the author
    if (deck.authorId && deck.authorId === user.id) return true;
    if (deck.authorEmail && deck.authorEmail.toLowerCase() === user.emailOrPhone.toLowerCase()) return true;
    return false;
  }
  return false;
}
