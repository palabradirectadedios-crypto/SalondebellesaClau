import React from 'react';
import { db } from '../lib/firebase';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';

function sanitizeForFirestore<T>(data: T): T {
  if (data === undefined) return null as unknown as T;
  return JSON.parse(JSON.stringify(data));
}

export function useFirestoreSync<T>(
  docKey: string,
  state: T,
  setState: React.Dispatch<React.SetStateAction<T>>,
  saveToLocalStorage: (val: T) => void,
  transform?: (val: T) => T
) {
  const isInitialLoadRef = React.useRef(true);
  const lastSnapshotRef = React.useRef<string>('');

  // 1. Subscribe to real-time Firestore updates
  React.useEffect(() => {
    const docRef = doc(db, 'salon_store', docKey);
    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const remoteData = snapshot.data();
          if (remoteData && remoteData.value !== undefined) {
            const rawVal = remoteData.value;
            const finalVal = transform ? transform(rawVal) : rawVal;
            const finalJson = JSON.stringify(finalVal);

            if (finalJson !== lastSnapshotRef.current) {
              lastSnapshotRef.current = finalJson;
              setState(finalVal);
              saveToLocalStorage(finalVal);

              // If transform updated any values, update Firestore document as well
              if (JSON.stringify(rawVal) !== finalJson) {
                setDoc(docRef, { value: sanitizeForFirestore(finalVal) }).catch((err) => {
                  console.warn(`Failed to update transformed ${docKey} in Firestore:`, err);
                });
              }
            }
          }
        } else {
          // Document does not exist in Firestore yet: seed with initial state
          const initialJson = JSON.stringify(state);
          lastSnapshotRef.current = initialJson;
          setDoc(docRef, { value: sanitizeForFirestore(state) }).catch((err) => {
            console.warn(`Error seeding ${docKey} to Firestore:`, err);
          });
        }
        isInitialLoadRef.current = false;
      },
      (error) => {
        console.warn(`Firestore snapshot error for ${docKey}:`, error);
        isInitialLoadRef.current = false;
      }
    );

    return () => unsubscribe();
  }, [docKey, transform]);

  // 2. Push local updates to Firestore if changed locally
  React.useEffect(() => {
    saveToLocalStorage(state);
    if (isInitialLoadRef.current) return;

    const currentJson = JSON.stringify(state);
    if (currentJson !== lastSnapshotRef.current) {
      lastSnapshotRef.current = currentJson;
      const docRef = doc(db, 'salon_store', docKey);
      setDoc(docRef, { value: sanitizeForFirestore(state) }).catch((err) => {
        console.error(`Failed to push ${docKey} to Firestore:`, err);
      });
    }
  }, [state, docKey]);
}
