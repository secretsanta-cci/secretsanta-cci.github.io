// Firebase web config. Public by design (not a secret); access is enforced by Firestore rules.
export const firebaseConfig = {
  apiKey: 'AIzaSyAXFq-YLuVl0aFVnFxN2XPEjLq_73D1qDU',
  authDomain: 'cci-santa.firebaseapp.com',
  projectId: 'cci-santa',
  storageBucket: 'cci-santa.firebasestorage.app',
  messagingSenderId: '203490304313',
  appId: '1:203490304313:web:993865493b40645ce988e8',
};

// Shown to everyone; overrides what was set at draw time. Not secret.
export const eventInfo = { budget: '20 AZN', date: 'OneTeam günü · 19.12.2026', dayISO: '2026-12-19' };
