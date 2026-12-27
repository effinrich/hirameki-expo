import { initializeApp } from "firebase/app"
import { User, getAuth, signInWithCustomToken, signOut } from "firebase/auth"
import { doc, getDoc, getDocFromServer, getFirestore, setDoc } from "firebase/firestore"

import { logWarn } from "../shared/utils/logger"

import firebaseConfig from "../../firebase-applet-config.json"

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId)
export const auth = getAuth(app)

async function ensureUserProfile(user: User): Promise<void> {
  const profileRef = doc(db, "users", user.uid)
  if ((await getDoc(profileRef)).exists()) return
  await setDoc(profileRef, {
    userId: user.uid,
    email: user.email || "",
    displayName: user.displayName || "ADHD Planner",
    photoURL: user.photoURL || "",
    createdAt: new Date().toISOString(),
  })
}

export async function signInWithFirebaseCustomToken(customToken: string): Promise<User> {
  const { user } = await signInWithCustomToken(auth, customToken)
  ensureUserProfile(user).catch((error) => logWarn("Couldn't create user profile:", error))
  return user
}

export async function signOutFirebase(): Promise<void> {
  await signOut(auth)
}

export async function testFirestoreConnection(): Promise<boolean> {
  try {
    await getDocFromServer(doc(db, "test", "connection"))
    return true
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      logWarn("Firestore offline or connection pending:", error.message)
      return false
    }
    return true
  }
}
