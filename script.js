// ===== MealFinder - TheMealDB search =====
const API_URL = 'https://www.themealdb.com/api/json/v1/1/search.php?s=';

// DOM elements
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const countInput = document.getElementById('count-input');
const resultsEl = document.getElementById('results');
const statusArea = document.getElementById('status-area');

// ----- Fetch meals from API -----
async function fetchMeals(term) {
  const response = await fetch(API_URL + encodeURIComponent(term));
  if (!response.ok) {
    throw new Error('Network response was not ok (' + response.status + ')');
  }
  const data = await response.json();
  return data.meals || [];
}

// ----- Search handler -----
async function handleSearch(event) {
  event.preventDefault();
  const term = searchInput.value.trim();
  if (!term) return;

  const meals = await fetchMeals(term);
  console.log(meals);
  statusArea.textContent = meals.length + ' meals found for "' + term + '"';
}

searchForm.addEventListener('submit', handleSearch);
