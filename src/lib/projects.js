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

const projectsRef = collection(db, 'customProjects')

export function createProject(data) {
  return addDoc(projectsRef, data)
}

export function subscribeToProject(id, callback) {
  return onSnapshot(doc(db, 'customProjects', id), (snap) => {
    callback(snap.exists() ? { id: snap.id, ...snap.data() } : null)
  })
}

export async function getAllProjects() {
  const snap = await getDocs(query(projectsRef, orderBy('createdAt', 'desc')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export async function getProjectsForUser(userId) {
  const snap = await getDocs(
    query(
      projectsRef,
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
    ),
  )
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function updateProjectStatus(id, status) {
  return updateDoc(doc(db, 'customProjects', id), { status })
}

export function deleteProject(id) {
  return deleteDoc(doc(db, 'customProjects', id))
}
