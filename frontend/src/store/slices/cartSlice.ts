import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CartItem {
  productId: string;
  title: string;
  price: number;
  quantity: number;
  selectedSize?: string;
  imageUrl?: string;
}

interface CartState {
  items: CartItem[];
  totalAmount: number;
}

const getInitialState = (): CartState => {
  if (typeof window !== 'undefined') {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart);
        return {
          items: parsed.items || [],
          totalAmount: parsed.totalAmount || 0
        };
      } catch (e) {
        console.warn('Failed to parse saved cart');
      }
    }
  }
  return { items: [], totalAmount: 0 };
};

const calculateTotal = (items: CartItem[]): number => {
  return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
};

const cartSlice = createSlice({
  name: 'cart',
  initialState: getInitialState(),
  reducers: {
    addToCart(state, action: PayloadAction<CartItem>) {
      const { productId, selectedSize, quantity } = action.payload;
      const existingIndex = state.items.findIndex(
        item => item.productId === productId && item.selectedSize === selectedSize
      );

      if (existingIndex > -1) {
        state.items[existingIndex].quantity += quantity;
      } else {
        state.items.push(action.payload);
      }
      state.totalAmount = calculateTotal(state.items);
      localStorage.setItem('cart', JSON.stringify(state));
    },
    removeFromCart(state, action: PayloadAction<{ productId: string; selectedSize?: string }>) {
      state.items = state.items.filter(
        item => !(item.productId === action.payload.productId && item.selectedSize === action.payload.selectedSize)
      );
      state.totalAmount = calculateTotal(state.items);
      localStorage.setItem('cart', JSON.stringify(state));
    },
    updateQuantity(state, action: PayloadAction<{ productId: string; selectedSize?: string; quantity: number }>) {
      const { productId, selectedSize, quantity } = action.payload;
      const existing = state.items.find(
        item => item.productId === productId && item.selectedSize === selectedSize
      );
      if (existing) {
        existing.quantity = Math.max(1, quantity);
      }
      state.totalAmount = calculateTotal(state.items);
      localStorage.setItem('cart', JSON.stringify(state));
    },
    clearCart(state) {
      state.items = [];
      state.totalAmount = 0;
      localStorage.removeItem('cart');
    }
  }
});

export const { addToCart, removeFromCart, updateQuantity, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
