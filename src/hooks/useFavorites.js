import { useContext } from 'react'
import { FavoritesContext } from '../lib/favoritesContext'

export function useFavorites() {
  return useContext(FavoritesContext)
}
