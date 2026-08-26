import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  updateDoc,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase'

const categoriesRef = collection(db, 'categories')

export async function getCategories() {
  const snap = await getDocs(categoriesRef)
  const categories = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
  categories.sort((a, b) => {
    if (a.order != null && b.order != null) return a.order - b.order
    if (a.order != null) return -1
    if (b.order != null) return 1
    return a.name.localeCompare(b.name)
  })
  return categories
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

export async function reorderCategories(orderedCategories) {
  const batch = writeBatch(db)
  orderedCategories.forEach((c, index) => {
    batch.update(doc(db, 'categories', c.id), { order: index })
  })
  await batch.commit()
}
