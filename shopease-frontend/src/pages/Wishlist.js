import React from 'react';
import { useNavigate } from 'react-router-dom';

function Wishlist({ items, addToCart, toggleWishlist }) {
  const navigate = useNavigate();

  return (
    <div className="page-wrap wishlist-page">
      <h1 className="page-title">My Wishlist</h1>
      <p className="page-subtitle">{items.length} item{items.length !== 1 ? 's' : ''} saved</p>
      {items.length === 0 ? (
        <div style={{textAlign:'center', padding:'4rem'}}>
          <p style={{fontSize:'3rem', marginBottom:'1rem'}}>♡</p>
          <p style={{color:'#94a3b8', marginBottom:'1.5rem'}}>
            Your wishlist is empty. Start saving products!
          </p>
          <button className="btn-accent" onClick={() => navigate('/products')}>
            Browse Products
          </button>
        </div>
      ) : (
        <div className="products-grid">
          {items.map(product => (
            <div key={product.id} className="product-card">
              <div className="product-img-wrap"
                onClick={() => navigate(`/products/${product.id}`)}>
                <img src={product.image} alt={product.name} />
                <button className="wishlist-btn active"
                  onClick={e => { e.stopPropagation(); toggleWishlist(product); }}>
                  ♥
                </button>
              </div>
              <div className="product-info">
                <div className="product-brand">{product.brand}</div>
                <div className="product-name">{product.name}</div>
                <div className="product-price">
                  <span className="price-current">${product.price}</span>
                  <span className="price-original">${product.originalPrice}</span>
                </div>
                <button className="btn-add-cart"
                  onClick={() => { addToCart(product); toggleWishlist(product); }}>
                  Move to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Wishlist;