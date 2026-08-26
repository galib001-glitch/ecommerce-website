import {
  addDoc,
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../firebase'

const restockRequestsRef = collection(db, 'restockRequests')

export function createRestockRequest(data) {
  return addDoc(restockRequestsRef, data)
}

export async function getAllRestockRequests() {
  const snap = await getDocs(query(restockRequestsRef, orderBy('createdAt', 'desc')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function updateRestockRequest(id, data) {
  return updateDoc(doc(db, 'restockRequests', id), data)
}
