export const DEFAULT_CATEGORIES = [
  { _id: 'cat-pizza', title: 'Pizza' },
  { _id: 'cat-burger', title: 'Burgers' },
  { _id: 'cat-sushi', title: 'Sushi' },
  { _id: 'cat-pasta', title: 'Pasta' },
  { _id: 'cat-salad', title: 'Salads' },
  { _id: 'cat-dessert', title: 'Desserts' },
  { _id: 'cat-drinks', title: 'Drinks' },
  { _id: 'cat-biryani', title: 'Biryani' },
];

export const DEFAULT_FOODS = [
  { _id: 'f1', title: 'Margherita Pizza', description: 'Classic Italian pizza with fresh mozzarella, basil & tomato sauce', price: 299, foodTags: 'Pizza', catgeory: 'Pizza', rating: 5, isAvailabe: true },
  { _id: 'f2', title: 'Classic Cheeseburger', description: 'Juicy beef patty with melted cheddar, lettuce, tomato & special sauce', price: 199, foodTags: 'Burgers', catgeory: 'Burgers', rating: 4, isAvailabe: true },
  { _id: 'f3', title: 'Salmon Sushi Roll', description: 'Fresh salmon, avocado, cucumber wrapped in seasoned rice & nori', price: 449, foodTags: 'Sushi', catgeory: 'Sushi', rating: 5, isAvailabe: true },
  { _id: 'f4', title: 'Chicken Alfredo Pasta', description: 'Creamy fettuccine alfredo with grilled chicken breast & parmesan', price: 349, foodTags: 'Pasta', catgeory: 'Pasta', rating: 4, isAvailabe: true },
  { _id: 'f5', title: 'Caesar Salad', description: 'Crisp romaine lettuce, parmesan, croutons & creamy caesar dressing', price: 179, foodTags: 'Salads', catgeory: 'Salads', rating: 4, isAvailabe: true },
  { _id: 'f6', title: 'Chocolate Lava Cake', description: 'Warm molten chocolate cake with a gooey center & vanilla ice cream', price: 149, foodTags: 'Desserts', catgeory: 'Desserts', rating: 5, isAvailabe: true },
  { _id: 'f7', title: 'Pepperoni Pizza', description: 'Loaded with premium pepperoni, mozzarella & tangy tomato sauce', price: 349, foodTags: 'Pizza', catgeory: 'Pizza', rating: 5, isAvailabe: true },
  { _id: 'f8', title: 'Mango Smoothie', description: 'Fresh mango blended with yogurt, honey, and ice for a tropical treat', price: 99, foodTags: 'Drinks', catgeory: 'Drinks', rating: 4, isAvailabe: true },
  { _id: 'f9', title: 'Chicken Biryani', description: 'Aromatic basmati rice layered with spiced chicken, saffron & herbs', price: 249, foodTags: 'Biryani', catgeory: 'Biryani', rating: 5, isAvailabe: true },
  { _id: 'f10', title: 'BBQ Bacon Burger', description: 'Smoky BBQ sauce, crispy bacon, onion rings & melted cheese', price: 229, foodTags: 'Burgers', catgeory: 'Burgers', rating: 4, isAvailabe: true },
  { _id: 'f11', title: 'Tiramisu', description: 'Classic Italian dessert with espresso-soaked ladyfingers & mascarpone', price: 199, foodTags: 'Desserts', catgeory: 'Desserts', rating: 5, isAvailabe: true },
  { _id: 'f12', title: 'Veggie Supreme Pizza', description: 'Bell peppers, mushrooms, olives, onions & fresh tomatoes on cheese', price: 279, foodTags: 'Pizza', catgeory: 'Pizza', rating: 4, isAvailabe: true },
];

export const DEFAULT_RESTAURANTS = [
  { _id: 'r1', title: 'Pizza Palace', time: '9AM - 11PM', pickup: true, delivery: true, isOpen: true, rating: 4.8, ratingCount: '2.5K', coords: { address: 'Mumbai, India' } },
  { _id: 'r2', title: 'Burger Barn', time: '10AM - 10PM', pickup: true, delivery: true, isOpen: true, rating: 4.6, ratingCount: '1.8K', coords: { address: 'Delhi, India' } },
  { _id: 'r3', title: 'Sushi Master', time: '11AM - 9PM', pickup: false, delivery: true, isOpen: true, rating: 4.9, ratingCount: '3.2K', coords: { address: 'Bangalore, India' } },
  { _id: 'r4', title: 'Pasta Paradise', time: '10AM - 10PM', pickup: true, delivery: true, isOpen: false, rating: 4.5, ratingCount: '1.2K', coords: { address: 'Pune, India' } },
  { _id: 'r5', title: 'Biryani House', time: '11AM - 11PM', pickup: true, delivery: true, isOpen: true, rating: 4.7, ratingCount: '4.1K', coords: { address: 'Hyderabad, India' } },
  { _id: 'r6', title: 'Sweet Treats Bakery', time: '8AM - 9PM', pickup: true, delivery: false, isOpen: true, rating: 4.4, ratingCount: '900', coords: { address: 'Chennai, India' } },
];

export const ORDERING_HIGHLIGHTS = [
  {
    title: 'Direct ordering',
    subtitle: 'Placed through Flavour Fusion',
    desc: 'Orders are submitted to this application and saved in your account history.',
    tag: 'IN-APP ORDER',
    color: 'offer-orange',
  },
  {
    title: 'Cash on Delivery',
    subtitle: 'Current payment method',
    desc: 'Payment stays pending until an administrator confirms that cash has been received.',
    tag: 'PAYMENT',
    color: 'offer-green',
  },
  {
    title: 'Order history',
    subtitle: 'Review your saved orders',
    desc: 'Sign in to view orders and their latest preparation status in your account.',
    tag: 'ORDER TRACKING',
    color: 'offer-blue',
  },
];
