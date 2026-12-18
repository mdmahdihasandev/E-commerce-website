let productBnCache = {}

export const registerProductBn = (map) => {
  if (map && typeof map === 'object') {
    productBnCache = map
  }
}

export const getProductBn = (id) => (id != null ? productBnCache[id] || null : null)
