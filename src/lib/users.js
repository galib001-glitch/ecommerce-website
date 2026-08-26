import {
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase'

const usersRef = collection(db, 'users')

export async function getAllUsers() {
  const snap = await getDocs(query(usersRef, orderBy('createdAt', 'desc')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function getUsersByRole(role) {
  const snap = await getDocs(query(usersRef, where('role', '==', role)))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function findUserByEmail(email) {
  const snap = await getDocs(query(usersRef, where('email', '==', email)))
  if (snap.empty) return null
  const d = snap.docs[0]
  return { id: d.id, ...d.data() }
}

export function updateUserRole(uid, role) {
  return updateDoc(doc(db, 'users', uid), { role })
}
