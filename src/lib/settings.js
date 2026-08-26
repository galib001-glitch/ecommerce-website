import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../firebase'

const settingsRef = doc(db, 'settings', 'site')

export const DEFAULT_SETTINGS = {
  email: 'support@eroboshop.org',
  phone: '',
  facebookUrl: '',
  address: '',
  bkashNumber: '',
  nagadNumber: '',
  bkashChargePercent: 0,
  nagadChargePercent: 0,
  announcementText: 'Welcome to Eroboshop — Cash on Delivery available nationwide!',
}

export async function getSettings() {
  const snap = await getDoc(settingsRef)
  return snap.exists() ? { ...DEFAULT_SETTINGS, ...snap.data() } : DEFAULT_SETTINGS
}

export function updateSettings(data) {
  return setDoc(settingsRef, data, { merge: true })
}
