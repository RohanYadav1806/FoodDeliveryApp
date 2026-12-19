import FoodCard from '../components/FoodCard';
import Icon from '../components/Icon';

export default function Menu({
  loading,
  filters,
  currentFilter,
  setCurrentFilter,
  search,
  setSearch,
  filteredFoods,
  onAddToCart,
}) {
  return (
    <section id="page-menu" className="page-section">
      <div className="container">
        <h2 className="section-title">Our Menu</h2>
        <p className="section-subtitle">Discover all the delicious options available</p>

        <div className="menu-controls">
          <div className="search-box">
            <span className="search-icon"><Icon name="search" /></span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search for food..."
              aria-label="Search food menu"
            />
          </div>
          <div className="filter-tags">
            {filters.map((filter) => (
              <button
                type="button"
                className={`filter-tag ${currentFilter === filter ? 'active' : ''}`}
                key={filter}
                onClick={() => setCurrentFilter(filter)}
              >
                {filter === 'all' ? 'All' : filter}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="loader"><div className="spinner" /></div>
        ) : filteredFoods.length ? (
          <div className="food-grid">
            {filteredFoods.map((food) => <FoodCard key={food._id} food={food} onAdd={onAddToCart} />)}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">—</span>
            <h3>No food items found</h3>
            <p>Try a different search or filter</p>
          </div>
        )}
      </div>
    </section>
  );
}
