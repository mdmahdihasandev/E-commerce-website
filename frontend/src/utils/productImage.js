/** Resolve a product image without substituting demo artwork. */
export function resolveProductImage(product) {
  return typeof product?.image === 'string' ? product.image : ''
}
