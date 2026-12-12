import { createContext } from 'react'

// Sepet satırı: { id, variantId (seçeneksiz üründe null), qty }.
// ekle(id, adet, variantId), adetAyarla(id, adet, variantId), cikar(id, variantId)
export const CartContext = createContext(null)

// Bir üründen tek siparişte en fazla bu kadar adet eklenebilir
export const MAKS_ADET = 10
