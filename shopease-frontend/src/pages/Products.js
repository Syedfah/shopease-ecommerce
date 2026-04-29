import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import products, { categories } from '../data/products';
import ProductCard from '../components/ProductCard';

function Products({ addToCart, toggleWishlist, wishlist, search }) {
  const location = useLocation();
  const urlCat   = new URLSearchParams(location.search).get('cat') || '';
  const [activeCategory, setActiveCategory] = useState(urlCat || 'All');
  const [sort, setSort] = useState('default');

  useEffect(() => {
    if (urlCat) setActiveCategory(urlCat);
  }, [urlCat]);

  let filtered = products.filter(p => {
    const matchCat  = activeCategory === 'All' || p.category === activeCategory;
    const matchSearch = !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  if (sort === 'low')     filtered = [...filtered].sort((a,b) => a.price - b.price);
  if (sort === 'high')    filtered = [...filtered].sort((a,b) => b.price - a.price);
  if (sort === 'rating')  filtered = [...filtered].sort((a,b) => b.rating - a.rating);
  if (sort === 'discount')filtered = [...filtered].sort((a,b) => b.discount - a.discount);

  return (
    <div className="page-wrap">
      <div className="category-section">
        <div className="category-title">All Products</div>
        <div className="category-pills">
          {categories.map(cat => (
            <button key={cat}
              className={`cat-pill ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}>
              {cat}
            </button>
          ))}
        </div>
      </div>
      <div className="products-section">
        <div className="products-header">
          <h2>{filtered.length} Products
            {activeCategory !== 'All' && ` in ${activeCategory}`}
            {search && ` matching "${search}"`}
          </h2>
          <select className="sort-select" value={sort}
            onChange={e => setSort(e.target.value)}>
            <option value="default">Sort: Default</option>
            <option value="low">Price: Low to High</option>
            <option value="high">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="discount">Biggest Discount</option>
          </select>
        </div>
        {filtered.length === 0 ? (
          <p style={{textAlign:'center',color:'#94a3b8',padding:'3rem'}}>
            No products found.
          </p>
        ) : (
          <div className="products-grid">
            {filtered.map(p => (
              <ProductCard key={p.id} product={p}
                addToCart={addToCart} toggleWishlist={toggleWishlist}
                wishlist={wishlist} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Products;