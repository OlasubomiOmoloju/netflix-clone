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
  apiKey: "AIzaSyAGYt1WV0MhSvNfTYLr0ycRMi0K39pMPVA",
  authDomain: "netflix-clone-d6e61.firebaseapp.com",
  projectId: "netflix-clone-d6e61",
  storageBucket: "netflix-clone-d6e61.firebasestorage.app",
  messagingSenderId: "296632042043",
  appId: "1:296632042043:web:ad90ade1066b5be987521e"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const signup = async (name, email, password) => {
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
        toast.error(error.code.split('/')[1].split('-').join(' ')); 
    }
}

const login = async (email, password) => {
    try {
       await signInWithEmailAndPassword(auth, email, password);
    }catch (error) {
        console.log(error);
        toast.error(error.code.split('/')[1].split('-').join(' ')); 
    } 
}

const logout = ()=>{
    signOut(auth);
}

export{auth, db, login,signup, logout };