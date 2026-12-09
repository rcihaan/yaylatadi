import { createContext } from 'react'

export const CartContext = createContext(null)

// Bir üründen tek siparişte en fazla bu kadar adet eklenebilir
export const MAKS_ADET = 10
