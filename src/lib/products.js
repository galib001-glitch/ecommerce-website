import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  updateDoc,
  where,
} from 'firebase/firestore'
import { db } from '../firebase'

const productsRef = collection(db, 'products')

export async function getAllProducts() {
  const snap = await getDocs(query(productsRef, orderBy('createdAt', 'desc')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function getFeaturedProducts(count) {
  const snap = await getDocs(
    query(productsRef, where('featured', '==', true), orderBy('createdAt', 'desc')),
  )
  const products = snap.docs.map((d) => ({ id: d.id, ...d.data() }))

  // Admin-set `sectionOrder` (lower first) takes priority; unordered items
  // fall back to newest-first and are appended after ordered ones.
  products.sort((a, b) => {
    const aHas = typeof a.sectionOrder === 'number'
    const bHas = typeof b.sectionOrder === 'number'
    if (aHas && bHas) return a.sectionOrder - b.sectionOrder
    if (aHas) return -1
    if (bHas) return 1
    return 0
  })

  return typeof count === 'number' ? products.slice(0, count) : products
}

export async function getNewestProducts(count = 8) {
  const snap = await getDocs(
    query(productsRef, orderBy('createdAt', 'desc'), limit(count)),
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function getProductsByCategory(categoryId) {
  const snap = await getDocs(
    query(
      productsRef,
      where('categoryId', '==', categoryId),
      orderBy('createdAt', 'desc'),
    ),
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function getProduct(id) {
  const snap = await getDoc(doc(db, 'products', id))
  return snap.exists() ? { id: snap.id, ...snap.data() } : null
}

export function createProduct(data) {
  return addDoc(productsRef, data)
}

export function updateProduct(id, data) {
  return updateDoc(doc(db, 'products', id), data)
}

export function deleteProduct(id) {
  return deleteDoc(doc(db, 'products', id))
}
