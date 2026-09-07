import { doc, getDoc, setDoc } from 'firebase/firestore'
import { db } from '../firebase'

const settingsRef = doc(db, 'settings', 'site')

export const DEFAULT_SETTINGS = {
  email: 'support@eroboshop.org',
  phones: [],
  facebookUrl: '',
  whatsappNumber: '',
  address: '',
  bkashNumber: '',
  nagadNumber: '',
  bkashChargePercent: 0,
  nagadChargePercent: 0,
  announcementText: 'Welcome to EROBOSHOP — Cash on Delivery available nationwide!',
}

export async function getSettings() {
  const snap = await getDoc(settingsRef)
  if (!snap.exists()) return DEFAULT_SETTINGS

  const data = snap.data()
  const merged = { ...DEFAULT_SETTINGS, ...data }
  // Back-compat: older docs stored a single `phone` string instead of `phones`.
  if (!Array.isArray(merged.phones) || merged.phones.length === 0) {
    merged.phones = data.phone ? [data.phone] : []
  }
  return merged
}

export function updateSettings(data) {
  return setDoc(settingsRef, data, { merge: true })
}
