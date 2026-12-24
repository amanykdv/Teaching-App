import test from 'node:test';
import assert from 'node:assert';
import {
  checkIsAdmin,
  canUserEditDeck,
  loginUser,
  loginOrRegisterWithGoogle,
  registerUser,
  verifyAdminPassword,
  ADMIN_EMAIL,
  ADMIN_PHONE,
} from './userService.ts';
import { UserProfile } from '../types.ts';

test('checkIsAdmin identifies Aman Yadav via email, phone, or admin role', () => {
  const adminProfile: UserProfile = {
    id: 'u-1',
    role: 'admin',
    fullName: 'श्री अमन यादव',
    emailOrPhone: 'amanydv.k@gmail.com',
    isVerified: true,
  };
  assert.strictEqual(checkIsAdmin(adminProfile), true);

  const phoneProfile: UserProfile = {
    id: 'u-2',
    role: 'teacher',
    fullName: 'अमन सर',
    emailOrPhone: '9844050506',
    isVerified: true,
  };
  assert.strictEqual(checkIsAdmin(phoneProfile), true);

  const otherTeacher: UserProfile = {
    id: 'u-3',
    role: 'teacher',
    fullName: 'राम शरण श्रेष्ठ',
    emailOrPhone: 'ram.shrestha@gmail.com',
    isVerified: true,
  };
  assert.strictEqual(checkIsAdmin(otherTeacher), false);

  const student: UserProfile = {
    id: 'u-4',
    role: 'student',
    fullName: 'पूजा यादव',
    emailOrPhone: '9844112233',
    isVerified: true,
  };
  assert.strictEqual(checkIsAdmin(student), false);
});

test('canUserEditDeck grants edit rights only to deck author or admin', () => {
  const adminProfile: UserProfile = {
    id: 'admin-aman-yadav',
    role: 'admin',
    fullName: 'श्री अमन यादव',
    emailOrPhone: 'amanydv.k@gmail.com',
    isVerified: true,
  };

  const teacherRam: UserProfile = {
    id: 'teacher-ram',
    role: 'teacher',
    fullName: 'राम शरण श्रेष्ठ',
    emailOrPhone: 'ram.shrestha@gmail.com',
    isVerified: true,
  };

  const teacherSarita: UserProfile = {
    id: 'teacher-sarita',
    role: 'teacher',
    fullName: 'सरिता अधिकारी',
    emailOrPhone: 'sarita@health.np',
    isVerified: true,
  };

  const student: UserProfile = {
    id: 'student-1',
    role: 'student',
    fullName: 'विशाल पण्डित',
    emailOrPhone: 'bishal@gmail.com',
    isVerified: true,
  };

  const amanDeck = {
    authorId: 'admin-aman-yadav',
    authorEmail: 'amanydv.k@gmail.com',
    authorRole: 'admin',
  };

  const ramDeck = {
    authorId: 'teacher-ram',
    authorEmail: 'ram.shrestha@gmail.com',
    authorRole: 'teacher',
  };

  // 1. Admin can edit both decks
  assert.strictEqual(canUserEditDeck(adminProfile, amanDeck), true);
  assert.strictEqual(canUserEditDeck(adminProfile, ramDeck), true);

  // 2. Teacher Ram can edit his own deck, but NOT Aman deck
  assert.strictEqual(canUserEditDeck(teacherRam, ramDeck), true);
  assert.strictEqual(canUserEditDeck(teacherRam, amanDeck), false);

  // 3. Teacher Sarita cannot edit Ram deck or Aman deck
  assert.strictEqual(canUserEditDeck(teacherSarita, ramDeck), false);
  assert.strictEqual(canUserEditDeck(teacherSarita, amanDeck), false);

  // 4. Students and Guests can NEVER edit decks
  assert.strictEqual(canUserEditDeck(student, ramDeck), false);
  assert.strictEqual(canUserEditDeck(student, amanDeck), false);
  assert.strictEqual(canUserEditDeck(null, ramDeck), false);
});

test('admin login strictly rejects empty or wrong password', () => {
  assert.strictEqual(loginUser(ADMIN_EMAIL, '').success, false);
  assert.strictEqual(loginUser(ADMIN_PHONE, 'wrongpass').success, false);
  assert.strictEqual(verifyAdminPassword(''), false);
  assert.strictEqual(verifyAdminPassword('wrong'), false);
  assert.strictEqual(loginUser(ADMIN_EMAIL, 'adminAMAN').success, true);
  assert.strictEqual(verifyAdminPassword('adminAMAN'), true);

  assert.throws(() => {
    loginOrRegisterWithGoogle({
      email: ADMIN_EMAIL,
      fullName: 'श्री अमन यादव',
      role: 'teacher',
    });
  });

  assert.throws(() => {
    registerUser({
      fullName: 'Fake Admin',
      emailOrPhone: ADMIN_EMAIL,
      password: 'hacked',
      role: 'teacher',
    });
  });
});
