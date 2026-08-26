import { createContext, useContext, useEffect, useState } from 'react'

const ProjectCartContext = createContext(null)
const STORAGE_KEY = 'eroboshop_project_items'

function loadItems() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function ProjectCartProvider({ children }) {
  const [items, setItems] = useState(loadItems)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  function addItem(product) {
    setItems((prev) => {
      if (prev.some((i) => i.id === product.id)) return prev
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.images?.[0] ?? null,
        },
      ]
    })
  }

  function removeItem(id) {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  function clearItems() {
    setItems([])
  }

  const value = { items, addItem, removeItem, clearItems, count: items.length }

  return (
    <ProjectCartContext.Provider value={value}>
      {children}
    </ProjectCartContext.Provider>
  )
}

export function useProjectCart() {
  const ctx = useContext(ProjectCartContext)
  if (!ctx) throw new Error('useProjectCart must be used within ProjectCartProvider')
  return ctx
}
