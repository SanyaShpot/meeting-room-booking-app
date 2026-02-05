import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut as firebaseSignOut,
    updateProfile,
    User as FirebaseUser,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { User } from '@/types';

export async function signUp(
    email: string,
    password: string,
    displayName: string
): Promise<User> {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    await updateProfile(firebaseUser, { displayName });

    const userData: Omit<User, 'uid'> = {
        email: firebaseUser.email!,
        displayName,
        createdAt: new Date(),
    };

    await setDoc(doc(db, 'users', firebaseUser.uid), {
        ...userData,
        createdAt: serverTimestamp(),
    });

    return {
        uid: firebaseUser.uid,
        ...userData,
    };
}

export async function signIn(email: string, password: string): Promise<User> {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const firebaseUser = userCredential.user;

    const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));

    if (userDoc.exists()) {
        const data = userDoc.data();
        return {
            uid: firebaseUser.uid,
            email: data.email,
            displayName: data.displayName,
            createdAt: data.createdAt?.toDate() || new Date(),
        };
    }

    return {
        uid: firebaseUser.uid,
        email: firebaseUser.email!,
        displayName: firebaseUser.displayName || 'User',
        createdAt: new Date(),
    };
}

export async function signOut(): Promise<void> {
    await firebaseSignOut(auth);
}

export function getCurrentUser(): FirebaseUser | null {
    return auth.currentUser;
}


