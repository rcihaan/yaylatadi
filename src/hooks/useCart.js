import { useContext } from 'react'
import { CartContext } from '../lib/cartContext'

export function useCart() {
  return useContext(CartContext)
}
