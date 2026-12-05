import { User, signInWithPopup, signOut } from "firebase/auth"
import { doc, getDoc, setDoc } from "firebase/firestore"

import { logError, logWarn } from "../shared/utils/logger"

import { friendlySignInError } from "./auth-errors"
import { auth, db, googleProvider } from "./firebase"

export { friendlySignInError }

export async function signInWithGoogle(): Promise<User> {
  let user: User
  try {
    const result = await signInWithPopup(auth, googleProvider)
    user = result.user
  } catch (err) {
    logError("Sign in failed:", err)
    throw err
  }

  await upsertUserProfile(user)
  return user
}

async function upsertUserProfile(user: User): Promise<void> {
  try {
    // createdAt is immutable once written; merge keeps it on later sign-ins
    const userDocRef = doc(db, "users", user.uid)
    const existing = await getDoc(userDocRef)
    await setDoc(
      userDocRef,
      {
        userId: user.uid,
        email: user.email || "",
        displayName: user.displayName || "ADHD Planner",
        photoURL: user.photoURL || "",
        ...(existing.exists() ? {} : { createdAt: new Date().toISOString() }),
      },
      { merge: true },
    )
  } catch (err) {
    logWarn("Couldn't save user profile:", err)
  }
}

export async function signOutUser(): Promise<void> {
  await signOut(auth)
}
