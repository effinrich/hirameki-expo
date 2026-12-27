// Expo resolves the React Native entrypoint at runtime, but Firebase's default type export omits it.
// @ts-expect-error getReactNativePersistence is exported by @firebase/auth's react-native condition.
import { getReactNativePersistence } from "@firebase/auth"
import AsyncStorage from "@react-native-async-storage/async-storage"
import { initializeApp } from "firebase/app"
import { Auth, User, initializeAuth, signInWithCustomToken, signOut } from "firebase/auth"
import { doc, getDoc, getFirestore, setDoc } from "firebase/firestore"
import { Platform } from "react-native"

import firebaseConfig from "../firebase-applet-config.json"
import { logWarn } from "../src/shared/utils/logger"

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId)

let authInstance: Auth
if (Platform.OS === "web") {
  const { getAuth } = require("firebase/auth")
  authInstance = getAuth(app)
} else {
  authInstance = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  })
}
export const auth = authInstance

// Create-only: firestore.rules keep profile createdAt immutable, so re-sign-ins must not rewrite it.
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
