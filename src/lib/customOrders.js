import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase'

const customOrdersRef = collection(db, 'customOrders')

export function createCustomOrder(data) {
  return addDoc(customOrdersRef, data)
}

export function subscribeToCustomOrder(id, callback) {
  return onSnapshot(doc(db, 'customOrders', id), (snap) => {
    callback(snap.exists() ? { id: snap.id, ...snap.data() } : null)
  })
}

export async function getAllCustomOrders() {
  const snap = await getDocs(query(customOrdersRef, orderBy('createdAt', 'desc')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function getCustomOrdersForUser(userId) {
  const snap = await getDocs(
    query(
      customOrdersRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
    ),
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function updateCustomOrderStatus(id, status) {
  return updateDoc(doc(db, 'customOrders', id), { status })
}

export function deleteCustomOrder(id) {
  return deleteDoc(doc(db, 'customOrders', id))
}
