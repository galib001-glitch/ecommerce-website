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

const categoriesRef = collection(db, 'categories')

export async function getCategories() {
  const snap = await getDocs(query(categoriesRef, orderBy('name')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function createCategory(data) {
  return addDoc(categoriesRef, data)
}

export function updateCategory(id, data) {
  return updateDoc(doc(db, 'categories', id), data)
}

export function deleteCategory(id) {
  return deleteDoc(doc(db, 'categories', id))
}
