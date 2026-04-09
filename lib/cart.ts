export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

const CART_STORAGE_KEY = 'retailmgr_cart';

export const cartService = {
  getCart: (): Cart => {
    if (typeof window === 'undefined') return { items: [], total: 0 };
    const stored = localStorage.getItem(CART_STORAGE_KEY);
    return stored ? JSON.parse(stored) : { items: [], total: 0 };
  },

  addItem: (item: Omit<CartItem, 'id'>) => {
    const cart = cartService.getCart();
    const existingItem = cart.items.find(i => i.productId === item.productId);
    
    if (existingItem) {
      existingItem.quantity += item.quantity;
    } else {
      cart.items.push({ ...item, id: Math.random().toString() });
    }
    
    cartService.updateTotal(cart);
    cartService.saveCart(cart);
    return cart;
  },

  removeItem: (itemId: string) => {
    const cart = cartService.getCart();
    cart.items = cart.items.filter(i => i.id !== itemId);
    cartService.updateTotal(cart);
    cartService.saveCart(cart);
    return cart;
  },

  updateQuantity: (itemId: string, quantity: number) => {
    const cart = cartService.getCart();
    const item = cart.items.find(i => i.id === itemId);
    if (item) {
      item.quantity = quantity;
      if (item.quantity <= 0) {
        cart.items = cart.items.filter(i => i.id !== itemId);
      }
    }
    cartService.updateTotal(cart);
    cartService.saveCart(cart);
    return cart;
  },

  clearCart: () => {
    localStorage.removeItem(CART_STORAGE_KEY);
    return { items: [], total: 0 };
  },

  updateTotal: (cart: Cart) => {
    cart.total = cart.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  },

  saveCart: (cart: Cart) => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  },
};
