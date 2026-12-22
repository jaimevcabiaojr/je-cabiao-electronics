import { initializeApp } from "firebase/app";
import {
  browserLocalPersistence,
  browserSessionPersistence,
  getAuth,
  onAuthStateChanged,
  setPersistence,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  collection,
  deleteDoc,
  doc,
  initializeFirestore,
  onSnapshot,
  persistentLocalCache,
  persistentSingleTabManager,
  setDoc,
} from "firebase/firestore";
import { firebaseConfig } from "./firebase-config.js";

let client;

export function getFirebaseClient() {
  if (client) return client;

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const database = initializeFirestore(app, {
    localCache: persistentLocalCache({
      tabManager: persistentSingleTabManager(),
    }),
  });

  client = {
    auth,
    currentUser: () => auth.currentUser,
    onAuthStateChanged: (callback) => onAuthStateChanged(auth, callback),
    setPersistence: (remember) =>
      setPersistence(
        auth,
        remember ? browserLocalPersistence : browserSessionPersistence,
      ),
    signIn: (email, password) =>
      signInWithEmailAndPassword(auth, email, password),
    signOut: () => signOut(auth),
    subscribeToRecords: (onRecords, onError) =>
      onSnapshot(
        collection(database, "records"),
        (snapshot) => {
          onRecords(
            snapshot.docs.map((record) => ({
              cloudId: record.id,
              ...record.data(),
            })),
          );
        },
        onError,
      ),
    saveRecord: (id, record) =>
      setDoc(doc(database, "records", id), {
        name: record.name,
        phone: record.phone,
        item: record.item,
        issue: record.issue,
        storageAgreement: record.storageAgreement,
        createdAt: record.createdAt,
        readyForPickup: Boolean(record.readyForPickup),
        readyAt: record.readyAt || null,
        claimed: Boolean(record.claimed),
        claimedAt: record.claimedAt || null,
        claimAmountCentavos:
          Number.isSafeInteger(record.claimAmountCentavos) &&
          record.claimAmountCentavos >= 0
            ? record.claimAmountCentavos
            : null,
        waitingForParts: Boolean(record.waitingForParts),
        partsNeeded: record.partsNeeded || "",
        partsRequestedAt: record.partsRequestedAt || null,
      }),
    deleteRecord: (id) => deleteDoc(doc(database, "records", id)),
  };

  return client;
}
