# MealFinder - MealDB Meal Search

A responsive meal search website built for the MIS455 final project. It uses the free
[TheMealDB](https://www.themealdb.com/api.php) search API:

```
https://www.themealdb.com/api/json/v1/1/search.php?s=<meal name>
```

## Features

- Header (navbar + hero) and footer
- Search any meal by name
- Choose **how many results** to show; only that many meals are displayed
- **SHOW ALL** button reveals the rest of the meals returned by the API
- Each meal shows its ID, name, image, category, area and cooking instructions
- A new search erases old results and starts again from the top of the page
- Recipe details pop-up with ingredients and a YouTube link
- Loading spinner, "no meals found" and error messages
- Quick search tags and a back-to-top button
- Styled with Bootstrap 5, Bootstrap Icons and Google Fonts; fully responsive

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `style.css` | Custom styles on top of Bootstrap |
| `script.js` | API calls, rendering, SHOW ALL logic |

## Run locally

Open `index.html` in a browser. No build step is needed.

## Live site

Hosted on Netlify.
