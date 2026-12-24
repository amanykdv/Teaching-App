import React, { useState } from 'react';
import { UserProfile, PresentationDeck } from '../types';
import {
  getAllUsers,
  saveAllUsers,
  deleteUser,
  updateUser,
  checkIsAdmin,
  ADMIN_EMAIL,
} from '../services/userService';
import {
  Shield,
  Users,
  Eye,
  EyeOff,
  Trash2,
  CheckCircle,
  XCircle,
  Search,
  Key,
  IdCard,
  GraduationCap,
  BookOpen,
  X,
  Presentation,
  Filter,
  RefreshCw,
  UserCheck,
} from 'lucide-react';

interface AdminPanelModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserProfile;
  allDecks: Record<string, PresentationDeck[]>;
  onOpenAuthForSwitch?: () => void;
}

export const AdminPanelModal: React.FC<AdminPanelModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  allDecks,
}) => {
  const [users, setUsers] = useState<UserProfile[]>(() => getAllUsers());
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | 'teacher' | 'student'>('all');
  const [visiblePasswords, setVisiblePasswords] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<'users' | 'decks' | 'stats' | 'database'>('users');
  const [editingIemisId, setEditingIemisId] = useState<string | null>(null);
  const [editingIemisValue, setEditingIemisValue] = useState('');

  if (!isOpen) return null;

  const isAdmin = checkIsAdmin(currentUser);

  const togglePasswordVisibility = (userId: string) => {
    setVisiblePasswords((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  };

  const handleToggleVerification = (userId: string) => {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    const updated = updateUser(userId, { isVerified: !target.isVerified });
    if (updated) {
      setUsers(getAllUsers());
    }
  };

  const handleDeleteUser = (userId: string, name: string) => {
    if (userId === currentUser.id || userId === 'admin-aman-yadav') {
      alert('मुख्य व्यवस्थापक खाता हटाउन मिल्दैन।');
      return;
    }
    if (window.confirm(`के तपाईं निश्चित हुनुहुन्छ? "${name}" को खाता हटाइनेछ।`)) {
      deleteUser(userId);
      setUsers(getAllUsers());
    }
  };

  const handleSaveIemis = (userId: string) => {
    updateUser(userId, { iemisCode: editingIemisValue.trim() || undefined });
    setUsers(getAllUsers());
    setEditingIemisId(null);
  };

  // Filtered users
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.emailOrPhone.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.iemisCode && u.iemisCode.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  // Calculate statistics
  const totalTeachers = users.filter((u) => u.role === 'teacher' || u.role === 'admin').length;
  const totalStudents = users.filter((u) => u.role === 'student').length;
  const totalWithIemis = users.filter((u) => u.iemisCode && u.iemisCode.trim().length > 0).length;

  // Flatten decks for deck audit
  const allDecksList: PresentationDeck[] = Object.values(allDecks).flat();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-3 sm:p-5 overflow-y-auto">
      <div className="bg-white rounded-2xl border-2 border-[#003893] max-w-5xl w-full shadow-2xl overflow-hidden my-6 flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95">
        {/* Top Header with Nepal Flag Theme */}
        <div className="gradient-nepal-flag text-white px-6 py-4 flex items-center justify-between border-b-2 border-[#DC143C]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white text-[#003893] flex items-center justify-center font-black text-base shadow">
              <Shield className="w-6 h-6 text-[#DC143C]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-extrabold tracking-tight">
                  प्रशासकीय ब्याकइन्ड नियन्त्रण कक्ष (Admin Control & User Audit)
                </h3>
                <span className="bg-[#DC143C] text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                  अमन यादव मास्टर
                </span>
              </div>
              <p className="text-xs text-blue-100">
                सबै शिक्षक, विद्यार्थी, IEMIS कोड, पासवर्ड र स्लाइड सम्पादन अधिकारहरूको आधिकारिक व्यवस्थापन
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Overview Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 bg-slate-50 border-b border-slate-200">
          <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase">कुल दर्ता प्रयोगकर्ता</span>
            <div className="text-xl font-extrabold text-[#003893] mt-0.5">{users.length}</div>
          </div>
          <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase">शिक्षकहरू (Teachers)</span>
            <div className="text-xl font-extrabold text-[#DC143C] mt-0.5">{totalTeachers}</div>
          </div>
          <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase">विद्यार्थीहरू (Students)</span>
            <div className="text-xl font-extrabold text-indigo-600 mt-0.5">{totalStudents}</div>
          </div>
          <div className="p-3 bg-white rounded-xl border border-slate-200 shadow-sm">
            <span className="text-[11px] font-bold text-slate-500 uppercase">IEMIS दर्ता संख्या</span>
            <div className="text-xl font-extrabold text-emerald-600 mt-0.5">{totalWithIemis}</div>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 px-6 pt-3 border-b border-slate-200 bg-white">
          <button
            onClick={() => setActiveTab('users')}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === 'users'
                ? 'border-[#003893] text-[#003893]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>प्रयोगकर्ता तथा पासवर्ड अडिट ({filteredUsers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('database')}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === 'database'
                ? 'border-emerald-600 text-emerald-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <IdCard className="w-4 h-4" />
            <span>डेटाबेस पोर्टल (Full Roster & DB)</span>
          </button>

          <button
            onClick={() => setActiveTab('decks')}
            className={`py-2.5 px-4 text-xs font-bold border-b-2 flex items-center gap-2 cursor-pointer transition-colors ${
              activeTab === 'decks'
                ? 'border-[#DC143C] text-[#DC143C]'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Presentation className="w-4 h-4" />
            <span>स्लाइड डेक तथा लेखक अनुमति ({allDecksList.length})</span>
          </button>
        </div>

        {/* Search & Filter Bar */}
        {activeTab === 'users' && (
          <div className="p-4 bg-slate-50/80 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="relative w-full sm:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="नाम, इमेल वा IEMIS कोड खोज्नुहोस्..."
                className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#003893]"
              />
            </div>

            <div className="flex items-center gap-2 self-end sm:self-auto">
              <span className="text-xs text-slate-500 font-semibold flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> भूमिका:
              </span>
              <button
                onClick={() => setRoleFilter('all')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg cursor-pointer ${
                  roleFilter === 'all'
                    ? 'bg-[#003893] text-white'
                    : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-100'
                }`}
              >
                सबै ({users.length})
              </button>
              <button
                onClick={() => setRoleFilter('teacher')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg cursor-pointer ${
                  roleFilter === 'teacher'
                    ? 'bg-[#DC143C] text-white'
                    : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-100'
                }`}
              >
                शिक्षक ({totalTeachers})
              </button>
              <button
                onClick={() => setRoleFilter('student')}
                className={`px-2.5 py-1 text-xs font-bold rounded-lg cursor-pointer ${
                  roleFilter === 'student'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-slate-600 border border-slate-300 hover:bg-slate-100'
                }`}
              >
                विद्यार्थी ({totalStudents})
              </button>
            </div>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {activeTab === 'users' && (
            <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold">
                    <th className="py-3 px-3">प्रयोगकर्ता (User)</th>
                    <th className="py-3 px-3">भूमिका (Role)</th>
                    <th className="py-3 px-3">सम्पर्क (Contact)</th>
                    <th className="py-3 px-3 bg-amber-50/60 text-amber-900">
                      पासवर्ड अडिट (Password Audit)
                    </th>
                    <th className="py-3 px-3">आईईएमआईएस (IEMIS Code)</th>
                    <th className="py-3 px-3">कक्षा / विषय (Classes/Subjects)</th>
                    <th className="py-3 px-3 text-center">प्रमाणीकरण (Status)</th>
                    <th className="py-3 px-3 text-right">कार्य (Action)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredUsers.map((user) => {
                    const isVisible = !!visiblePasswords[user.id];
                    const isUserAdmin = checkIsAdmin(user);

                    return (
                      <tr key={user.id} className="hover:bg-slate-50/80 transition-colors">
                        {/* User Name & Avatar */}
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full overflow-hidden border border-slate-300 bg-slate-200 shrink-0">
                              {user.avatarUrl ? (
                                <img src={user.avatarUrl} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center font-bold text-slate-600 text-xs">
                                  {user.fullName.slice(0, 1)}
                                </div>
                              )}
                            </div>
                            <div>
                              <div className="font-bold text-slate-900">{user.fullName}</div>
                              <div className="text-[10px] text-slate-400">ID: {user.id.slice(0, 14)}</div>
                            </div>
                          </div>
                        </td>

                        {/* Role */}
                        <td className="py-3 px-3 whitespace-nowrap">
                          {isUserAdmin ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#DC143C] text-white">
                              मुख्य व्यवस्थापक (Admin)
                            </span>
                          ) : user.role === 'teacher' ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#003893] text-white">
                              शिक्षक (Teacher)
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-100 text-blue-800">
                              विद्यार्थी (Student)
                            </span>
                          )}
                        </td>

                        {/* Contact */}
                        <td className="py-3 px-3 font-mono text-[11px] text-slate-700 whitespace-nowrap">
                          {user.emailOrPhone}
                        </td>

                        {/* Password Audit (Explicitly requested by user) */}
                        <td className="py-3 px-3 whitespace-nowrap bg-amber-50/40 font-mono">
                          <div className="flex items-center gap-1.5">
                            <span className="font-bold text-slate-900 bg-white px-2 py-1 rounded border border-amber-200 text-xs">
                              {isVisible ? user.password || 'nepal#123' : '••••••••'}
                            </span>
                            <button
                              type="button"
                              onClick={() => togglePasswordVisibility(user.id)}
                              className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-amber-100 transition-colors cursor-pointer"
                              title={isVisible ? 'Hide password' : 'View password'}
                            >
                              {isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </td>

                        {/* IEMIS Code with edit */}
                        <td className="py-3 px-3 whitespace-nowrap">
                          {editingIemisId === user.id ? (
                            <div className="flex items-center gap-1">
                              <input
                                type="text"
                                value={editingIemisValue}
                                onChange={(e) => setEditingIemisValue(e.target.value)}
                                className="w-24 text-[11px] font-mono border border-[#003893] rounded px-1.5 py-0.5"
                                autoFocus
                              />
                              <button
                                onClick={() => handleSaveIemis(user.id)}
                                className="text-[10px] bg-emerald-600 text-white px-1.5 py-0.5 rounded font-bold"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => setEditingIemisId(null)}
                                className="text-[10px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`font-mono text-[11px] px-2 py-0.5 rounded font-semibold ${
                                  user.iemisCode
                                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                    : 'text-slate-400 italic'
                                }`}
                              >
                                {user.iemisCode || 'उल्लेख छैन'}
                              </span>
                              <button
                                onClick={() => {
                                  setEditingIemisId(user.id);
                                  setEditingIemisValue(user.iemisCode || '');
                                }}
                                className="text-[10px] text-blue-600 hover:underline"
                                title="Edit IEMIS Code"
                              >
                                फेर्नुहोस्
                              </button>
                            </div>
                          )}
                        </td>

                        {/* Class / Subject */}
                        <td className="py-3 px-3 text-[11px] text-slate-600 max-w-[200px] truncate">
                          {user.role === 'teacher' || isUserAdmin ? (
                            <div>
                              <span className="font-semibold text-slate-800">
                                {user.assignedClasses?.join(', ') || 'सबै कक्षा'}
                              </span>
                              <div className="text-[10px] text-slate-500 truncate">
                                {user.assignedSubjects?.join(', ') || 'विज्ञान तथा प्रविधि'}
                              </div>
                            </div>
                          ) : (
                            <div>
                              <span>{user.classId || 'कक्षा १०'}</span>
                              {user.rollNumber && (
                                <span className="ml-1 text-slate-400 font-mono">(रोल: {user.rollNumber})</span>
                              )}
                            </div>
                          )}
                        </td>

                        {/* Status Toggle */}
                        <td className="py-3 px-3 text-center whitespace-nowrap">
                          <button
                            onClick={() => handleToggleVerification(user.id)}
                            className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full transition-colors cursor-pointer ${
                              user.isVerified
                                ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                                : 'bg-amber-100 text-amber-800 hover:bg-amber-200'
                            }`}
                            title="Click to toggle verification status"
                          >
                            {user.isVerified ? (
                              <>
                                <CheckCircle className="w-3 h-3 text-emerald-600" />
                                <span>प्रमाणित</span>
                              </>
                            ) : (
                              <>
                                <XCircle className="w-3 h-3 text-amber-600" />
                                <span>अपेक्षित</span>
                              </>
                            )}
                          </button>
                        </td>

                        {/* Action: Delete */}
                        <td className="py-3 px-3 text-right whitespace-nowrap">
                          {!isUserAdmin && (
                            <button
                              onClick={() => handleDeleteUser(user.id, user.fullName)}
                              className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              title="Delete user"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* DATABASE TAB: Full listing of users with User ID, IEMIS code, Email/Phone, Password, Role */}
          {activeTab === 'database' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
                <div>
                  <span className="font-extrabold block text-sm">कक्षा र प्रयोगकर्ता डेटाबेस पोर्टल (Complete User Database)</span>
                  <span>प्रणालीमा दर्ता भएका सबै विद्यार्थी र शिक्षकहरूको पूर्ण विवरण, युजर आईडी, IEMIS कोड, इमेल/मोबाइल र पासवर्ड लिस्टिङ।</span>
                </div>
                <span className="bg-emerald-600 text-white font-mono font-bold px-3 py-1 rounded-lg text-xs">
                  Total Records: {users.length}
                </span>
              </div>

              <div className="overflow-x-auto rounded-xl border border-slate-200 shadow-sm">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 border-b border-slate-200 text-slate-700 font-bold">
                      <th className="py-3 px-3">क्र.सं. (No.)</th>
                      <th className="py-3 px-3">पूरा नाम (Full Name)</th>
                      <th className="py-3 px-3">भूमिका (Role)</th>
                      <th className="py-3 px-3">IEMIS कोड</th>
                      <th className="py-3 px-3">इमेल वा मोबाइल नम्बर</th>
                      <th className="py-3 px-3 bg-amber-50">पासवर्ड (Password)</th>
                      <th className="py-3 px-3">कक्षा / विवरण</th>
                      <th className="py-3 px-3 text-right">युजर आईडी (UID)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {users.map((u, idx) => (
                      <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                        <td className="py-2.5 px-3 font-mono font-bold text-slate-400">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{u.fullName}</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              u.role === 'admin'
                                ? 'bg-[#DC143C] text-white'
                                : u.role === 'teacher'
                                ? 'bg-[#003893] text-white'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {u.role === 'admin' ? 'मुख्य व्यवस्थापक' : u.role === 'teacher' ? 'शिक्षक' : 'विद्यार्थी'}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-semibold text-emerald-700">
                          {u.iemisCode || '—'}
                        </td>
                        <td className="py-2.5 px-3 font-mono text-slate-700">{u.emailOrPhone}</td>
                        <td className="py-2.5 px-3 font-mono bg-amber-50/50 font-bold text-amber-900">
                          {u.password || 'nepal#123'}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 text-[11px]">
                          {u.role === 'student'
                            ? `कक्षा ${u.classId?.replace('grade-', '') || '१०'} (रोल: ${u.rollNumber || '१'})`
                            : u.assignedClasses?.join(', ') || 'सबै कक्षा'}
                        </td>
                        <td className="py-2.5 px-3 text-right font-mono text-[10px] text-slate-400">
                          {u.id}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Decks Tab: Ownership & Edit Permissions */}
          {activeTab === 'decks' && (
            <div className="space-y-4">
              <div className="p-3 bg-blue-50/70 rounded-xl border border-blue-200 text-xs text-slate-700">
                <span className="font-bold text-[#003893] block">स्लाइड डेक सम्पादन तथा अधिकार नियम:</span>
                १. मुख्य व्यवस्थापक (श्री अमन यादव) ले सबै कक्षा र जुनसुकै शिक्षकका स्लाइडहरू सम्पादन गर्न सक्नुहुन्छ। <br />
                २. शिक्षकहरूले केवल आफ्नै नाममा रहेका स्लाइडहरू मात्र सम्पादन गर्न सक्नुहुन्छ। अन्य शिक्षक वा एडमिनका स्लाइडहरू केवल भ्यु/प्रेजेन्ट गर्न मात्र पाइन्छ।
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {allDecksList.map((deck) => {
                  const isAmanDeck =
                    !deck.authorEmail ||
                    deck.authorEmail === ADMIN_EMAIL ||
                    deck.authorRole === 'admin';

                  return (
                    <div
                      key={deck.id}
                      className="p-4 rounded-xl border border-slate-200 bg-white hover:border-[#003893] shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-[11px] mb-1">
                          <span className="font-mono bg-slate-100 px-2 py-0.5 rounded text-slate-600 font-bold">
                            {deck.classId}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              isAmanDeck
                                ? 'bg-[#DC143C] text-white'
                                : 'bg-[#003893] text-white'
                            }`}
                          >
                            {isAmanDeck ? 'एडमिन सिर्जना' : 'शिक्षक सिर्जना'}
                          </span>
                        </div>

                        <h4 className="font-bold text-slate-900 text-xs mt-1">{deck.titleNepali}</h4>
                        <p className="text-[11px] text-slate-500 line-clamp-1">{deck.title}</p>

                        <div className="mt-2.5 p-2 rounded-lg bg-slate-50 border border-slate-100 text-[11px] text-slate-600 space-y-0.5">
                          <div>
                            <strong>लेखक (Author):</strong> {deck.authorName || 'श्री अमन यादव (विज्ञान शिक्षक)'}
                          </div>
                          <div>
                            <strong>विषय:</strong> {deck.subject}
                          </div>
                          <div>
                            <strong>स्लाइड संख्या:</strong> {deck.slideCount} Slides (PDF Pages: {deck.pageCount})
                          </div>
                        </div>
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                        <span className="text-emerald-700 font-semibold flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>एडमिन सम्पादन उपलब्ध</span>
                        </span>
                        <span className="text-slate-400 font-mono">{deck.dateCreated}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500">
          <span>श्री राष्ट्रिय माध्यमिक विद्यालय मुसहरनिया · केन्द्रीय शैक्षिक डाटाबेस</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-lg transition-colors cursor-pointer"
          >
            बन्द गर्नुहोस् (Close Panel)
          </button>
        </div>
      </div>
    </div>
  );
};
