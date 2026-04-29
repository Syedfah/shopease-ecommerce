import React from 'react';
import { Link, useNavigate } from 'react-router-dom';

function Navbar({ cartCount, wishlistCount, onCartOpen, search, setSearch }) {
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate('/products');
  };

  return (
    <nav className="shop-navbar">
      <div className="nav-inner">
        <Link to="/" className="nav-logo">
          Shop<span>Ease</span>
        </Link>
        <form className="nav-search" onSubmit={handleSearch}>
          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button type="submit">Search</button>
        </form>
        <div className="nav-actions">
          <Link to="/wishlist">
            <button className="nav-icon-btn">
              ♡
              {wishlistCount > 0 && (
                <span className="badge-count">{wishlistCount}</span>
              )}
            </button>
          </Link>
          <button className="nav-icon-btn" onClick={onCartOpen}>
            🛒
            {cartCount > 0 && (
              <span className="badge-count">{cartCount}</span>
            )}
          </button>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;