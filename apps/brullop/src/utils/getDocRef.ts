import { getFirestore } from "firebase-admin/firestore";

import { adminApp } from "./firebaseAdmin";

export const getDocRef = (ref: string) => getFirestore(adminApp()).doc(ref);

export async function getMarker(collection: string) {
  const snapshot = await getFirestore(adminApp()).collection(collection).get();
  return snapshot.docs.map((doc) => ({ id: doc.id, data: doc.data() }));
}
