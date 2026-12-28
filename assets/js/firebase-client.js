import { initializeApp, getApps } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js';
import { getAuth } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js';
import { getDatabase } from 'https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js';

export const STUDENT_FIREBASE_CONFIG = {
  apiKey: 'AIzaSyCxe9H7zSxJQzgM8bN_UAdOnDHr5myH6CQ',
  authDomain: 'diploma-app-9a378.firebaseapp.com',
  databaseURL: 'https://diploma-app-9a378-default-rtdb.firebaseio.com',
  projectId: 'diploma-app-9a378',
  storageBucket: 'diploma-app-9a378.firebasestorage.app',
  messagingSenderId: '160233059797',
  appId: '1:160233059797:web:be38130ed64f8bd0afb95c'
};

export const studentApp = getApps().find(app => app.options?.projectId === STUDENT_FIREBASE_CONFIG.projectId)
  || initializeApp(STUDENT_FIREBASE_CONFIG, 'deLandingStudent');
export const studentAuth = getAuth(studentApp);
export const studentDb = getDatabase(studentApp);
