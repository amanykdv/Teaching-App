import React, { useState } from 'react';
import { UserProfile } from '../types';
import { updateUser, AVAILABLE_TEACHER_SUBJECTS, AVAILABLE_CLASSES, checkIsAdmin } from '../services/userService';
import {
  X,
  User,
  Camera,
  Upload,
  Shield,
  Key,
  GraduationCap,
  BookOpen,
  CheckCircle,
  Eye,
  EyeOff,
  IdCard,
} from 'lucide-react';

interface ProfileEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  onProfileUpdated: (updatedUser: UserProfile) => void;
}

export const ProfileEditModal: React.FC<ProfileEditModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onProfileUpdated,
}) => {
  const [fullName, setFullName] = useState(currentUser.fullName);
  const [emailOrPhone, setEmailOrPhone] = useState(currentUser.emailOrPhone);
  const [password, setPassword] = useState(currentUser.password || 'nepal#123');
  const [showPassword, setShowPassword] = useState(false);
  const [iemisCode, setIemisCode] = useState(currentUser.iemisCode || '');
  const [avatarUrl, setAvatarUrl] = useState(currentUser.avatarUrl || '');
  const [selectedClass, setSelectedClass] = useState(currentUser.classId || 'grade-10');
  const [rollNumber, setRollNumber] = useState(currentUser.rollNumber || '');
  const [assignedClasses, setAssignedClasses] = useState<string[]>(
    currentUser.assignedClasses || ['grade-8', 'grade-10']
  );
  const [assignedSubjects, setAssignedSubjects] = useState<string[]>(
    currentUser.assignedSubjects || [AVAILABLE_TEACHER_SUBJECTS[0]]
  );

  const [isSaved, setIsSaved] = useState(false);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const updates: Partial<UserProfile> = {
      fullName: fullName.trim(),
      emailOrPhone: emailOrPhone.trim(),
      password: password.trim(),
      iemisCode: iemisCode.trim() || undefined,
      avatarUrl: avatarUrl || undefined,
      classId: currentUser.role === 'student' ? selectedClass : undefined,
      rollNumber: currentUser.role === 'student' ? rollNumber.trim() : undefined,
      assignedClasses: currentUser.role === 'teacher' ? assignedClasses : undefined,
      assignedSubjects: currentUser.role === 'teacher' ? assignedSubjects : undefined,
    };

    const updated = updateUser(currentUser.id, updates);
    if (updated) {
      onProfileUpdated(updated);
    } else {
      onProfileUpdated({ ...currentUser, ...updates });
    }

    setIsSaved(true);
    setTimeout(() => {
      setIsSaved(false);
      onClose();
    }, 900);
  };

  const isAdmin = checkIsAdmin(currentUser);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl border-2 border-[#003893] max-w-lg w-full shadow-2xl overflow-hidden my-8 animate-in fade-in zoom-in-95">
        {/* Header with Nepal flag theme */}
        <div className="gradient-nepal-flag text-white px-6 py-4 flex items-center justify-between border-b-2 border-[#DC143C]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full border-2 border-white/60 bg-white/10 flex items-center justify-center font-bold text-sm overflow-hidden">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <User className="w-5 h-5 text-white" />
              )}
            </div>
            <div>
              <h3 className="text-base font-extrabold tracking-tight">
                मेरो प्रोफाइल सम्पादन (Edit Profile)
              </h3>
              <p className="text-[11px] text-blue-100 flex items-center gap-1.5">
                <span>{currentUser.fullName}</span>
                <span className="bg-[#DC143C] text-white px-1.5 py-0.2 rounded text-[10px] font-bold">
                  {isAdmin ? 'मुख्य व्यवस्थापक' : currentUser.role === 'teacher' ? 'शिक्षक' : 'विद्यार्थी'}
                </span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Avatar Upload Section */}
          <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-[#003893] bg-slate-200 shrink-0 shadow">
              {avatarUrl ? (
                <img src={avatarUrl} alt="Avatar Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-500 font-bold text-lg bg-[#003893]/10 text-[#003893]">
                  {fullName.slice(0, 2) || 'AY'}
                </div>
              )}
            </div>

            <div className="flex-1">
              <label className="block text-xs font-bold text-slate-800 mb-1 flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-[#DC143C]" />
                <span>फोटो अपलोड गर्नुहोस् (Upload Profile Photo)</span>
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageFileChange}
                className="text-xs file:mr-2 file:py-1 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#003893] file:text-white hover:file:bg-[#002d75] cursor-pointer"
              />
              <p className="text-[10px] text-slate-500 mt-1">
                नेपाली झण्डा र विद्यालयको लोगो भएको वा आफ्नो स्पष्ट पासपोर्ट फोटो।
              </p>
            </div>
          </div>

          {/* Full Name & Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                पूरा नाम (Full Name)
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003893]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                मोबाइल वा इमेल (Contact)
              </label>
              <input
                type="text"
                required
                value={emailOrPhone}
                onChange={(e) => setEmailOrPhone(e.target.value)}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003893]"
              />
            </div>
          </div>

          {/* Password & IEMIS Code (Requested explicitly by user) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center justify-between">
                <span>पासवर्ड (Password)</span>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[10px] text-[#003893] font-bold flex items-center gap-1"
                >
                  {showPassword ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                  <span>{showPassword ? 'Hide' : 'Show'}</span>
                </button>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#003893]"
                />
              </div>
              <p className="text-[10px] text-slate-500 mt-0.5">
                एडमिन अडिट र पुनः लगइनका लागि सुरक्षित रूपमा भण्डार हुन्छ।
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1 flex items-center gap-1">
                <IdCard className="w-3.5 h-3.5 text-[#DC143C]" />
                <span>आईईएमआईएस कोड (IEMIS Code)</span>
              </label>
              <input
                type="text"
                value={iemisCode}
                onChange={(e) => setIemisCode(e.target.value)}
                placeholder={currentUser.role === 'teacher' ? 'उदा: T-MUSH-9844' : 'उदा: S-2081-1001'}
                className="w-full text-xs bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-800 font-mono focus:outline-none focus:ring-2 focus:ring-[#003893]"
              />
              <p className="text-[10px] text-slate-500 mt-0.5">
                शिक्षा मन्त्रालय/विद्यालयको आधिकारिक IEMIS विद्यार्थी वा शिक्षक परिचय पत्र कोड।
              </p>
            </div>
          </div>

          {/* Student Specific Fields */}
          {currentUser.role === 'student' && (
            <div className="grid grid-cols-2 gap-3 p-3 bg-blue-50/60 rounded-xl border border-blue-100">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  कक्षा (Class)
                </label>
                <select
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800"
                >
                  <option value="grade-10">कक्षा १० (Grade 10)</option>
                  <option value="grade-9">कक्षा ९ (Grade 9)</option>
                  <option value="grade-8">कक्षा ८ (Grade 8)</option>
                  <option value="grade-7">कक्षा ७ (Grade 7)</option>
                  <option value="grade-6">कक्षा ६ (Grade 6)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  रोल नम्बर (Roll Number)
                </label>
                <input
                  type="text"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  placeholder="उदा: १"
                  className="w-full text-xs bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800"
                />
              </div>
            </div>
          )}

          {/* Teacher Specific Fields: Assigned Classes and Subjects */}
          {(currentUser.role === 'teacher' || isAdmin) && (
            <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
                  <GraduationCap className="w-4 h-4 text-[#003893]" />
                  <span>पढाउने कक्षाहरू (Assigned Grades)</span>
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {AVAILABLE_CLASSES.map((cls) => {
                    const isChecked = assignedClasses.includes(cls.id);
                    return (
                      <button
                        type="button"
                        key={cls.id}
                        onClick={() => handleToggleClass(cls.id)}
                        className={`py-1.5 px-2 rounded-lg text-xs font-bold border transition-colors cursor-pointer text-center ${
                          isChecked
                            ? 'bg-[#003893] text-white border-[#003893]'
                            : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        Grade {cls.id.replace('grade-', '')}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-[#DC143C]" />
                  <span>पढाउने विषयहरू (Assigned Teaching Subjects)</span>
                </label>
                <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                  {AVAILABLE_TEACHER_SUBJECTS.map((sub) => {
                    const isChecked = assignedSubjects.includes(sub);
                    return (
                      <label
                        key={sub}
                        className={`flex items-center gap-2 p-2 rounded-lg text-xs border cursor-pointer transition-colors ${
                          isChecked
                            ? 'bg-[#FDF2F4] border-[#DC143C] text-slate-900 font-semibold'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleToggleSubject(sub)}
                          className="accent-[#DC143C] rounded"
                        />
                        <span>{sub}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-2.5 bg-[#003893] hover:bg-[#002d75] text-white font-bold text-xs rounded-xl transition-all shadow flex items-center justify-center gap-2 cursor-pointer"
            >
              {isSaved ? (
                <>
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  <span>सफलतापूर्वक परिवर्तन सुरक्षित गरियो!</span>
                </>
              ) : (
                <span>विवरण अद्यावधिक गर्नुहोस् (Save Profile Changes)</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
