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

const workshopBookingsRef = collection(db, 'workshopBookings')

export function createWorkshopBooking(data) {
  return addDoc(workshopBookingsRef, data)
}

export function subscribeToWorkshopBooking(id, callback) {
  return onSnapshot(doc(db, 'workshopBookings', id), (snap) => {
    callback(snap.exists() ? { id: snap.id, ...snap.data() } : null)
  })
}

export async function getAllWorkshopBookings() {
  const snap = await getDocs(
    query(workshopBookingsRef, orderBy('createdAt', 'desc')),
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function getWorkshopBookingsForUser(userId) {
  const snap = await getDocs(
    query(
      workshopBookingsRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
    ),
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function updateWorkshopBookingStatus(id, status) {
  return updateDoc(doc(db, 'workshopBookings', id), { status })
}

export function deleteWorkshopBooking(id) {
  return deleteDoc(doc(db, 'workshopBookings', id))
}
