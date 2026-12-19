import RestaurantCard from '../components/RestaurantCard';

export default function Restaurants({ restaurants, loading }) {
  return (
    <section id="page-restaurants" className="page-section">
      <div className="container">
        <h2 className="section-title">Restaurants</h2>
        <p className="section-subtitle">Explore restaurants near you</p>

        {loading ? (
          <div className="loader"><div className="spinner" /></div>
        ) : restaurants.length ? (
          <div className="restaurant-grid">
            {restaurants.map((restaurant) => (
              <RestaurantCard restaurant={restaurant} key={restaurant._id} />
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <span className="empty-icon">—</span>
            <h3>No restaurants found</h3>
            <p>Check back later</p>
          </div>
        )}
      </div>
    </section>
  );
}
