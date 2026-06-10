import { initializeApp } from "firebase/app";
import { 
    createUserWithEmailAndPassword, 
    getAuth, 
    signInWithEmailAndPassword,
    signOut} from "firebase/auth";
import { 
    addDoc, 
    collection, 
    getFirestore} from "firebase/firestore";
import { toast } from "react-toastify";


const firebaseConfig = {
  apiKey: import.meta.env.VITE_API_KEY,
  authDomain: import.meta.env.VITE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_APP_ID
};

// Initialize Firebase safely (avoid crashing when env vars are missing)
const missingVars = [];
if (!import.meta.env.VITE_API_KEY) missingVars.push('VITE_API_KEY');
if (!import.meta.env.VITE_AUTH_DOMAIN) missingVars.push('VITE_AUTH_DOMAIN');
if (!import.meta.env.VITE_PROJECT_ID) missingVars.push('VITE_PROJECT_ID');
if (!import.meta.env.VITE_STORAGE_BUCKET) missingVars.push('VITE_STORAGE_BUCKET');
if (!import.meta.env.VITE_MESSAGING_SENDER_ID) missingVars.push('VITE_MESSAGING_SENDER_ID');
if (!import.meta.env.VITE_APP_ID) missingVars.push('VITE_APP_ID');

let app;
if (missingVars.length > 0) {
  console.warn('Firebase not initialized. Missing env vars:', missingVars.join(', '));
} else {
  try {
    app = initializeApp(firebaseConfig);
  } catch (err) {
    console.error('Firebase initialization error:', err);
  }
}

const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;

const signup = async (name, email, password) => {
    if (!auth || !db) {
        toast.error('Signup unavailable: Firebase not configured');
        return;
    }
    try {
        const res = await createUserWithEmailAndPassword(auth, email, password);
        const user = res.user;
        await addDoc(collection(db, "users"), {
            uid: user.uid,
            name,
            authProvider: "local",
            email,
        });
    }catch (error) {
        console.log(error);
        toast.error(error.code ? error.code.split('/')[1].split('-').join(' ') : 'Signup failed'); 
    }
}

const login = async (email, password) => {
    if (!auth) {
        toast.error('Login unavailable: Firebase not configured');
        return;
    }
    try {
       await signInWithEmailAndPassword(auth, email, password);
    }catch (error) {
        console.log(error);
        toast.error(error.code ? error.code.split('/')[1].split('-').join(' ') : 'Login failed'); 
    } 
}

const logout = ()=>{
    if (!auth) return;
    signOut(auth);
}

export{auth, db, login,signup, logout };