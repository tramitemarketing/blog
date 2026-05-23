import { initializeApp, getApps } from 'firebase/app'

const firebaseConfig = {
  apiKey: 'AIzaSyAkjnYOzExMimuWCrpT21TxLf0ZWrSrxvg',
  authDomain: 'blog-1e9d6.firebaseapp.com',
  projectId: 'blog-1e9d6',
  storageBucket: 'blog-1e9d6.firebasestorage.app',
  messagingSenderId: '552197427962',
  appId: '1:552197427962:web:2d9f60e79268d90db66f43',
}

export const firebaseApp =
  getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0]
