import {
  addDoc,
  collection,
  doc,
  getDocs,
  increment,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase'

const ordersRef = collection(db, 'orders')

export function createOrder(data) {
  return addDoc(ordersRef, data)
}

export function subscribeToOrder(id, callback) {
  return onSnapshot(doc(db, 'orders', id), (snap) => {
    callback(snap.exists() ? { id: snap.id, ...snap.data() } : null)
  })
}

export async function getAllOrders() {
  const snap = await getDocs(query(ordersRef, orderBy('createdAt', 'desc')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function getOrdersForUser(userId) {
  const snap = await getDocs(
    query(
      ordersRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
    ),
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

// Restocks each item in the order — used when an order is cancelled or
// removed, since checkout already decremented stock for it.
function restockItems(batch, order) {
  order.items?.forEach((item) => {
    batch.update(doc(db, 'products', item.productId), {
      stock: increment(item.qty),
    })
  })
}

export async function updateOrderStatus(id, status, order) {
  const batch = writeBatch(db)
  batch.update(doc(db, 'orders', id), { status })
  if (status === 'cancelled' && order?.status !== 'cancelled') {
    restockItems(batch, order)
  }
  await batch.commit()
}

export async function deleteOrder(id, order) {
  const batch = writeBatch(db)
  if (order?.status !== 'cancelled') {
    restockItems(batch, order)
  }
  batch.delete(doc(db, 'orders', id))
  await batch.commit()
}

// Permanently removes orders older than the given number of months, to
// keep historical order data light. Does not restock — these orders are
// long past delivery/cancellation by the time they age out. Returns the
// number of orders deleted.
export async function deleteOrdersOlderThan(months) {
  const cutoff = new Date()
  cutoff.setMonth(cutoff.getMonth() - months)

  const snap = await getDocs(query(ordersRef, where('createdAt', '<', cutoff)))
  if (snap.empty) return 0

  const docs = snap.docs
  for (let i = 0; i < docs.length; i += 450) {
    const batch = writeBatch(db)
    docs.slice(i, i + 450).forEach((d) => batch.delete(d.ref))
    await batch.commit()
  }
  return docs.length
}
