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

// ----- Helpers -----
function escapeHTML(text) {
  const div = document.createElement('div');
  div.textContent = text == null ? '' : String(text);
  return div.innerHTML;
}

// ----- Create one meal card -----
function createMealCard(meal) {
  const col = document.createElement('div');
  col.className = 'col-sm-6 col-lg-4';

  col.innerHTML = `
    <div class="card meal-card h-100">
      <div class="meal-img-wrap">
        <img src="${escapeHTML(meal.strMealThumb)}" alt="${escapeHTML(meal.strMeal)}" loading="lazy">
        <span class="meal-id"><i class="bi bi-hash"></i>ID: ${escapeHTML(meal.idMeal)}</span>
      </div>
      <div class="card-body d-flex flex-column">
        <h5 class="card-title">${escapeHTML(meal.strMeal)}</h5>
        <div class="mb-2">
          <span class="meal-badge badge-cat"><i class="bi bi-tag"></i> ${escapeHTML(meal.strCategory || 'N/A')}</span>
          <span class="meal-badge badge-area"><i class="bi bi-geo-alt"></i> ${escapeHTML(meal.strArea || 'N/A')}</span>
        </div>
        <h6 class="small fw-semibold text-dark mb-1"><i class="bi bi-journal-text"></i> Instructions</h6>
        <p class="meal-instructions mb-0">${escapeHTML(meal.strInstructions)}</p>
      </div>
    </div>`;
  return col;
}

// ----- Render meals -----
function renderMeals(meals) {
  meals.forEach(meal => resultsEl.appendChild(createMealCard(meal)));
}

// ----- Search handler -----
async function handleSearch(event) {
  event.preventDefault();
  const term = searchInput.value.trim();
  if (!term) return;

  const meals = await fetchMeals(term);
  statusArea.textContent = meals.length + ' meals found for "' + term + '"';
  renderMeals(meals);
}

searchForm.addEventListener('submit', handleSearch);
