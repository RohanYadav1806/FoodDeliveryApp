import { restaurantEmoji } from '../data/formatters';

export default function RestaurantCard({ restaurant }) {
  const emoji = restaurant.emoji || restaurantEmoji(restaurant.title);
  const isOpen = restaurant.isOpen !== false;

  return (
    <article className="restaurant-card">
      <div className="restaurant-banner">
        {restaurant.imageUrl ? <img src={restaurant.imageUrl} alt={restaurant.title} /> : emoji}
      </div>
      <div className="restaurant-card-body">
        <div className="restaurant-card-header">
          <div className="restaurant-logo">
            {restaurant.logoUrl ? <img src={restaurant.logoUrl} alt="" /> : emoji}
          </div>
          <div className="restaurant-info">
            <h3>{restaurant.title}</h3>
            <div className="restaurant-rating">
              ⭐ {restaurant.rating || 4.5}{' '}
              <span className="muted-inline">({restaurant.ratingCount || '0'} reviews)</span>
            </div>
          </div>
        </div>

        <span className={`restaurant-status ${isOpen ? 'open' : 'closed'}`}>
          {isOpen ? '● Open' : '● Closed'}
        </span>
        <div className="restaurant-details">
          <span className="restaurant-detail"><span>🕐</span> {restaurant.time || 'N/A'}</span>
          <span className="restaurant-detail">
            <span>📍</span> {restaurant.coords?.address || 'Location not specified'}
          </span>
          {restaurant.delivery && <span className="restaurant-detail"><span>🚚</span> Delivery</span>}
          {restaurant.pickup && <span className="restaurant-detail"><span>🏃</span> Pickup</span>}
        </div>
      </div>
    </article>
  );
}
