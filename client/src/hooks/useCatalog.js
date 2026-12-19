import { useEffect, useState } from 'react';
import { DEFAULT_CATEGORIES, DEFAULT_FOODS, DEFAULT_RESTAURANTS } from '../data/defaults';
import { fetchCatalog } from '../services/catalogService';

export function useCatalog() {
  const [foods, setFoods] = useState(DEFAULT_FOODS);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [restaurants, setRestaurants] = useState(DEFAULT_RESTAURANTS);
  const [foodsLoading, setFoodsLoading] = useState(true);
  const [restaurantsLoading, setRestaurantsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function loadCatalog() {
      const [categoryResult, foodResult, restaurantResult] = await fetchCatalog();
      if (!isMounted) return;

      if (categoryResult.status === 'fulfilled' && categoryResult.value.categories?.length) {
        setCategories(categoryResult.value.categories);
      }
      if (foodResult.status === 'fulfilled' && foodResult.value.foods?.length) {
        setFoods(foodResult.value.foods);
      }
      if (restaurantResult.status === 'fulfilled' && restaurantResult.value.resturants?.length) {
        setRestaurants(restaurantResult.value.resturants);
      }

      setFoodsLoading(false);
      setRestaurantsLoading(false);
    }

    loadCatalog();
    return () => { isMounted = false; };
  }, []);

  return {
    foods,
    categories,
    restaurants,
    foodsLoading,
    restaurantsLoading,
  };
}
