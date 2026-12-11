// ===== MealFinder - TheMealDB search =====
const API_URL = 'https://www.themealdb.com/api/json/v1/1/search.php?s=';

// DOM elements
const searchForm = document.getElementById('search-form');
const searchInput = document.getElementById('search-input');
const countInput = document.getElementById('count-input');
const searchBtn = document.getElementById('search-btn');
const resultsEl = document.getElementById('results');
const statusArea = document.getElementById('status-area');
const resultsInfo = document.getElementById('results-info');
const showAllBtn = document.getElementById('show-all-btn');
const backToTopBtn = document.getElementById('back-to-top');
const navbar = document.querySelector('.main-nav');

// Store all meals from the last search
let allMeals = [];
let shownCount = 0;
let currentTerm = '';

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

function getIngredients(meal) {
  const list = [];
  for (let i = 1; i <= 20; i++) {
    const ing = meal['strIngredient' + i];
    const measure = meal['strMeasure' + i];
    if (ing && ing.trim()) {
      list.push({ name: ing.trim(), measure: measure ? measure.trim() : '' });
    }
  }
  return list;
}

// ----- Create one meal card -----
function createMealCard(meal, index) {
  const col = document.createElement('div');
  col.className = 'col-sm-6 col-lg-4';

  const tags = meal.strTags
    ? meal.strTags.split(',').filter(t => t.trim()).slice(0, 3)
        .map(t => `<span class="meal-badge badge-tag">#${escapeHTML(t.trim())}</span>`).join('')
    : '';

  col.innerHTML = `
    <div class="card meal-card h-100" style="animation-delay:${(index % 12) * 0.06}s">
      <div class="meal-img-wrap">
        <img src="${escapeHTML(meal.strMealThumb)}/medium" alt="${escapeHTML(meal.strMeal)}" loading="lazy"
             onerror="this.onerror=null;this.src='${escapeHTML(meal.strMealThumb)}';">
        <span class="meal-id"><i class="bi bi-hash"></i>ID: ${escapeHTML(meal.idMeal)}</span>
      </div>
      <div class="card-body d-flex flex-column">
        <h5 class="card-title">${escapeHTML(meal.strMeal)}</h5>
        <div class="mb-2">
          <span class="meal-badge badge-cat"><i class="bi bi-tag"></i> ${escapeHTML(meal.strCategory || 'N/A')}</span>
          <span class="meal-badge badge-area"><i class="bi bi-geo-alt"></i> ${escapeHTML(meal.strArea || 'N/A')}</span>
          ${tags}
        </div>
        <h6 class="small fw-semibold text-dark mb-1"><i class="bi bi-journal-text"></i> Instructions</h6>
        <p class="meal-instructions mb-3">${escapeHTML(meal.strInstructions)}</p>
        <button type="button" class="btn btn-brand details-btn mt-auto" data-id="${escapeHTML(meal.idMeal)}">
          <i class="bi bi-book"></i> View Full Recipe
        </button>
      </div>
    </div>`;
  return col;
}

// ----- Render a range of meals -----
function renderMeals(meals, startIndex) {
  const fragment = document.createDocumentFragment();
  meals.forEach((meal, i) => fragment.appendChild(createMealCard(meal, startIndex + i)));
  resultsEl.appendChild(fragment);
}

function updateResultsInfo() {
  resultsInfo.classList.remove('d-none');
  resultsInfo.innerHTML = `
    <span>Showing <strong>${shownCount}</strong> of <strong>${allMeals.length}</strong>
      meal${allMeals.length === 1 ? '' : 's'} for "<strong>${escapeHTML(currentTerm)}</strong>"</span>
    <span class="small text-muted"><i class="bi bi-info-circle"></i> Tap "View Full Recipe" for ingredients</span>`;

  // SHOW ALL only when there are hidden meals
  showAllBtn.classList.toggle('d-none', shownCount >= allMeals.length);
}

// ----- Status messages -----
function showLoading() {
  statusArea.innerHTML = `
    <div class="status-box">
      <div class="spinner-border text-brand" role="status"></div>
      <p class="mt-3 mb-0">Searching delicious meals...</p>
    </div>`;
}

function showMessage(icon, title, text) {
  statusArea.innerHTML = `
    <div class="status-box">
      <i class="bi ${icon}"></i>
      <h4 class="mt-3">${title}</h4>
      <p class="mb-0">${text}</p>
    </div>`;
}

// ----- Clear old results -----
function clearResults() {
  resultsEl.innerHTML = '';
  statusArea.innerHTML = '';
  resultsInfo.classList.add('d-none');
  resultsInfo.innerHTML = '';
  showAllBtn.classList.add('d-none');
  allMeals = [];
  shownCount = 0;
}

// ----- Search handler -----
async function handleSearch(event) {
  if (event) event.preventDefault();

  const term = searchInput.value.trim();
  const count = parseInt(countInput.value, 10);

  // Erase previous results and go back to the top of the page
  clearResults();
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (!term) {
    searchInput.classList.add('is-invalid');
    showMessage('bi-pencil-square', 'Type a meal name', 'Please enter something to search, like "chicken".');
    return;
  }
  searchInput.classList.remove('is-invalid');

  if (isNaN(count) || count < 1) {
    countInput.classList.add('is-invalid');
    showMessage('bi-123', 'How many results?', 'Please enter a number of results of 1 or more.');
    return;
  }
  countInput.classList.remove('is-invalid');

  currentTerm = term;
  searchBtn.disabled = true;
  showLoading();

  try {
    const meals = await fetchMeals(term);
    statusArea.innerHTML = '';

    if (meals.length === 0) {
      showMessage('bi-emoji-frown', 'No meals found', `We couldn't find any meal for "${escapeHTML(term)}". Try another word.`);
      return;
    }

    allMeals = meals;
    shownCount = Math.min(count, allMeals.length);
    renderMeals(allMeals.slice(0, shownCount), 0);
    updateResultsInfo();
  } catch (error) {
    console.error(error);
    showMessage('bi-wifi-off', 'Something went wrong', 'Could not load meals. Please check your connection and try again.');
  } finally {
    searchBtn.disabled = false;
  }
}

// ----- SHOW ALL handler -----
function handleShowAll() {
  const remaining = allMeals.slice(shownCount);
  renderMeals(remaining, shownCount);
  shownCount = allMeals.length;
  updateResultsInfo();
}

// ----- Details modal -----
const mealModalEl = document.getElementById('meal-modal');
const mealModal = new bootstrap.Modal(mealModalEl);

function openMealModal(id) {
  const meal = allMeals.find(m => m.idMeal === id);
  if (!meal) return;

  const ingredients = getIngredients(meal)
    .map(i => `<li><i class="bi bi-check2-circle me-1"></i>${escapeHTML(i.measure)} ${escapeHTML(i.name)}</li>`)
    .join('');

  document.getElementById('meal-modal-title').textContent = meal.strMeal;
  document.getElementById('meal-modal-body').innerHTML = `
    <img src="${escapeHTML(meal.strMealThumb)}" alt="${escapeHTML(meal.strMeal)}" class="modal-meal-img mb-3">
    <div class="mb-3">
      <span class="meal-badge badge-tag"><i class="bi bi-hash"></i> ID: ${escapeHTML(meal.idMeal)}</span>
      <span class="meal-badge badge-cat"><i class="bi bi-tag"></i> ${escapeHTML(meal.strCategory || 'N/A')}</span>
      <span class="meal-badge badge-area"><i class="bi bi-geo-alt"></i> ${escapeHTML(meal.strArea || 'N/A')}</span>
    </div>
    <div class="row g-4">
      <div class="col-md-5">
        <h6 class="fw-bold"><i class="bi bi-basket"></i> Ingredients</h6>
        <ul class="list-unstyled ingredient-list">${ingredients}</ul>
      </div>
      <div class="col-md-7">
        <h6 class="fw-bold"><i class="bi bi-journal-text"></i> Cooking Instructions</h6>
        <p class="modal-instructions">${escapeHTML(meal.strInstructions)}</p>
        ${meal.strYoutube ? `<a href="${escapeHTML(meal.strYoutube)}" target="_blank" rel="noopener" class="btn btn-danger btn-sm rounded-pill"><i class="bi bi-youtube"></i> Watch on YouTube</a>` : ''}
      </div>
    </div>`;
  mealModal.show();
}

// ----- Event listeners -----
searchForm.addEventListener('submit', handleSearch);
showAllBtn.addEventListener('click', handleShowAll);

resultsEl.addEventListener('click', (e) => {
  const btn = e.target.closest('.details-btn');
  if (btn) openMealModal(btn.dataset.id);
});

document.querySelectorAll('.tag-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    searchInput.value = btn.dataset.term;
    handleSearch();
  });
});

window.addEventListener('scroll', () => {
  const y = window.scrollY;
  navbar.classList.toggle('scrolled', y > 50);
  backToTopBtn.classList.toggle('show', y > 400);
});

backToTopBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

document.getElementById('year').textContent = new Date().getFullYear();
