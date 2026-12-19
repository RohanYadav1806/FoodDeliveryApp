import { useState } from 'react';
import { foodEmoji, money } from '../data/formatters';

export default function FoodCard({ food, onAdd }) {
  const [imageFailed, setImageFailed] = useState(false);
  const useImage = food.imageUrl && !food.imageUrl.includes('similarpng') && !imageFailed;
  const available = food.isAvailabe !== false;
  const tag = food.foodTags || food.catgeory || '';

  return (
    <article className="food-card">
      <div className="food-card-image">
        {useImage ? (
          <img
            src={food.imageUrl}
            alt={food.title}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <span className="food-placeholder-emoji">{foodEmoji(food.title)}</span>
        )}
        <span className={`food-card-badge ${available ? '' : 'unavailable'}`}>
          {available ? 'Available' : 'Unavailable'}
        </span>
      </div>

      <div className="food-card-body">
        <h3 className="food-card-title">{food.title}</h3>
        <p className="food-card-desc">
          {food.description || 'Delicious food prepared with love'}
        </p>
        <div className="food-card-meta">
          <span className="food-rating">⭐ {food.rating || 5}</span>
          {tag && <span className="food-tag">{tag}</span>}
        </div>
        <div className="food-card-footer">
          <span className="food-price">{money(food.price)}</span>
          {available && (
            <button
              type="button"
              className="add-to-cart-btn"
              title="Add to cart"
              aria-label={`Add ${food.title} to cart`}
              onClick={() => onAdd(food)}
            >
              +
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
