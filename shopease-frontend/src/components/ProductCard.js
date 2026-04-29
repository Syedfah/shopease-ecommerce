import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function ProductCard({ product, addToCart, toggleWishlist, wishlist }) {
  const [added, setAdded] = useState(false);
  const navigate = useNavigate();
  const isWishlisted = wishlist.some(i => i.id === product.id);

  const handleAddCart = (e) => {
    e.stopPropagation();
    addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const handleWishlist = (e) => {
    e.stopPropagation();
    toggleWishlist(product);
  };

  const renderStars = (rating) => {
    return '★'.repeat(Math.floor(rating)) +
           (rating % 1 >= 0.5 ? '½' : '') +
           '☆'.repeat(5 - Math.ceil(rating));
  };

  return (
    <div className="product-card"
         onClick={() => navigate(`/products/${product.id}`)}>
      <div className="product-img-wrap">
        <img src={product.image} alt={product.name} />
        {product.badge && (
          <span className={`product-badge ${product.badge === 'New' ? 'new' : ''}`}>
            {product.badge}
          </span>
        )}
        <button
          className={`wishlist-btn ${isWishlisted ? 'active' : ''}`}
          onClick={handleWishlist}
        >
          {isWishlisted ? '♥' : '♡'}
        </button>
      </div>
      <div className="product-info">
        <div className="product-brand">{product.brand}</div>
        <div className="product-name">{product.name}</div>
        <div className="product-rating">
          <span className="stars">{renderStars(product.rating)}</span>
          <span className="rating-count">({product.reviews})</span>
        </div>
        <div className="product-price">
          <span className="price-current">${product.price}</span>
          <span className="price-original">${product.originalPrice}</span>
          <span className="price-discount">{product.discount}% off</span>
        </div>
        <button
          className={`btn-add-cart ${added ? 'added' : ''}`}
          onClick={handleAddCart}
        >
          {added ? '✓ Added!' : '+ Add to Cart'}
        </button>
      </div>
    </div>
  );
}

export default ProductCard;