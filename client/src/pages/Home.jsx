import FoodCard from '../components/FoodCard';
import { ORDERING_HIGHLIGHTS } from '../data/defaults';
import { categoryEmoji, foodEmoji, money } from '../data/formatters';

export default function Home({
  foods,
  categories,
  onAddToCart,
  navigateTo,
  onSelectCategory,
}) {
  const trendingFoods = [foods[0], foods[8], foods[6]].filter(Boolean);

  return (
    <div id="page-home">
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <div className="hero-badge">#1 Food Delivery Platform</div>
            <h1 className="hero-title">Delicious Food,<br /><span className="highlight">Delivered Fast</span></h1>
            <p className="hero-description">
              Order from top-rated restaurants near you. Fresh ingredients, amazing flavours,
              and lightning-fast delivery right to your doorstep.
            </p>
            <div className="hero-actions">
              <button type="button" className="btn btn-primary" onClick={() => navigateTo('menu')}>Explore Menu</button>
              <button type="button" className="btn btn-secondary" onClick={() => navigateTo('restaurants')}>View Restaurants</button>
            </div>
            <div className="hero-stats">
              <div className="stat-item"><div className="stat-number">500+</div><div className="stat-label">Food Items</div></div>
              <div className="stat-item"><div className="stat-number">100+</div><div className="stat-label">Restaurants</div></div>
              <div className="stat-item"><div className="stat-number">50K+</div><div className="stat-label">Happy Customers</div></div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-wrapper">
              <div className="hero-circle"><span className="hero-food-emoji">🍔</span></div>
              <div className="floating-card card-1">
                <div className="card-icon green">✅</div>
                <div className="card-text"><strong>Order Confirmed</strong><span>Your food is on the way</span></div>
              </div>
              <div className="floating-card card-2">
                <div className="card-icon orange">⭐</div>
                <div className="card-text"><strong>4.9 Rating</strong><span>10K+ reviews</span></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">Ordering at a glance</h2>
          <p className="section-subtitle">How ordering and payment work in this version of Flavour Fusion</p>
          <div className="offers-scroll">
            {ORDERING_HIGHLIGHTS.map((highlight) => (
              <article className={`offer-card ${highlight.color}`} key={highlight.tag}>
                <span className="offer-badge">{highlight.tag}</span>
                <h3>{highlight.title}</h3>
                <p><strong>{highlight.subtitle}.</strong> {highlight.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-no-top">
        <div className="container">
          <h2 className="section-title">Trending Now</h2>
          <p className="section-subtitle">Most ordered dishes this week</p>
          <div className="trending-grid">
            {trendingFoods.map((food, index) => (
              <article
                className="trending-card"
                key={food._id}
                onClick={() => navigateTo('menu')}
                role="button"
                tabIndex="0"
                onKeyDown={(event) => event.key === 'Enter' && navigateTo('menu')}
              >
                <span className="trending-rank">#{index + 1}</span>
                <div className="trending-image">{foodEmoji(food.title)}</div>
                <div className="trending-body">
                  <h3>{food.title}</h3>
                  <div className="trending-meta">
                    <span>⭐ {food.rating || 5}</span>
                    <span>{food.foodTags || food.catgeory || ''}</span>
                  </div>
                  <span className="trending-price">{money(food.price)}</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section direct-order-section">
        <div className="container">
          <h2 className="section-title">Order with Flavour Fusion</h2>
          <p className="section-subtitle">
            Orders are handled inside this application. External Swiggy and Zepto ordering integrations are not configured.
          </p>
          <div className="direct-order-panel">
            <div>
              <h3>One place for your food orders</h3>
              <p>Browse the menu, place an order, and review it from your account. No third-party platform is selected or contacted.</p>
            </div>
            <button type="button" className="btn btn-primary" onClick={() => navigateTo('menu')}>
              Browse Menu
            </button>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">Browse Categories</h2>
          <p className="section-subtitle">Explore our wide range of food categories</p>
          <div className="categories-grid">
            {categories.map((category) => (
              <button
                type="button"
                className="category-card"
                key={category._id || category.title}
                onClick={() => onSelectCategory(category.title)}
              >
                <span className="category-icon">{category.emoji || categoryEmoji(category.title)}</span>
                <span className="category-name">{category.title}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-no-top">
        <div className="container">
          <h2 className="section-title">Popular Right Now</h2>
          <p className="section-subtitle">Most ordered dishes by our customers</p>
          <div className="food-grid">
            {foods.slice(0, 6).map((food) => (
              <FoodCard key={food._id} food={food} onAdd={onAddToCart} />
            ))}
          </div>
          <div className="centered-action">
            <button type="button" className="btn btn-outline" onClick={() => navigateTo('menu')}>View Full Menu →</button>
          </div>
        </div>
      </section>
{/* 
      <section className="section steps-section">
        <div className="container">
          <h2 className="section-title centered-title">How It Works</h2>
          <p className="section-subtitle centered-title">Three simple steps to get your food</p>
          <div className="steps-grid">
            <article className="step-card"><div className="step-number">1</div><h3>Choose Your Food</h3><p>Browse through our menu and pick your favourite dishes.</p></article>
            <article className="step-card"><div className="step-number">2</div><h3>Place Your Order</h3><p>Submit your order through this app; payment stays pending until receipt is confirmed.</p></article>
            <article className="step-card"><div className="step-number">3</div><h3>Track Your Orders</h3><p>Check your order history and status from your account.</p></article>
          </div>
        </div>
      </section> */}
    </div>
  );
}
