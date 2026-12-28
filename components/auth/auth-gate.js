import { studentAuth, studentDb } from '../../assets/js/firebase-client.js';
import {
  onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  signInWithPopup, GoogleAuthProvider, sendPasswordResetEmail, updateProfile
} from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js';
import { ref, get, set, update } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js';

const $ = id => document.getElementById(id);
const provider = new GoogleAuthProvider();
let authObserver = null;
let firstAuthResolution = null;
const authReady = new Promise(resolve => { firstAuthResolution = resolve; });

function status(message, type='') {
  const el = $('deAuthStatus'); if (!el) return;
  el.textContent = message || '';
  el.className = 'de-auth-status' + (type ? ' ' + type : '');
}
function showMode(mode) {
  const login = mode === 'login';
  $('deAuthLoginForm').hidden = !login;
  $('deAuthRegisterForm').hidden = login;
  $('deAuthShowLogin').classList.toggle('active', login);
  $('deAuthShowRegister').classList.toggle('active', !login);
  $('deAuthTitle').textContent = login ? 'Student Login' : 'Create Student Account';
  status('');
}
function revealGate() {
  const gate = $('deAuthGate'); if (!gate) return;
  gate.classList.add('is-visible');
  gate.setAttribute('aria-hidden', 'false');
  document.body.classList.add('de-auth-blocked');
  document.body.style.overflow = 'hidden';
}
function dismissGate(user) {
  const gate = $('deAuthGate');
  if (gate) { gate.classList.remove('is-visible'); gate.setAttribute('aria-hidden', 'true'); }
  document.body.classList.remove('de-auth-blocked','de-site-booting');
  document.body.style.overflow = '';
  window.DEStudentUser = user;
  window.dispatchEvent(new CustomEvent('de:auth-ready', {detail:{user}}));
}
async function ensureStudentProfile(user, extra={}) {
  const profileRef = ref(studentDb, `users/${user.uid}`);
  const snapshot = await get(profileRef);
  const existing = snapshot.exists() ? (snapshot.val() || {}) : {};
  const profile = {
    name: String(extra.name || existing.name || existing.fullName || user.displayName || 'Student').slice(0,80),
    fullName: String(extra.name || existing.fullName || existing.name || user.displayName || 'Student').slice(0,80),
    email: String(user.email || existing.email || '').toLowerCase(),
    mobile: String(extra.mobile || existing.mobile || existing.phone || ''),
    branch: String(extra.branch || existing.branch || ''),
    uid: user.uid,
    ...(existing.createdAt ? {} : {createdAt: Date.now()})
  };
  if (!snapshot.exists()) await set(profileRef, profile);
  else if (extra.name || extra.mobile || extra.branch || !existing.email) await update(profileRef, profile);
}

export async function bootAuthGate() {
  if (authObserver) return authReady;
  $('deAuthShowLogin')?.addEventListener('click', () => showMode('login'));
  $('deAuthShowRegister')?.addEventListener('click', () => showMode('register'));
  // This gate intentionally has no close/cancel action and ignores Escape.
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && $('deAuthGate')?.classList.contains('is-visible')) { event.preventDefault(); event.stopImmediatePropagation(); } }, true);

  $('deAuthLoginForm')?.addEventListener('submit', async event => {
    event.preventDefault();
    const button = $('deAuthLoginSubmit');
    const email = String($('deAuthLoginEmail')?.value || '').trim().toLowerCase();
    const password = String($('deAuthLoginPassword')?.value || '');
    button.disabled = true; button.textContent = 'Signing in…'; status('Checking your student account…');
    try {
      const credential = await signInWithEmailAndPassword(studentAuth, email, password);
      try { await ensureStudentProfile(credential.user); }
      catch (profileError) { console.warn('[DE website] Profile sync skipped:', profileError); }
      status('Login successful. Opening website…', 'success');
    } catch (error) {
      status(error?.code === 'auth/invalid-credential' || error?.code === 'auth/user-not-found'
        ? 'Email or password is incorrect. Create an account or try again.'
        : (error?.message || 'Could not sign in. Please try again.'), 'error');
    } finally { button.disabled = false; button.innerHTML = '<i class="fa-solid fa-lock"></i> Sign In'; }
  });

  $('deAuthRegisterForm')?.addEventListener('submit', async event => {
    event.preventDefault();
    const button = $('deAuthRegisterSubmit');
    const name = String($('deAuthName')?.value || '').trim();
    const mobile = String($('deAuthMobile')?.value || '').replace(/\D/g,'');
    const email = String($('deAuthRegisterEmail')?.value || '').trim().toLowerCase();
    const password = String($('deAuthRegisterPassword')?.value || '');
    if (name.length < 2) { status('Please enter your full name.', 'error'); return; }
    if (!/^[6-9][0-9]{9}$/.test(mobile)) { status('Enter a valid 10-digit Indian mobile number.', 'error'); return; }
    if (password.length < 6) { status('Password must contain at least 6 characters.', 'error'); return; }
    button.disabled = true; button.textContent = 'Creating account…'; status('Creating your student account…');
    try {
      const credential = await createUserWithEmailAndPassword(studentAuth, email, password);
      try { await updateProfile(credential.user, {displayName:name}); } catch (_) {}
      await ensureStudentProfile(credential.user, {name, mobile});
      status('Account created successfully. Opening website…', 'success');
    } catch (error) {
      const code = String(error?.code || '');
      status(code === 'auth/email-already-in-use' ? 'This email already has an account. Please Login.'
        : code === 'auth/weak-password' ? 'Choose a stronger password (at least 6 characters).'
        : (error?.message || 'Could not create account. Please try again.'), 'error');
    } finally { button.disabled = false; button.innerHTML = '<i class="fa-solid fa-user-plus"></i> Create Account & Continue'; }
  });

  $('deAuthGoogle')?.addEventListener('click', async () => {
    const button = $('deAuthGoogle'); button.disabled = true; button.textContent = 'Connecting to Google…'; status('Opening Google sign-in…');
    try {
      const result = await signInWithPopup(studentAuth, provider);
      try { await ensureStudentProfile(result.user); } catch (profileError) { console.warn('[DE website] Google profile sync skipped:', profileError); }
      status('Google sign-in successful. Opening website…', 'success');
    } catch (error) { status(error?.message || 'Google sign-in failed. Please try again.', 'error'); }
    finally { button.disabled = false; button.innerHTML = '<i class="fa-brands fa-google"></i> Continue with Google'; }
  });

  $('deAuthForgot')?.addEventListener('click', async () => {
    const email = String($('deAuthLoginEmail')?.value || '').trim().toLowerCase();
    if (!email) { status('Enter your email above, then choose Forgot password.', 'error'); return; }
    try { await sendPasswordResetEmail(studentAuth, email); status('Password reset link sent. Check your email inbox and Spam folder.', 'success'); }
    catch (error) { status(error?.message || 'Could not send password reset email.', 'error'); }
  });

  authObserver = onAuthStateChanged(studentAuth, async user => {
    if (user) {
      try { await ensureStudentProfile(user); } catch (e) { console.warn('[DE website] Existing profile read/sync:', e); }
      dismissGate(user);
    } else {
      window.DEStudentUser = null;
      revealGate();
    }
    if (firstAuthResolution) { firstAuthResolution(user || null); firstAuthResolution = null; }
  }, error => {
    console.error('[DE website auth]', error);
    revealGate(); status('Could not connect to student authentication. Check your internet and retry.', 'error');
    if (firstAuthResolution) { firstAuthResolution(null); firstAuthResolution = null; }
  });
  return authReady;
}

export function getWebsiteStudentAuth() { return studentAuth; }
export async function websiteLogout() { await import('https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js').then(m => m.signOut(studentAuth)); }
