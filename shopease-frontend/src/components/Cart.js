import React from 'react';
import { useNavigate } from 'react-router-dom';

function Cart({ items, total, onClose, onRemove, onUpdateQty }) {
  const navigate = useNavigate();

  const handleCheckout = () => {
    onClose();
    navigate('/checkout');
  };

  return (
    <div className="cart-overlay" onClick={onClose}>
      <div className="cart-sidebar" onClick={e => e.stopPropagation()}>
        <div className="cart-header">
          <h3>🛒 My Cart ({items.length} items)</h3>
          <button className="cart-close" onClick={onClose}>✕</button>
        </div>
        <div className="cart-items">
          {items.length === 0 ? (
            <div className="empty-cart">
              <p style={{fontSize:'3rem'}}>🛒</p>
              <p>Your cart is empty!</p>
            </div>
          ) : (
            items.map(item => (
              <div key={item.id} className="cart-item">
                <img src={item.image} alt={item.name} />
                <div className="cart-item-info">
                  <h4>{item.name}</h4>
                  <div className="cart-item-price">${item.price}</div>
                  <div className="cart-qty">
                    <button className="qty-btn"
                      onClick={() => onUpdateQty(item.id, item.qty - 1)}>−</button>
                    <span className="qty-num">{item.qty}</span>
                    <button className="qty-btn"
                      onClick={() => onUpdateQty(item.id, item.qty + 1)}>+</button>
                    <button className="remove-btn"
                      onClick={() => onRemove(item.id)}>Remove</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        {items.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total">
              <span>Total:</span>
              <strong>${total.toFixed(2)}</strong>
            </div>
            <button className="btn-checkout" onClick={handleCheckout}>
              Proceed to Checkout →
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Cart;