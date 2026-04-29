import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Checkout({ items, total, clearCart }) {
  const navigate = useNavigate();
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    firstName:'', lastName:'', email:'', phone:'',
    address:'', city:'', state:'', pincode:'',
    cardName:'', cardNum:'', expiry:'', cvv:'',
    promo:''
  });
  const [promoApplied, setPromoApplied] = useState(false);
  const discount = promoApplied ? total * 0.1 : 0;
  const finalTotal = total - discount + (total > 50 ? 0 : 5);

  const handleChange = e => setForm({...form, [e.target.name]: e.target.value});

  const handlePromo = () => {
    if (form.promo.toUpperCase() === 'SAVE10') {
      setPromoApplied(true);
      alert('Promo code applied! 10% discount added.');
    } else {
      alert('Invalid promo code. Try SAVE10');
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (items.length === 0) { alert('Your cart is empty!'); return; }
    setSuccess(true);
    clearCart();
  };

  if (success) return (
    <div className="page-wrap checkout-page">
      <div className="order-success">
        <div className="success-circle">✓</div>
        <h2 style={{color:'#1e293b', marginBottom:'0.5rem'}}>Order Placed Successfully!</h2>
        <p style={{color:'#64748b', marginBottom:'1.5rem'}}>
          Thank you! Your order has been confirmed. You will receive an email confirmation shortly.
        </p>
        <p style={{color:'#94a3b8', fontSize:'0.85rem', marginBottom:'2rem'}}>
          Order Total: <strong style={{color:'#2563eb'}}>${finalTotal.toFixed(2)}</strong>
        </p>
        <button className="btn-accent" onClick={() => navigate('/')}>
          Continue Shopping
        </button>
      </div>
    </div>
  );

  return (
    <div className="page-wrap checkout-page">
      <h1 style={{fontSize:'1.6rem', fontWeight:'700', color:'#1e293b', marginBottom:'2rem'}}>
        Checkout
      </h1>
      <div className="checkout-grid">
        <form onSubmit={handleSubmit}>
          {/* Delivery */}
          <div className="checkout-form-box" style={{marginBottom:'1.5rem'}}>
            <h2>Delivery Information</h2>
            <div className="form-row">
              <div className="form-group">
                <label>First Name</label>
                <input name="firstName" value={form.firstName}
                  onChange={handleChange} placeholder="John" required/>
              </div>
              <div className="form-group">
                <label>Last Name</label>
                <input name="lastName" value={form.lastName}
                  onChange={handleChange} placeholder="Doe" required/>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Email</label>
                <input type="email" name="email" value={form.email}
                  onChange={handleChange} placeholder="john@email.com" required/>
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input name="phone" value={form.phone}
                  onChange={handleChange} placeholder="+91 98765 43210" required/>
              </div>
            </div>
            <div className="form-group">
              <label>Address</label>
              <input name="address" value={form.address}
                onChange={handleChange} placeholder="Street address" required/>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>City</label>
                <input name="city" value={form.city}
                  onChange={handleChange} placeholder="Chennai" required/>
              </div>
              <div className="form-group">
                <label>Pincode</label>
                <input name="pincode" value={form.pincode}
                  onChange={handleChange} placeholder="600001" required/>
              </div>
            </div>
          </div>

          {/* Payment */}
          <div className="checkout-form-box">
            <h2>Payment Details</h2>
            <div className="form-group">
              <label>Name on Card</label>
              <input name="cardName" value={form.cardName}
                onChange={handleChange} placeholder="John Doe" required/>
            </div>
            <div className="form-group">
              <label>Card Number</label>
              <input name="cardNum" value={form.cardNum}
                onChange={handleChange} placeholder="1234 5678 9012 3456"
                maxLength="19" required/>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Expiry Date</label>
                <input name="expiry" value={form.expiry}
                  onChange={handleChange} placeholder="MM/YY" required/>
              </div>
              <div className="form-group">
                <label>CVV</label>
                <input name="cvv" value={form.cvv}
                  onChange={handleChange} placeholder="123"
                  maxLength="3" required/>
              </div>
            </div>
            <button type="submit" className="btn-accent"
              style={{width:'100%', padding:'14px', fontSize:'1rem', marginTop:'0.5rem'}}>
              Place Order — ${finalTotal.toFixed(2)}
            </button>
          </div>
        </form>

        {/* Order Summary */}
        <div className="order-summary-box">
          <h2>Order Summary</h2>
          {items.length === 0 ? (
            <p style={{color:'#94a3b8', textAlign:'center', padding:'1rem'}}>
              Cart is empty
            </p>
          ) : (
            <>
              {items.map(item => (
                <div key={item.id} className="summary-item">
                  <span>{item.name.substring(0,28)}... x{item.qty}</span>
                  <span>${(item.price * item.qty).toFixed(2)}</span>
                </div>
              ))}
              <div className="summary-item">
                <span>Subtotal</span>
                <span>${total.toFixed(2)}</span>
              </div>
              <div className="summary-item">
                <span>Shipping</span>
                <span style={{color:'#22c55e'}}>
                  {total > 50 ? 'FREE' : '$5.00'}
                </span>
              </div>
              {promoApplied && (
                <div className="summary-item">
                  <span>Discount (10%)</span>
                  <span style={{color:'#22c55e'}}>-${discount.toFixed(2)}</span>
                </div>
              )}
              <div className="summary-total">
                <span>Total</span>
                <strong>${finalTotal.toFixed(2)}</strong>
              </div>
              <div className="promo-row">
                <input name="promo" value={form.promo}
                  onChange={handleChange} placeholder="Promo code (try SAVE10)"/>
                <button type="button" onClick={handlePromo}>Apply</button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default Checkout;