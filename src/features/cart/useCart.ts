import { useContext } from 'react'
import CartContext from './CartContext.ts'

function useCart() {
  return useContext(CartContext)
}

export default useCart
