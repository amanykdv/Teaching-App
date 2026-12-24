import React, { useState, useEffect } from 'react';
import { UserProfile, UserRole } from '../types';
import {
  registerUser,
  loginUser,
  AVAILABLE_TEACHER_SUBJECTS,
  AVAILABLE_CLASSES,
  ADMIN_EMAIL,
  ADMIN_PHONE,
  getAllUsers,
  updateUser,
  loginOrRegisterWithGoogle,
  verifyAdminPassword,
} from '../services/userService';
import { signInWithGooglePopup } from '../services/firebase';
import {
  Lock,
  UserCheck,
  GraduationCap,
  Sparkles,
  Phone,
  Mail,
  Shield,
  ArrowRight,
  CheckCircle,
  X,
  Camera,
  IdCard,
  Eye,
  EyeOff,
  BookOpen,
  User,
  LogIn,
  UserPlus,
  KeyRound,
  RefreshCw,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (user: UserProfile) => void;
  initialRole?: UserRole;
  initialMode?: 'login' | 'signup' | 'forgot';
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen,
  onClose,
  onAuthSuccess,
  initialRole = 'student',
  initialMode = 'login',
}) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(initialMode);
  const [role, setRole] = useState<'teacher' | 'student'>(
    initialRole === 'teacher' || initialRole === 'admin' ? 'teacher' : 'student'
  );
  const [step, setStep] = useState<'form' | 'otp' | 'resetNewPassword' | 'adminPasswordConfirm'>('form');

  // Form fields
  const [fullName, setFullName] = useState('');
  const [phoneInput, setPhoneInput] = useState(''); // Number input after +977
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [adminConfirmPassword, setAdminConfirmPassword] = useState('');
  const [pendingAdminGoogleUser, setPendingAdminGoogleUser] = useState<{
    email: string;
    fullName: string;
    avatarUrl?: string;
  } | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [iemisCode, setIemisCode] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');

  // Student specific
  const [selectedClass, setSelectedClass] = useState('grade-10');
  const [rollNumber, setRollNumber] = useState('');

  // Teacher specific
  const [assignedClasses, setAssignedClasses] = useState<string[]>(['grade-8', 'grade-10']);
  const [assignedSubjects, setAssignedSubjects] = useState<string[]>([
    'विज्ञान तथा प्रविधि (Science & Technology)',
    'स्वास्थ्य, शारीरिक तथा सिर्जनात्मक कला (Health & PE)',
  ]);

  // OTP state
  const [otpCode, setOtpCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successNotice, setSuccessNotice] = useState('');

  // Always clear sensitive inputs and reset step whenever modal opens
  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setStep('form');
      setPassword('');
      setNewPassword('');
      setAdminConfirmPassword('');
      setPendingAdminGoogleUser(null);
      setOtpCode('');
      setErrorMessage('');
      setSuccessNotice('');
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setAvatarUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleToggleClass = (classId: string) => {
    setAssignedClasses((prev) =>
      prev.includes(classId) ? prev.filter((c) => c !== classId) : [...prev, classId]
    );
  };

  const handleToggleSubject = (subject: string) => {
    setAssignedSubjects((prev) =>
      prev.includes(subject) ? prev.filter((s) => s !== subject) : [...prev, subject]
    );
  };

  // Form submission: Login, Signup OTP trigger, or Forgot Password OTP trigger
  const handleSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessNotice('');

    if (mode === 'login') {
      const contactVal = emailOrPhone.trim();
      if (!contactVal) {
        setErrorMessage('कृपया इमेल, मोबाइल नम्बर वा IEMIS कोड प्रविष्ट गर्नुहोस्।');
        return;
      }
      if (!password.trim()) {
        setErrorMessage('कृपया आफ्नो पासवर्ड प्रविष्ट गर्नुहोस्।');
        return;
      }

      const res = loginUser(contactVal, password);
      if (!res.success || !res.user) {
        setErrorMessage(res.message || 'लगइन असफल भयो। विवरण जाँच गर्नुहोस्।');
        return;
      }

      setSuccessNotice(`नमस्ते ${res.user.fullName}! स्वागत छ।`);
      setTimeout(() => {
        onAuthSuccess(res.user!);
        onClose();
      }, 600);
      return;
    }

    if (mode === 'forgot') {
      const contactVal = emailOrPhone.trim();
      if (!contactVal) {
        setErrorMessage('कृपया पासवर्ड रिसेट गर्न आफ्नो दर्ता गरिएको जिमेल वा मोबाइल नम्बर प्रविष्ट गर्नुहोस्।');
        return;
      }
      // Check if user exists in database
      const users = getAllUsers();
      const found = users.find(
        (u) =>
          u.emailOrPhone.trim().toLowerCase() === contactVal.toLowerCase() ||
          (u.iemisCode && u.iemisCode.trim().toLowerCase() === contactVal.toLowerCase())
      );

      if (!found && contactVal !== ADMIN_EMAIL && contactVal !== ADMIN_PHONE) {
        setErrorMessage('यो इमेल वा मोबाइल नम्बर प्रणालीमा फेला परेन।');
        return;
      }

      setStep('otp');
      return;
    }

    // SIGNUP VALIDATION & TRANSITION TO OTP
    if (!fullName.trim()) {
      setErrorMessage('कृपया पूरा नाम प्रविष्ट गर्नुहोस्।');
      return;
    }
    const cleanInputVal = phoneInput.trim();
    const isEmailInput = cleanInputVal.includes('@');
    const finalContact = cleanInputVal
      ? isEmailInput
        ? cleanInputVal
        : `+977 ${cleanInputVal}`
      : emailOrPhone.trim();
    if (!finalContact) {
      setErrorMessage('कृपया मोबाइल नम्बर वा इमेल प्रविष्ट गर्नुहोस्।');
      return;
    }
    if (
      finalContact.toLowerCase() === ADMIN_EMAIL.toLowerCase() ||
      finalContact === ADMIN_PHONE ||
      finalContact === `+977 ${ADMIN_PHONE}`
    ) {
      setErrorMessage('एडमिन खाता पहिले नै सुरक्षित छ। कृपया लगइन ट्याबबाट पासवर्ड प्रयोग गर्नुहोस्।');
      return;
    }
    if (!password.trim() || password.length < 4) {
      setErrorMessage('कृपया कम्तीमा ४ अक्षरको पासवर्ड राख्नुहोस्।');
      return;
    }

    if (role === 'student' && !rollNumber.trim()) {
      setErrorMessage('कृपया रोल नम्बर प्रविष्ट गर्नुहोस्।');
      return;
    }

    setStep('otp');
  };

  // OTP Verification for Signup or Forgot Password Reset
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (otpCode.length < 4) {
      setErrorMessage('कृपया कम्तीमा ४ अंकको OTP कोड प्रविष्ट गर्नुहोस् (परीक्षण: 9844 वा कुनै पनि ४ अंक)।');
      return;
    }

    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);

      if (mode === 'forgot') {
        // Move to reset password step
        setStep('resetNewPassword');
        return;
      }

      // Signup registration success
      const rawContact = phoneInput.trim();
      const finalContact = rawContact
        ? rawContact.includes('@')
          ? rawContact
          : `+977 ${rawContact}`
        : emailOrPhone.trim();
      const newUser = registerUser({
        fullName: fullName.trim(),
        emailOrPhone: finalContact,
        password: password.trim(),
        role,
        iemisCode: iemisCode.trim() || undefined,
        avatarUrl: avatarUrl || undefined,
        classId: role === 'student' ? selectedClass : undefined,
        rollNumber: role === 'student' ? rollNumber.trim() : undefined,
        assignedClasses: role === 'teacher' ? assignedClasses : undefined,
        assignedSubjects: role === 'teacher' ? assignedSubjects : undefined,
      });

      onAuthSuccess(newUser);
      onClose();
    }, 700);
  };

  // Final Password Reset Handler
  const handleSaveNewPassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!newPassword.trim() || newPassword.length < 4) {
      setErrorMessage('कृपया नयाँ पासवर्ड कम्तीमा ४ अक्षरको हुनुपर्छ।');
      return;
    }

    const users = getAllUsers();
    const contactVal = emailOrPhone.trim().toLowerCase();
    const targetUser = users.find(
      (u) =>
        u.emailOrPhone.trim().toLowerCase() === contactVal ||
        (u.iemisCode && u.iemisCode.trim().toLowerCase() === contactVal) ||
        (contactVal === '9844050506' && u.role === 'admin') ||
        (contactVal === ADMIN_EMAIL.toLowerCase() && u.role === 'admin')
    );

    if (targetUser) {
      updateUser(targetUser.id, { password: newPassword.trim() });
      setSuccessNotice('पासवर्ड सफलतापूर्वक परिवर्तन भयो! नयाँ पासवर्डबाट लगइन गर्नुहोस्।');
      setTimeout(() => {
        setMode('login');
        setStep('form');
        setPassword('');
        setSuccessNotice('');
      }, 1000);
    } else {
      setErrorMessage('प्रयोगकर्ता फेला परेन। कृपया सही विवरण दिनुहोस्।');
    }
  };

  // Sign in / Sign up via Google (Firebase GoogleAuthProvider)
  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    setSuccessNotice('');
    setIsGoogleLoading(true);
    try {
      const fbUser = await signInWithGooglePopup();
      if (!fbUser.email) {
        setErrorMessage('Google खाताबाट इमेल प्राप्त हुन सकेन। कृपया पुनः प्रयास गर्नुहोस्।');
        return;
      }

      // Security gate: Admin must ALWAYS enter password explicitly — never single-click auto-login
      if (fbUser.email.trim().toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
        setPendingAdminGoogleUser({
          email: fbUser.email,
          fullName: fbUser.displayName || 'श्री अमन यादव',
          avatarUrl: fbUser.photoURL || undefined,
        });
        setAdminConfirmPassword('');
        setStep('adminPasswordConfirm');
        return;
      }

      const loggedUser = loginOrRegisterWithGoogle({
        email: fbUser.email,
        fullName: fbUser.displayName || fbUser.email.split('@')[0],
        avatarUrl: fbUser.photoURL || undefined,
        role,
        classId: role === 'student' ? selectedClass : undefined,
        rollNumber: role === 'student' ? rollNumber.trim() || '१' : undefined,
      });
      setSuccessNotice(`Google बाट स्वागत छ, ${loggedUser.fullName}!`);
      setTimeout(() => {
        onAuthSuccess(loggedUser);
        onClose();
      }, 450);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('popup-closed-by-user')) {
        setErrorMessage('Google लगइन पपअप बन्द गरियो। कृपया पुनः प्रयास गर्नुहोस्।');
      } else if (msg.includes('unauthorized-domain')) {
        setErrorMessage('यो डोमेन Firebase Auth मा अनुमोदित छैन। कृपया Firebase Console मा Authorized Domains थप्नुहोस् वा पासवर्ड लगइन प्रयोग गर्नुहोस्।');
      } else {
        setErrorMessage('Google लगइन असफल भयो। कृपया इमेल/मोबाइल र पासवर्ड प्रयोग गर्नुहोस्।');
      }
    } finally {
      setIsGoogleLoading(false);
    }
  };

  const handleConfirmAdminGooglePassword = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!verifyAdminPassword(adminConfirmPassword)) {
      setErrorMessage('गलत एडमिन पासवर्ड! पासवर्ड नमिलेसम्म एडमिन लगइन हुँदैन।');
      return;
    }
    if (!pendingAdminGoogleUser) {
      setStep('form');
      return;
    }
    const loggedUser = loginOrRegisterWithGoogle({
      email: pendingAdminGoogleUser.email,
      fullName: pendingAdminGoogleUser.fullName,
      avatarUrl: pendingAdminGoogleUser.avatarUrl,
      role: 'teacher',
      adminPassword: adminConfirmPassword,
    });
    setSuccessNotice(`नमस्ते ${loggedUser.fullName}! स्वागत छ।`);
    setTimeout(() => {
      onAuthSuccess(loggedUser);
      onClose();
    }, 450);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border-2 border-[#003893] max-w-lg w-full shadow-2xl overflow-hidden my-6 animate-in fade-in zoom-in-95">
        {/* Top Bar with Nepal Flag Theme */}
        <div className="gradient-nepal-flag text-white px-5 py-3.5 flex items-center justify-between border-b-2 border-[#DC143C]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white text-[#003893] flex items-center justify-center font-black text-sm shadow">
              AY
            </div>
            <div>
              <h3 className="text-sm font-extrabold tracking-tight">
                अमन यादव शैक्षिक पोर्टल (Aman Yadav Education Portal)
              </h3>
              <p className="text-[11px] text-blue-100">
                श्री राष्ट्रिय माध्यमिक विद्यालय मुसहरनिया | नेपाल
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher Tabs */}
        {step === 'form' && (
          <div className="p-3 bg-slate-50 border-b border-slate-200">
            <div className="grid grid-cols-3 p-1 bg-slate-200/80 rounded-xl gap-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMessage('');
                  setSuccessNotice('');
                }}
                className={`py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#003893] text-white shadow'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>लगइन</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMessage('');
                  setSuccessNotice('');
                }}
                className={`py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
                  mode === 'signup'
                    ? 'bg-[#DC143C] text-white shadow'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>नयाँ दर्ता</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setErrorMessage('');
                  setSuccessNotice('');
                }}
                className={`py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-1 transition-all cursor-pointer ${
                  mode === 'forgot'
                    ? 'bg-amber-600 text-white shadow'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>पासवर्ड रिसेट</span>
              </button>
            </div>

            {/* Google / Gmail Sign-In Notice */}
            <div className="mt-2.5 flex items-center justify-between gap-2 text-[11px] pt-2 border-t border-slate-200/70">
              <span className="text-slate-600 font-semibold">सुरक्षित क्लाउड प्रवेश:</span>
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={isGoogleLoading}
                className="px-3 py-1.5 rounded-lg bg-white hover:bg-slate-100 text-slate-800 border border-slate-300 font-bold transition-colors shadow-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
              >
                <svg className="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.05v3.14C3.06 21.17 7.21 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.03 14.04A7.18 7.18 0 0 1 4.65 12c0-.71.13-1.4.38-2.04V6.82H1.05A11.98 11.98 0 0 0 0 12c0 1.93.46 3.76 1.05 5.18l3.98-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.06 2.83 1.05 6.82l3.98 3.14C6.01 6.94 8.76 4.75 12 4.75Z"
                  />
                </svg>
                <span>
                  {isGoogleLoading ? 'जडान हुँदैछ...' : 'Google / Gmail बाट लगइन'}
                </span>
              </button>
            </div>
          </div>
        )}

        {/* Modal Body */}
        <div className="p-5 max-h-[70vh] overflow-y-auto">
          {step === 'form' ? (
            <form onSubmit={handleSubmitForm} className="space-y-3.5">
              {/* Role Selection for Login / Signup */}
              {mode !== 'forgot' && (
                <div className="flex items-center gap-2 pb-1">
                  <button
                    type="button"
                    onClick={() => setRole('student')}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      role === 'student'
                        ? 'bg-blue-50 border-[#003893] text-[#003893]'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>विद्यार्थी (Student)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRole('teacher')}
                    className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold border transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      role === 'teacher'
                        ? 'bg-red-50 border-[#DC143C] text-[#DC143C]'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Lock className="w-4 h-4" />
                    <span>शिक्षक / एडमिन (Teacher/Admin)</span>
                  </button>
                </div>
              )}

              {/* Forgot Password Mode */}
              {mode === 'forgot' && (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1">
                  <span className="font-bold block">पासवर्ड पुन: प्राप्ति (Forgot Password & OTP)</span>
                  <p className="text-[11px] text-amber-800">
                    तपाईंको दर्ता गरिएको जिमेल (<span className="font-mono font-bold">*****@gmail.com</span>) वा मोबाइल नम्बरमा OTP प्रमाणीकरण कोड पठाइनेछ।
                  </p>
                </div>
              )}

              {/* Signup Additional Fields */}
              {mode === 'signup' && (
                <>
                  <div className="flex items-center gap-3 p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="relative w-12 h-12 rounded-full overflow-hidden border border-[#003893] bg-slate-200 shrink-0">
                      {avatarUrl ? (
                        <img src={avatarUrl} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <User className="w-6 h-6" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <label className="block text-[11px] font-bold text-slate-700 mb-1 flex items-center gap-1">
                        <Camera className="w-3 h-3 text-[#DC143C]" />
                        <span>प्रोफाइल फोटो (Profile Photo - ऐच्छिक)</span>
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="text-[11px] file:mr-2 file:py-0.5 file:px-2 file:rounded file:border-0 file:text-[10px] file:font-semibold file:bg-[#003893] file:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      पूरा नाम (Full Name) *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder={role === 'teacher' ? 'उदा: श्री अमन यादव' : 'उदा: पूजा कुमारी यादव'}
                      className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003893]"
                    />
                  </div>
                </>
              )}

              {/* Email or Phone with Nepal +977 prefix requirement */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {mode === 'forgot'
                    ? 'दर्ता गरिएको जिमेल वा मोबाइल नम्बर (Email or Phone)'
                    : 'जिमेल वा मोबाइल नम्बर (Email or Mobile with +977)'}
                  *
                </label>
                <div className="flex rounded-lg shadow-xs overflow-hidden border border-slate-300 bg-slate-50">
                  <span className="inline-flex items-center px-3 bg-slate-200 text-slate-700 text-xs font-bold font-mono border-r border-slate-300">
                    🇳🇵 +977
                  </span>
                  <input
                    type="text"
                    required
                    value={phoneInput}
                    onChange={(e) => {
                      setPhoneInput(e.target.value);
                      setEmailOrPhone(e.target.value);
                    }}
                    placeholder="98XXXXXXXX वा *****@gmail.com"
                    className="flex-1 text-xs px-3 py-2 bg-slate-50 text-slate-900 focus:outline-none"
                  />
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  पूर्वनिर्धारित: <span className="font-mono text-slate-800 font-bold">*****@gmail.com</span> वा <span className="font-mono text-slate-800 font-bold">9844******</span>
                </p>
              </div>

              {/* Password Field (for Login and Signup) */}
              {mode !== 'forgot' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
                    <span>पासवर्ड (Password) *</span>
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-[10px] text-[#003893] font-bold flex items-center gap-1"
                    >
                      {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{showPassword ? 'Hide' : 'Show'}</span>
                    </button>
                  </label>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003893]"
                  />
                </div>
              )}

              {/* Student specific signup */}
              {mode === 'signup' && role === 'student' && (
                <div className="grid grid-cols-2 gap-3 p-2.5 bg-blue-50/50 rounded-xl border border-blue-100">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">कक्षा *</label>
                    <select
                      value={selectedClass}
                      onChange={(e) => setSelectedClass(e.target.value)}
                      className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-slate-800"
                    >
                      <option value="grade-10">कक्षा १० (Grade 10)</option>
                      <option value="grade-9">कक्षा ९ (Grade 9)</option>
                      <option value="grade-8">कक्षा ८ (Grade 8)</option>
                      <option value="grade-7">कक्षा ७ (Grade 7)</option>
                      <option value="grade-6">कक्षा ६ (Grade 6)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">रोल नं *</label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={120}
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                      placeholder="उदा: १"
                      className="w-full text-xs bg-white border border-slate-300 rounded-lg px-2 py-1.5 text-slate-800"
                    />
                  </div>
                </div>
              )}

              {/* Teacher specific signup */}
              {mode === 'signup' && role === 'teacher' && (
                <div className="p-3 bg-red-50/40 rounded-xl border border-red-100 space-y-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      पढाउने कक्षाहरू (Assigned Classes) *
                    </label>
                    <div className="grid grid-cols-3 sm:grid-cols-5 gap-1">
                      {AVAILABLE_CLASSES.map((cls) => {
                        const isChecked = assignedClasses.includes(cls.id);
                        return (
                          <button
                            type="button"
                            key={cls.id}
                            onClick={() => handleToggleClass(cls.id)}
                            className={`py-1 px-1 rounded text-[11px] font-bold border transition-colors cursor-pointer ${
                              isChecked
                                ? 'bg-[#003893] text-white border-[#003893]'
                                : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                            }`}
                          >
                            Gr {cls.id.replace('grade-', '')}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-800 mb-1">
                      पढाउने विषयहरू (Assigned Subjects) *
                    </label>
                    <div className="space-y-1 max-h-28 overflow-y-auto pr-1">
                      {AVAILABLE_TEACHER_SUBJECTS.map((sub) => {
                        const isChecked = assignedSubjects.includes(sub);
                        return (
                          <label
                            key={sub}
                            className={`flex items-center gap-2 p-1.5 rounded-lg text-xs border cursor-pointer ${
                              isChecked
                                ? 'bg-[#FDF2F4] border-[#DC143C] text-slate-900 font-semibold'
                                : 'bg-white border-slate-200 text-slate-700'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleSubject(sub)}
                              className="accent-[#DC143C] rounded"
                            />
                            <span className="text-[11px]">{sub}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {errorMessage && (
                <div className="p-2 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-semibold">
                  {errorMessage}
                </div>
              )}

              {successNotice && (
                <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4" />
                  <span>{successNotice}</span>
                </div>
              )}

              <button
                type="submit"
                className={`w-full py-2.5 text-white font-bold text-xs rounded-xl transition-all shadow flex items-center justify-center gap-1.5 cursor-pointer ${
                  mode === 'login'
                    ? 'bg-[#003893] hover:bg-[#002d75]'
                    : mode === 'signup'
                    ? 'bg-[#DC143C] hover:bg-[#B31031]'
                    : 'bg-amber-600 hover:bg-amber-700'
                }`}
              >
                {mode === 'login' ? (
                  <>
                    <LogIn className="w-4 h-4" />
                    <span>प्रवेश गर्नुहोस् (Log In)</span>
                  </>
                ) : mode === 'signup' ? (
                  <>
                    <span>OTP प्रमाणीकरण कोड प्राप्त गर्नुहोस् (Get Signup OTP)</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    <span>पासवर्ड रिसेट OTP पठाउनुहोस् (Send Reset OTP)</span>
                  </>
                )}
              </button>
            </form>
          ) : step === 'otp' ? (
            /* OTP Verification Step for Signup or Forgot Password */
            <form onSubmit={handleVerifyOtp} className="space-y-4 py-2">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 text-[#003893] mb-2 border border-[#003893]/20">
                  <Shield className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">
                  OTP प्रमाणीकरण (Verification Code Sent)
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  तपाईंको जिमेल वा मोबाइल नम्बर <span className="font-semibold text-slate-800">{phoneInput || emailOrPhone}</span> मा प्रमाणीकरण कोड पठाइएको छ।
                </p>
                <div className="text-[11px] text-[#003893] bg-blue-50 inline-block px-3 py-1 rounded-full mt-2 font-mono font-bold border border-blue-200">
                  परीक्षण OTP: 9844 वा कुनै पनि ४ अंक
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1 text-center">
                  ४-अंकको OTP कोड (Enter 4-Digit Code)
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="9 8 4 4"
                  className="w-full text-center tracking-widest text-xl font-mono font-bold bg-slate-50 border-2 border-[#003893] rounded-xl py-2.5 text-slate-900 focus:outline-none"
                  autoFocus
                />
              </div>

              {errorMessage && (
                <p className="text-xs text-rose-600 font-semibold text-center">{errorMessage}</p>
              )}

              <button
                type="submit"
                disabled={isVerifying}
                className="w-full py-2.5 bg-[#003893] hover:bg-[#002d75] disabled:opacity-50 text-white font-bold text-xs rounded-xl transition-all shadow flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle className="w-4 h-4" />
                <span>
                  {isVerifying ? 'प्रमाणीकरण हुँदैछ...' : mode === 'forgot' ? 'OTP कोड पुष्टि गर्नुहोस् (Verify OTP)' : 'खाता दर्ता सम्पन्न गर्नुहोस् (Confirm & Signup)'}
                </span>
              </button>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                <button
                  type="button"
                  onClick={() => setStep('form')}
                  className="hover:underline text-slate-600 font-semibold"
                >
                  ← पछाडि जानुहोस्
                </button>
                <span className="text-[11px] text-slate-400">पुनः कोड पठाउनुहोस्</span>
              </div>
            </form>
          ) : step === 'adminPasswordConfirm' ? (
            /* Mandatory Admin Password Gate after Google Sign-In */
            <form onSubmit={handleConfirmAdminGooglePassword} className="space-y-4 py-2">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-100 text-[#DC143C] mb-2 border border-[#DC143C]/20">
                  <Shield className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">
                  एडमिन पासवर्ड पुष्टि गर्नुहोस् (Admin Password Required)
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  तपाईं मुख्य व्यवस्थापक खातामा प्रवेश गर्दै हुनुहुन्छ। सुरक्षाका लागि एडमिन पासवर्ड अनिवार्य प्रविष्ट गर्नुहोस्।
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  एडमिन पासवर्ड (Admin Password) *
                </label>
                <input
                  type="password"
                  required
                  value={adminConfirmPassword}
                  onChange={(e) => setAdminConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#DC143C]"
                  autoFocus
                />
              </div>

              {errorMessage && (
                <p className="text-xs text-rose-600 font-semibold text-center">{errorMessage}</p>
              )}

              {successNotice && (
                <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-700 font-semibold text-center">
                  {successNotice}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-[#DC143C] hover:bg-[#B31031] text-white font-bold text-xs rounded-xl transition-all shadow flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>पासवर्ड प्रमाणित गरी एडमिन लगइन गर्नुहोस्</span>
              </button>

              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setPendingAdminGoogleUser(null);
                    setStep('form');
                  }}
                  className="text-xs text-slate-600 hover:underline font-semibold cursor-pointer"
                >
                  ← पछाडि जानुहोस्
                </button>
              </div>
            </form>
          ) : (
            /* Reset New Password Step */
            <form onSubmit={handleSaveNewPassword} className="space-y-4 py-2">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 mb-2 border border-emerald-200">
                  <KeyRound className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-900">
                  नयाँ पासवर्ड सेट गर्नुहोस् (Set New Password)
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  प्रमाणीकरण सफल भयो। अब तपाईंले आफ्नो नयाँ पासवर्ड राख्न सक्नुहुन्छ।
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  नयाँ पासवर्ड (New Password) *
                </label>
                <input
                  type="text"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="कम्तीमा ४ अक्षरको नयाँ पासवर्ड"
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003893]"
                  autoFocus
                />
              </div>

              {errorMessage && (
                <p className="text-xs text-rose-600 font-semibold text-center">{errorMessage}</p>
              )}

              {successNotice && (
                <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-700 font-semibold text-center">
                  {successNotice}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl transition-all shadow flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <CheckCircle className="w-4 h-4" />
                <span>नयाँ पासवर्ड सेभ गर्नुहोस् र लगइन गर्नुहोस्</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
