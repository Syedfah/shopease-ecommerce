import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import products from '../data/products';

function ProductDetail({ addToCart, toggleWishlist, wishlist }) {
  const { id }    = useParams();
  const navigate  = useNavigate();
  const product   = products.find(p => p.id === parseInt(id));
  const [qty,    setQty]    = useState(1);
  const [added,  setAdded]  = useState(false);
  const [tab,    setTab]    = useState('description');

  if (!product) return (
    <div className="page-wrap" style={{textAlign:'center',padding:'4rem'}}>
      <h2>Product not found</h2>
      <button className="btn-accent" onClick={() => navigate('/products')}>
        Back to Products
      </button>
    </div>
  );

  const isWishlisted = wishlist.some(i => i.id === product.id);

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) addToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const related = products
    .filter(p => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="page-wrap">
      <div style={{maxWidth:'1100px', margin:'0 auto', padding:'40px 20px'}}>
        {/* Breadcrumb */}
        <div style={{marginBottom:'1.5rem', fontSize:'0.85rem', color:'#94a3b8'}}>
          <span onClick={() => navigate('/')} style={{cursor:'pointer'}}>Home</span>
          {' > '}
          <span onClick={() => navigate('/products')} style={{cursor:'pointer'}}>Products</span>
          {' > '}
          <span style={{color:'#1e293b'}}>{product.name}</span>
        </div>

        {/* Product Main */}
        <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:'3rem', marginBottom:'3rem'}}>
          <div>
            <img src={product.image} alt={product.name}
              style={{width:'100%', borderRadius:'12px', maxHeight:'420px', objectFit:'cover'}} />
          </div>
          <div>
            <div style={{fontSize:'0.75rem', color:'#94a3b8', textTransform:'uppercase',
              letterSpacing:'0.1em', marginBottom:'0.4rem'}}>{product.brand}</div>
            <h1 style={{fontSize:'1.6rem', fontWeight:'700', color:'#1e293b',
              marginBottom:'0.8rem', lineHeight:'1.3'}}>{product.name}</h1>
            <div style={{display:'flex', alignItems:'center', gap:'8px', marginBottom:'1rem'}}>
              <span style={{color:'#f59e0b', fontSize:'1rem'}}>
                {'★'.repeat(Math.floor(product.rating))}
              </span>
              <span style={{fontWeight:'700', color:'#1e293b'}}>{product.rating}</span>
              <span style={{color:'#94a3b8', fontSize:'0.85rem'}}>({product.reviews} reviews)</span>
            </div>
            <div style={{display:'flex', alignItems:'center', gap:'1rem', marginBottom:'1.5rem'}}>
              <span style={{fontSize:'2rem', fontWeight:'800', color:'#2563eb'}}>
                ${product.price}
              </span>
              <span style={{fontSize:'1.1rem', textDecoration:'line-through', color:'#94a3b8'}}>
                ${product.originalPrice}
              </span>
              <span style={{background:'#dcfce7', color:'#16a34a', padding:'3px 10px',
                borderRadius:'4px', fontSize:'0.82rem', fontWeight:'700'}}>
                {product.discount}% OFF
              </span>
            </div>
            <p style={{color:'#64748b', lineHeight:'1.8', marginBottom:'1.5rem', fontSize:'0.95rem'}}>
              {product.description}
            </p>
            <div style={{display:'flex', alignItems:'center', gap:'1rem', marginBottom:'1.5rem'}}>
              <span style={{fontWeight:'600', color:'#1e293b'}}>Qty:</span>
              <div style={{display:'flex', alignItems:'center', gap:'0.5rem',
                border:'1.5px solid #e2e8f0', borderRadius:'6px', padding:'4px 8px'}}>
                <button onClick={() => setQty(Math.max(1, qty-1))}
                  style={{background:'none', border:'none', cursor:'pointer',
                    fontSize:'1.1rem', fontWeight:'700'}}>−</button>
                <span style={{minWidth:'30px', textAlign:'center', fontWeight:'600'}}>{qty}</span>
                <button onClick={() => setQty(qty+1)}
                  style={{background:'none', border:'none', cursor:'pointer',
                    fontSize:'1.1rem', fontWeight:'700'}}>+</button>
              </div>
            </div>
            <div style={{display:'flex', gap:'1rem', flexWrap:'wrap'}}>
              <button onClick={handleAdd}
                style={{flex:1, background: added ? '#22c55e' : '#2563eb',
                  color:'#fff', border:'none', padding:'13px', borderRadius:'8px',
                  fontWeight:'700', fontSize:'1rem', cursor:'pointer', transition:'all 0.3s'}}>
                {added ? '✓ Added to Cart!' : '🛒 Add to Cart'}
              </button>
              <button onClick={() => toggleWishlist(product)}
                style={{padding:'13px 20px', border:'1.5px solid #e2e8f0',
                  borderRadius:'8px', background:'#fff', cursor:'pointer',
                  fontSize:'1.2rem', color: isWishlisted ? '#ef4444' : '#94a3b8'}}>
                {isWishlisted ? '♥' : '♡'}
              </button>
            </div>
            <div style={{marginTop:'1.5rem', padding:'1rem', background:'#f8fafc',
              borderRadius:'8px', fontSize:'0.82rem', color:'#64748b'}}>
              ✅ Free delivery on orders above $50 &nbsp;|&nbsp;
              🔄 Easy 30-day returns &nbsp;|&nbsp;
              🔒 Secure payment
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{borderBottom:'2px solid #e2e8f0', marginBottom:'1.5rem'}}>
          {['description','reviews'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              style={{padding:'10px 24px', border:'none', background:'none',
                fontWeight:'600', fontSize:'0.9rem', cursor:'pointer',
                color: tab===t ? '#2563eb' : '#94a3b8',
                borderBottom: tab===t ? '2px solid #2563eb' : '2px solid transparent',
                marginBottom:'-2px', textTransform:'capitalize'}}>
              {t === 'description' ? 'Description' : `Reviews (${product.reviews})`}
            </button>
          ))}
        </div>
        {tab === 'description' ? (
          <p style={{color:'#64748b', lineHeight:'2', maxWidth:'700px'}}>{product.description}</p>
        ) : (
          <div style={{color:'#94a3b8', fontStyle:'italic'}}>
            Showing top reviews for {product.name}...
            <div style={{marginTop:'1rem', background:'#f8fafc',
              padding:'1rem', borderRadius:'8px', color:'#334155'}}>
              <strong>★★★★★ Excellent product!</strong>
              <p style={{marginTop:'0.4rem', fontSize:'0.88rem'}}>
                Really happy with this purchase. Great quality and fast delivery!
              </p>
            </div>
          </div>
        )}

        {/* Related */}
        {related.length > 0 && (
          <div style={{marginTop:'3rem'}}>
            <h3 style={{fontSize:'1.2rem', fontWeight:'700', color:'#1e293b',
              marginBottom:'1rem'}}>Related Products</h3>
            <div className="products-grid">
              {related.map(p => (
                <div key={p.id} className="product-card"
                  onClick={() => navigate(`/products/${p.id}`)}>
                  <div className="product-img-wrap">
                    <img src={p.image} alt={p.name} />
                  </div>
                  <div className="product-info">
                    <div className="product-name">{p.name}</div>
                    <div className="product-price">
                      <span className="price-current">${p.price}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProductDetail;