import { apiRequest } from './api';

// Keep the existing backend route names, including the legacy spelling.
export function fetchCategories() {
  return apiRequest('/category/getAll');
}

export function fetchFoods() {
  return apiRequest('/food/getAll');
}

export function fetchRestaurants() {
  return apiRequest('/resturant/getAll');
}

export function fetchCatalog() {
  return Promise.allSettled([fetchCategories(), fetchFoods(), fetchRestaurants()]);
}
