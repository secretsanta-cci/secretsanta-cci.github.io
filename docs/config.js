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
export const eventInfo = { budget: '30 AZN', date: 'OneTeam günü · 19.12.2026', dayISO: '2026-12-19' };

// Names shown spinning on the reveal drum (public list; says nothing about who gives to whom).
export const participants = ["Zöhrab Əkbərov", "Natəvan Babayeva", "Zarina Seyidova", "Aytən Rzayeva", "Kamal Muradov", "Hamlet Qarayev", "Aygül Babazadə", "Toğrul Vəliyev", "Rüfət Rzayev", "Lalə İsayeva", "Sadıq Məmmədov", "Gülen İbrahimzadə", "Ayla Quliyeva", "Fatimə Balakişiyeva", "Türkan Manaflı", "Gülay Əliyeva", "Solmaz Muradlı", "Aybəniz Kazımova", "Ləman Mustafayeva", "Şəbnəm Əhmədova", "Aydan Məmmədova", "Tünzalə Teymurlu", "Cavanşir Quliyev", "Fatimə Şammədzadə", "Anar Məlikov", "Anar Rəcəbli", "Xəyalə Tağızadə", "Oruc Əkbərov", "Aidə İbadova", "Nəcibə Məmmədova", "Fatimə Mahmudzadə"];
