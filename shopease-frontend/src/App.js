import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './components/Cart';
import Checkout from './pages/Checkout';
import Wishlist from './pages/Wishlist';

function App() {
  const [cartItems, setCartItems] = useState(() => {
    const saved = localStorage.getItem('shopease_cart');
    return saved ? JSON.parse(saved) : [];
  });
  const [wishlist, setWishlist] = useState(() => {
    const saved = localStorage.getItem('shopease_wishlist');
    return saved ? JSON.parse(saved) : [];
  });
  const [cartOpen, setCartOpen] = useState(false);
  const [search,   setSearch]   = useState('');

  useEffect(() => {
    localStorage.setItem('shopease_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  useEffect(() => {
    localStorage.setItem('shopease_wishlist', JSON.stringify(wishlist));
  }, [wishlist]);

  const addToCart = (product) => {
    setCartItems(prev => {
      const exists = prev.find(i => i.id === product.id);
      if (exists) {
        return prev.map(i =>
          i.id === product.id ? { ...i, qty: i.qty + 1 } : i
        );
      }
      return [...prev, { ...product, qty: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCartItems(prev => prev.filter(i => i.id !== id));
  };

  const updateQty = (id, qty) => {
    if (qty < 1) { removeFromCart(id); return; }
    setCartItems(prev =>
      prev.map(i => i.id === id ? { ...i, qty } : i)
    );
  };

  const toggleWishlist = (product) => {
    setWishlist(prev => {
      const exists = prev.find(i => i.id === product.id);
      return exists
        ? prev.filter(i => i.id !== product.id)
        : [...prev, product];
    });
  };

  const clearCart = () => setCartItems([]);

  const cartCount = cartItems.reduce((sum, i) => sum + i.qty, 0);
  const cartTotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  return (
    <Router>
      <Navbar
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        onCartOpen={() => setCartOpen(true)}
        search={search}
        setSearch={setSearch}
      />
      {cartOpen && (
        <Cart
          items={cartItems}
          total={cartTotal}
          onClose={() => setCartOpen(false)}
          onRemove={removeFromCart}
          onUpdateQty={updateQty}
        />
      )}
      <Routes>
        <Route path="/" element={
          <Home addToCart={addToCart} toggleWishlist={toggleWishlist}
                wishlist={wishlist} search={search} />
        }/>
        <Route path="/products" element={
          <Products addToCart={addToCart} toggleWishlist={toggleWishlist}
                    wishlist={wishlist} search={search} />
        }/>
        <Route path="/products/:id" element={
          <ProductDetail addToCart={addToCart} toggleWishlist={toggleWishlist}
                         wishlist={wishlist} />
        }/>
        <Route path="/checkout" element={
          <Checkout items={cartItems} total={cartTotal} clearCart={clearCart} />
        }/>
        <Route path="/wishlist" element={
          <Wishlist items={wishlist} addToCart={addToCart}
                    toggleWishlist={toggleWishlist} />
        }/>
      </Routes>
    </Router>
  );
}

export default App;
