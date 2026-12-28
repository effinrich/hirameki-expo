import { type FirebaseApp, deleteApp, initializeApp } from "firebase/app"
import {
  connectAuthEmulator,
  createUserWithEmailAndPassword,
  getAuth,
  signInWithEmailAndPassword,
} from "firebase/auth"
import {
  type Firestore,
  connectFirestoreEmulator,
  doc,
  getDocFromServer,
  getFirestore,
} from "firebase/firestore"
import * as lite from "firebase/firestore/lite"

import firebaseConfig from "../firebase-applet-config.json"

const PROJECT_ID = "demo-untangle"
const apps: FirebaseApp[] = []

export interface TestUser {
  uid: string
  db: Firestore
  /** Request/response client: denials surface as errors, never as offline cache reads. */
  liteDb: lite.Firestore
}

function createApp(name: string): FirebaseApp {
  const app = initializeApp({ projectId: PROJECT_ID, apiKey: "demo-key" }, name)
  apps.push(app)
  return app
}

export function anonymousLiteDb(): lite.Firestore {
  const db = lite.getFirestore(createApp(`anon-${apps.length}`), firebaseConfig.firestoreDatabaseId)
  lite.connectFirestoreEmulator(db, "127.0.0.1", 8080)
  return db
}

async function wiredUser(app: FirebaseApp, uid: string): Promise<TestUser> {
  const db = getFirestore(app, firebaseConfig.firestoreDatabaseId)
  connectFirestoreEmulator(db, "127.0.0.1", 8080)
  // A cold emulator can exceed the SDK's 10s online check; once "offline", reads fall back to cache.
  await getDocFromServer(doc(db, `users/${uid}`))
  const liteDb = lite.getFirestore(app, firebaseConfig.firestoreDatabaseId)
  lite.connectFirestoreEmulator(liteDb, "127.0.0.1", 8080)
  return { uid, db, liteDb }
}

export async function signedInUser(label: string): Promise<TestUser> {
  const app = createApp(`${label}-${apps.length}`)
  const auth = getAuth(app)
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true })
  const email = `${label}-${Date.now()}-${Math.random().toString(36).slice(2)}@test.dev`
  const { user } = await createUserWithEmailAndPassword(auth, email, "password123")
  return wiredUser(app, user.uid)
}

export async function signedInClerkShapedUser(label: string): Promise<TestUser> {
  const uid = "user_2ClerkShape"
  const email = `${label}-${Date.now()}-${Math.random().toString(36).slice(2)}@test.dev`
  const password = "password123"
  const response = await fetch(
    `http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/${PROJECT_ID}/accounts`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer owner",
      },
      body: JSON.stringify({ localId: uid, email, password }),
    },
  )
  if (!response.ok) {
    throw new Error(`Auth emulator create account failed: ${await response.text()}`)
  }
  const app = createApp(`${label}-${apps.length}`)
  const auth = getAuth(app)
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true })
  const { user } = await signInWithEmailAndPassword(auth, email, password)
  if (user.uid !== uid) {
    throw new Error(`Auth emulator assigned ${user.uid} instead of ${uid}`)
  }
  return wiredUser(app, user.uid)
}

export async function disposeApps(): Promise<void> {
  await Promise.all(apps.splice(0).map((app) => deleteApp(app)))
}
