import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from 'firebase/firestore'
import { db } from '../firebase'

const bannersRef = collection(db, 'banners')

export async function getBanners() {
  const snap = await getDocs(query(bannersRef, orderBy('order')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function createBanner(data) {
  return addDoc(bannersRef, data)
}

export function updateBanner(id, data) {
  return updateDoc(doc(db, 'banners', id), data)
}

export function deleteBanner(id) {
  return deleteDoc(doc(db, 'banners', id))
}
