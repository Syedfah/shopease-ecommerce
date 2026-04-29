import React from 'react';
import { Link } from 'react-router-dom';
import products from '../data/products';
import ProductCard from '../components/ProductCard';

function Home({ addToCart, toggleWishlist, wishlist, search }) {
  const featured = search
    ? products.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase()) ||
        p.category.toLowerCase().includes(search.toLowerCase())
      )
    : products.slice(0, 8);

  return (
    <div className="page-wrap">
      {/* Hero */}
      <section className="hero-banner">
        <div className="container">
          <h1>Shop <span>Smart</span>, Live Better</h1>
          <p>Discover thousands of products at unbeatable prices. Quality guaranteed.</p>
          <div className="hero-btns">
            <Link to="/products" className="btn-accent">Shop Now</Link>
            <Link to="/products" className="btn-outline-white">View Deals</Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <div className="stats-bar">
        {[
          ['50K+', 'Products'],
          ['2M+',  'Customers'],
          ['Free', 'Shipping >$50'],
          ['24/7', 'Support'],
        ].map(([v, l]) => (
          <div key={l} className="stat-item">
            <strong>{v}</strong>{l}
          </div>
        ))}
      </div>

      {/* Categories */}
      <div className="category-section">
        <div className="category-title">Shop by Category</div>
        <div className="category-pills">
          {['Electronics','Clothing','Footwear','Bags',
            'Sports','Accessories','Kitchen'].map(cat => (
            <Link key={cat} to={`/products?cat=${cat}`}>
              <span className="cat-pill">{cat}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Products */}
      <div className="products-section">
        <div className="products-header">
          <h2>{search ? `Results for "${search}"` : 'Featured Products'}</h2>
          <Link to="/products">
            <button className="sort-select" style={{cursor:'pointer'}}>
              View All →
            </button>
          </Link>
        </div>
        {featured.length === 0 ? (
          <p style={{textAlign:'center',color:'#94a3b8',padding:'3rem'}}>
            No products found for "{search}"
          </p>
        ) : (
          <div className="products-grid">
            {featured.map(product => (
              <ProductCard key={product.id} product={product}
                addToCart={addToCart} toggleWishlist={toggleWishlist}
                wishlist={wishlist} />
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <footer className="shop-footer">
        <div className="footer-grid">
          <div className="footer-brand">
            <h3>Shop<span>Ease</span></h3>
            <p>Your one-stop destination for quality products at the best prices.</p>
          </div>
          {[
            {title:'Shop', links:['Electronics','Clothing','Footwear','Sports']},
            {title:'Help', links:['FAQ','Shipping','Returns','Track Order']},
            {title:'Company', links:['About Us','Careers','Blog','Contact']},
          ].map(col => (
            <div key={col.title} className="footer-col">
              <h4>{col.title}</h4>
              {col.links.map(l => <a key={l} href="#">{l}</a>)}
            </div>
          ))}
        </div>
        <div className="footer-bottom">
          <p>© 2026 ShopEase. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Home;