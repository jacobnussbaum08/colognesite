import { average, matchFilter, scoreLabel } from "./lib/utils.js";
import {
  findBestListBySlug,
  findFragranceById,
  listBestLists,
  listFragrances,
} from "./services/fragranceRepository.js";

const root = document.getElementById("root");
const fragrances = listFragrances();

const state = {
  searchValue: "",
  filters: {
    brand: "All",
    season: "All",
    time: "All",
    style: "All",
    occasion: "All",
    performance: "All",
    budget: "All",
    hasDupes: "All",
  },
  answers: {
    budget: "",
    occasion: "",
    style: "",
    weather: "",
    priority: "",
  },
  quizResults: [],
};

window.addEventListener("hashchange", renderApp);
document.addEventListener("click", handleClick);
document.addEventListener("submit", handleSubmit);
document.addEventListener("input", handleInput);
document.addEventListener("change", handleChange);

if (!window.location.hash) {
  window.location.hash = "#/";
} else {
  renderApp();
}

function renderApp() {
  const route = getRoute();
  root.innerHTML = `
    <div class="app-shell">
      ${renderHeader(route)}
      <main>${renderRoute(route)}</main>
    </div>
  `;
}

function renderHeader(route) {
  return `
    <header class="site-header">
      <button class="brand" data-nav="#/">
        <span class="brand__mark">S</span>
        <div>
          <strong>Scentwise</strong>
          <small>Buy fragrances smarter</small>
        </div>
      </button>
      <nav class="site-nav">
        <button data-nav="#/explore">Explore</button>
        <button data-nav="#/lists/best-summer-fragrances">Best Lists</button>
        <button data-nav="#/quiz">Quiz</button>
      </nav>
    </header>
  `;
}

function renderRoute(route) {
  if (route.page === "home") return renderHomePage();
  if (route.page === "explore") return renderExplorePage();
  if (route.page === "quiz") return renderQuizPage();
  if (route.page === "fragrance") {
    const fragrance = findFragranceById(route.id);
    return fragrance ? renderFragranceDetailPage(fragrance) : renderNotFound();
  }
  if (route.page === "compare") {
    const fragrance = findFragranceById(route.id);
    const dupe = fragrance?.dupes.find((item) => item.slug === route.dupeSlug);
    return fragrance && dupe ? renderDupeComparisonPage(fragrance, dupe) : renderNotFound();
  }
  if (route.page === "list") {
    const list = findBestListBySlug(route.slug) || listBestLists()[0];
    return renderBestListPage(list);
  }
  return renderNotFound();
}

function renderHomePage() {
  const featured = [...fragrances].sort((a, b) => b.buyScore - a.buyScore).slice(0, 4);
  const trending = [...fragrances].sort((a, b) => b.compliments - a.compliments).slice(0, 4);
  const dupes = fragrances.filter((fragrance) => fragrance.dupes.length).slice(0, 3);
  const cheap = fragrances.filter((fragrance) => fragrance.budget === "Under $50").slice(0, 4);
  const luxury = fragrances.filter((fragrance) => fragrance.budget === "Luxury" || fragrance.priceRange.includes("$320")).slice(0, 4);
  const everyday = fragrances.filter((fragrance) => fragrance.bestFor.includes("Everyday")).slice(0, 4);

  return `
    <div class="page page--home">
      <section class="storefront">
        <div class="storefront__intro">
          <span class="eyebrow">Fragrance library</span>
          <h1>Fragrances worth buying, without the clutter.</h1>
          <p>Browse it like a product catalog. Open any bottle to see if people will like it, when it works best, and whether there is a cheaper dupe.</p>
        </div>
        <div class="storefront__search card">
          ${renderSearchBar("Search Dior Sauvage, LV Imagination, YSL Y...")}
          <div class="quick-actions">
            ${renderQuickNav("Best for School", "#/lists/best-school-colognes")}
            ${renderQuickNav("Best Summer", "#/lists/best-summer-fragrances")}
            ${renderQuickNav("Date Night", "#/lists/best-date-night-fragrances")}
            ${renderQuickNav("Under $50", "#/lists/best-cheap-fragrances")}
            ${renderQuickNav("Best Dupes", "#/lists/best-dupes")}
            ${renderQuickNav("Most Complimented", "#/lists/most-complimented-fragrances")}
          </div>
        </div>
      </section>

      <section class="featured-strip">
        <article class="card product-spotlight">
          <div class="product-spotlight__copy">
            <span class="eyebrow">Editor pick</span>
            <h2>${featured[0].name}</h2>
            <p>${featured[0].description}</p>
            <div class="hero__stats">
              ${renderScoreBadge("Buy Score", featured[0].buyScore, "accent")}
              ${renderScoreBadge("Likeability", `${featured[0].likeability}/10`, "success")}
              ${renderScoreBadge("Price", featured[0].priceRange, "default")}
            </div>
            <div class="product-spotlight__actions">
              <button data-nav="#/fragrance/${featured[0].id}">View details</button>
              <button data-nav="#/compare/${featured[0].id}/${featured[0].dupes[0]?.slug || ""}" ${featured[0].dupes[0] ? "" : "disabled"}>See dupe</button>
            </div>
          </div>
          ${renderFragranceImage(featured[0])}
        </article>
        <div class="storefront-metrics">
          <div class="card storefront-metric">
            <strong>Should I buy this?</strong>
            <span>Every fragrance gets a buy score, value score, and simple reason why.</span>
          </div>
          <div class="card storefront-metric">
            <strong>Find it fast</strong>
            <span>Shop by season, occasion, price, and vibe instead of reading walls of text.</span>
          </div>
          <div class="card storefront-metric">
            <strong>Compare smarter</strong>
            <span>See dupes, price options, and quick pros and cons before spending money.</span>
          </div>
        </div>
      </section>

      ${renderShelf("Trending now", "Best-performing crowd pleasers right now.", trending)}
      ${renderShelf("Easy everyday", "Clean, wearable picks you can reach for without thinking.", everyday)}
      ${renderShelf("Best under $50", "Cheap buys that still feel worth owning.", cheap)}
      ${renderShelf("Luxury picks", "Premium bottles that feel polished from the first spray.", luxury)}
      ${renderSection("Best dupes", renderHomeDupes(dupes), "", "", "Cheaper alternatives that still make sense.")}

      <section class="card quiz-cta">
        <div>
          <span class="eyebrow">Need a shortcut?</span>
          <h2>Get five recommendations in under a minute.</h2>
          <p>Answer a few simple questions and skip straight to the fragrances that fit your budget and style.</p>
        </div>
        <button data-nav="#/quiz">Start quiz</button>
      </section>
    </div>
  `;
}

function renderExplorePage() {
  const filterOptions = {
    brand: [...new Set(fragrances.map((fragrance) => fragrance.brand))],
    season: ["Spring", "Summer", "Fall", "Winter"],
    time: ["Day", "Night"],
    style: ["Fresh", "Sweet", "Clean", "Spicy", "Woody", "Dark", "Fruity", "Vanilla"],
    occasion: ["School", "Work", "Date", "Gym", "Club", "Formal", "Everyday"],
    performance: ["Light", "Moderate", "Strong"],
    budget: ["Under $50", "Under $100", "Under $200", "Luxury"],
    hasDupes: ["Yes", "No"],
  };

  const query = state.searchValue.trim().toLowerCase();
  const filtered = fragrances.filter((fragrance) => {
    const matchesSearch =
      !query ||
      `${fragrance.brand} ${fragrance.name} ${fragrance.description} ${fragrance.simpleSmells.join(" ")}`
        .toLowerCase()
        .includes(query);
    const matchesBrand = matchFilter(fragrance.brand, state.filters.brand);
    const matchesSeason = state.filters.season === "All" || fragrance.season.includes(state.filters.season);
    const matchesTime =
      state.filters.time === "All" ||
      (state.filters.time === "Day" ? fragrance.seasonRatings.daytime >= 7 : fragrance.seasonRatings.night >= 7);
    const matchesStyle = state.filters.style === "All" || fragrance.style.includes(state.filters.style);
    const matchesOccasion = state.filters.occasion === "All" || fragrance.occasion.includes(state.filters.occasion);
    const matchesPerformance = matchFilter(fragrance.performance, state.filters.performance);
    const matchesBudget =
      state.filters.budget === "All" ||
      fragrance.budget === state.filters.budget ||
      (state.filters.budget === "Under $100" && fragrance.budget === "Under $50") ||
      (state.filters.budget === "Under $200" && ["Under $50", "Under $100"].includes(fragrance.budget));
    const matchesDupes =
      state.filters.hasDupes === "All" ||
      (state.filters.hasDupes === "Yes" ? fragrance.dupes.length > 0 : fragrance.dupes.length === 0);
    return matchesSearch && matchesBrand && matchesSeason && matchesTime && matchesStyle && matchesOccasion && matchesPerformance && matchesBudget && matchesDupes;
  });

  return `
    <div class="page">
      <section class="library-header card">
        <div>
          <span class="eyebrow">Library</span>
          <h1>Browse the fragrance library.</h1>
          <p>Use simple filters like Amazon-style shopping, then open the bottles that look right.</p>
        </div>
        <div class="library-header__side">
          ${renderSearchBar("Search fragrances...")}
          <div class="library-summary">
            ${renderScoreBadge("Showing", filtered.length, "accent")}
            ${renderScoreBadge("With dupes", fragrances.filter((item) => item.dupes.length).length, "success")}
          </div>
        </div>
      </section>
      <div class="explore-layout">
        ${renderFilterSidebar(filterOptions)}
        <section class="results-area">
          <div class="results-area__header">
            <strong>${filtered.length} fragrances</strong>
            <span>Buyer-first cards with price, vibe, longevity, and best season.</span>
          </div>
          <div class="library-grid">${filtered.map(renderLibraryCard).join("")}</div>
        </section>
      </div>
    </div>
  `;
}

function renderFragranceDetailPage(fragrance) {
  const primaryDupe = fragrance.dupes[0];
  return `
    <div class="page">
      <section class="detail-hero">
        ${renderFragranceImage(fragrance)}
        <div class="detail-hero__content">
          <span class="eyebrow">${fragrance.brand}</span>
          <h1>${fragrance.name}</h1>
          <p>${fragrance.description}</p>
          <div class="detail-hero__scores">
            ${renderBuyScoreCircle(fragrance.buyScore)}
            <div class="score-grid">
              ${renderScoreBadge("Likeability", `${fragrance.likeability}/10`, "accent")}
              ${renderScoreBadge("Longevity", `${fragrance.longevity}/10`, "default")}
              ${renderScoreBadge("Compliments", `${fragrance.compliments}/10`, "success")}
              ${renderScoreBadge("Value", `${fragrance.value}/10`, "default")}
            </div>
          </div>
        </div>
      </section>
      <div class="detail-layout">
        <div class="detail-main">
          ${renderSection("Season and time", renderSeasonGrid(fragrance.seasonRatings))}
          ${renderSection("Main smells", `<div class="chip-row">${fragrance.simpleSmells.map(renderSmellTag).join("")}</div>`, "", "", "Simple scent cues, not niche jargon.")}
          ${renderSection("Best for", `<div class="chip-row">${fragrance.bestFor.map(renderOccasionTag).join("")}</div>`)}
          <div class="decision-grid">
            ${renderDecisionCard("Who should buy this", fragrance.buyIf)}
            ${renderDecisionCard("Who should skip this", fragrance.avoidIf)}
          </div>
          ${renderSection("Price comparison", `<div class="card-grid card-grid--small">${fragrance.retailers.map(renderRetailerCard).join("")}</div>`, "", "", "Placeholder retailer data for now.")}
        </div>
        <aside class="detail-side">
          <section class="card quiz-side">
            <h3>Quick take</h3>
            <p>${fragrance.shortVibe}</p>
            <div class="side-metrics">
              <span>Best weather: ${fragrance.seasonRatings.summer >= fragrance.seasonRatings.winter ? "Warm" : "Cold"}</span>
              <span>Best time: ${fragrance.seasonRatings.daytime >= fragrance.seasonRatings.night ? "Day" : "Night"}</span>
              <span>Price: ${fragrance.priceRange}</span>
            </div>
          </section>
          <section class="card quiz-side">
            <h3>Dupes</h3>
            ${primaryDupe ? renderDupeCard(fragrance, primaryDupe) : `<p class="muted">No featured dupe yet for this one.</p>`}
          </section>
        </aside>
      </div>
    </div>
  `;
}

function renderDupeComparisonPage(fragrance, dupe) {
  const similaritySplit = [
    ["Overall similarity", dupe.similarityPercentage],
    ["Opening similarity", Math.min(96, dupe.similarityPercentage + 7)],
    ["After 1 hour similarity", Math.max(70, dupe.similarityPercentage - 6)],
    ["Longevity", fragrance.longevity >= 8 ? 78 : 71],
    ["Projection", fragrance.compliments >= 9 ? 82 : 74],
    ["Price value", Math.round(dupe.valueScore * 10)],
  ];

  return `
    <div class="page">
      <section class="comparison-header">
        <div>
          <span class="eyebrow">Original vs dupe</span>
          <h1>${fragrance.name} compared with ${dupe.name}</h1>
          <p>The dupe is very close at first but can shift a bit later. This page keeps the answer simple.</p>
        </div>
        <div class="comparison-score">${dupe.similarityPercentage}% match</div>
      </section>
      <section class="comparison-grid">
        <article class="card comparison-panel">
          <p>Original</p>
          <h2>${fragrance.name}</h2>
          <span>${fragrance.brand}</span>
          <div class="chip-row">${fragrance.simpleSmells.slice(0, 4).map(renderSmellTag).join("")}</div>
          <ul class="decision-list">
            <li>Smells smoother and more polished.</li>
            <li>Usually the better pick if you care about finish and quality.</li>
            <li>Costs more, but feels more complete.</li>
          </ul>
        </article>
        <article class="card comparison-panel comparison-panel--accent">
          <p>Dupe</p>
          <h2>${dupe.name}</h2>
          <span>${dupe.brand}</span>
          <div class="chip-row">${renderSmellTag("Cheaper")}${renderSmellTag("Close opening")}${renderSmellTag(dupe.longevityComparison)}</div>
          <ul class="decision-list">
            <li>${dupe.difference}</li>
            <li>Better if you care more about price than polish.</li>
            <li>Often the smarter buy for casual everyday use.</li>
          </ul>
        </article>
      </section>
      ${renderSection("Comparison breakdown", `<div class="comparison-bars">${similaritySplit.map(([label, value]) => renderPercentCard(label, value)).join("")}</div>`)}
      <section class="card best-choice">
        <h3>Best choice</h3>
        <p>${dupe.valueScore >= 9 ? "The dupe is better if you want to save money." : "The original is worth it if you want the smoother experience."}</p>
      </section>
    </div>
  `;
}

function renderQuizPage() {
  const questions = [
    ["budget", "What is your budget?", ["Under $50", "Under $100", "Under $200", "No budget"]],
    ["occasion", "When will you wear it most?", ["School", "Work", "Date", "Gym", "Club", "Everyday"]],
    ["style", "What style do you like?", ["Fresh", "Sweet", "Clean", "Spicy", "Woody", "Dark", "Vanilla"]],
    ["weather", "What weather do you need it for?", ["Hot weather", "Cold weather", "All year"]],
    ["priority", "What matters most?", ["Compliments", "Long lasting", "Cheap price", "Unique smell", "Safe everyday wear"]],
  ];

  return `
    <div class="page">
      <section class="section-heading">
        <div>
          <span class="eyebrow">Quiz</span>
          <h1>Find your next fragrance fast.</h1>
          <p>Five questions. Five recommendations. No fragrance nerd language required.</p>
        </div>
      </section>
      <div class="quiz-layout">
        <div class="quiz-questions">
          ${questions.map(([key, question, options]) => renderQuizQuestion(key, question, options)).join("")}
          <button class="primary-button" data-action="run-quiz">See my picks</button>
        </div>
        <aside class="card quiz-side">
          <h3>Your best matches</h3>
          ${
            state.quizResults.length
              ? `<div class="quiz-results">${state.quizResults.map(renderQuizResult).join("")}</div>`
              : `<p class="muted">Your top 5 recommendations will appear here.</p>`
          }
        </aside>
      </div>
    </div>
  `;
}

function renderBestListPage(list) {
  const picks = list.picks.map((id) => fragrances.find((fragrance) => fragrance.id === id)).filter(Boolean);
  return `
    <div class="page">
      <section class="section-heading">
        <div>
          <span class="eyebrow">Best list</span>
          <h1>${list.title}</h1>
          <p>Short, clean picks built around quick buying decisions.</p>
        </div>
      </section>
      <div class="best-list-layout">
        ${picks.map((fragrance, index) => renderBestListCard(fragrance, index + 1)).join("")}
      </div>
    </div>
  `;
}

function renderNotFound() {
  return `
    <section class="page card not-found">
      <h1>Page not found</h1>
      <p>The page you tried to open does not exist in this build yet.</p>
      <button data-nav="#/">Go home</button>
    </section>
  `;
}

function renderSearchBar(placeholder) {
  return `
    <form class="search-bar" data-form="search">
      <input name="search" value="${escapeAttribute(state.searchValue)}" placeholder="${escapeAttribute(placeholder)}" />
      <button type="submit">Search</button>
    </form>
  `;
}

function renderCards(items) {
  return `<div class="card-grid">${items.map(renderFragranceCard).join("")}</div>`;
}

function renderShelf(title, subtitle, items) {
  return renderSection(title, `<div class="shelf-row">${items.map(renderShelfCard).join("")}</div>`, "", "", subtitle);
}

function renderShelfCard(fragrance) {
  return `
    <article class="card shelf-card" data-nav="#/fragrance/${fragrance.id}">
      ${renderFragranceImage(fragrance, true)}
      <div class="shelf-card__body">
        <p>${fragrance.brand}</p>
        <h3>${fragrance.name}</h3>
        <span>${fragrance.shortVibe}</span>
        <div class="shelf-card__meta">
          <strong>${fragrance.buyScore}</strong>
          <small>${fragrance.priceRange}</small>
        </div>
      </div>
    </article>
  `;
}

function renderFragranceCard(fragrance) {
  const bestSeason = Object.entries({
    Spring: fragrance.seasonRatings.spring,
    Summer: fragrance.seasonRatings.summer,
    Fall: fragrance.seasonRatings.fall,
    Winter: fragrance.seasonRatings.winter,
  }).sort((a, b) => b[1] - a[1])[0][0];

  return `
    <article class="card fragrance-card">
      ${renderFragranceImage(fragrance, true)}
      <div class="fragrance-card__body">
        <div class="fragrance-card__topline">
          <p>${fragrance.brand}</p>
          ${renderScoreBadge("Buy Score", fragrance.buyScore, "accent")}
        </div>
        <h3>${fragrance.name}</h3>
        <p class="muted">${fragrance.shortVibe}</p>
        <div class="fragrance-card__meta">
          <span>Likeability ${fragrance.likeability}/10</span>
          <span>Longevity ${fragrance.longevity}/10</span>
          <span>Best season ${bestSeason}</span>
        </div>
        <div class="fragrance-card__footer">
          <span>${fragrance.priceRange}</span>
          <button data-nav="#/fragrance/${fragrance.id}">View Details</button>
        </div>
      </div>
    </article>
  `;
}

function renderLibraryCard(fragrance) {
  const bestSeason = Object.entries({
    Spring: fragrance.seasonRatings.spring,
    Summer: fragrance.seasonRatings.summer,
    Fall: fragrance.seasonRatings.fall,
    Winter: fragrance.seasonRatings.winter,
  }).sort((a, b) => b[1] - a[1])[0][0];

  return `
    <article class="card library-card">
      ${renderFragranceImage(fragrance, true)}
      <div class="library-card__body">
        <div class="library-card__topline">
          <div>
            <p>${fragrance.brand}</p>
            <h3>${fragrance.name}</h3>
          </div>
          ${renderScoreBadge("Buy Score", fragrance.buyScore, "accent")}
        </div>
        <p class="muted">${fragrance.shortVibe}</p>
        <div class="library-card__facts">
          <span>Likeability ${fragrance.likeability}/10</span>
          <span>Longevity ${fragrance.longevity}/10</span>
          <span>Best season ${bestSeason}</span>
          <span>${fragrance.priceRange}</span>
        </div>
        <div class="chip-row">
          ${fragrance.style.slice(0, 3).map(renderSmellTag).join("")}
        </div>
        <div class="library-card__actions">
          <button data-nav="#/fragrance/${fragrance.id}">View details</button>
          <button data-nav="#/compare/${fragrance.id}/${fragrance.dupes[0]?.slug || ""}" ${fragrance.dupes[0] ? "" : "disabled"}>View dupe</button>
        </div>
      </div>
    </article>
  `;
}

function renderFragranceImage(fragrance, compact = false) {
  return `
    <div class="fragrance-image ${compact ? "fragrance-image--compact" : ""}" style="background:${fragrance.image}">
      <span>${fragrance.brand}</span>
      <strong>${fragrance.name}</strong>
    </div>
  `;
}

function renderScoreBadge(label, value, tone) {
  return `<div class="score-badge score-badge--${tone}"><span>${label}</span><strong>${value}</strong></div>`;
}

function renderQuickNav(label, hash) {
  return `<button class="pill-button" data-nav="${hash}">${label}</button>`;
}

function renderSection(title, content, actionLabel = "", actionHash = "", subtitle = "") {
  return `
    <section class="page-section">
      <div class="page-section__header">
        <div>
          <h2>${title}</h2>
          ${subtitle ? `<p>${subtitle}</p>` : ""}
        </div>
        ${actionLabel ? `<button data-nav="${actionHash}">${actionLabel}</button>` : ""}
      </div>
      ${content}
    </section>
  `;
}

function renderHomeDupes(items) {
  return `
    <div class="card-grid card-grid--small">
      ${items
        .map(
          (fragrance) => `
            <div class="card stack">
              <div class="stack__header">
                <div>
                  <p>${fragrance.brand}</p>
                  <h3>${fragrance.name}</h3>
                </div>
                ${renderScoreBadge("Original", fragrance.buyScore, "accent")}
              </div>
              ${renderDupeCard(fragrance, fragrance.dupes[0])}
            </div>
          `,
        )
        .join("")}
    </div>
  `;
}

function renderDupeCard(fragrance, dupe) {
  return `
    <article class="card dupe-card">
      <div class="dupe-card__headline">
        <div>
          <p>${dupe.brand}</p>
          <h3>${dupe.name}</h3>
        </div>
        ${renderScoreBadge("Match", `${dupe.similarityPercentage}%`, "success")}
      </div>
      <p>${dupe.difference}</p>
      <div class="dupe-card__meta">
        <span>${dupe.priceRange}</span>
        <span>${dupe.longevityComparison}</span>
        <span>Value ${dupe.valueScore}/10</span>
      </div>
      <button data-nav="#/compare/${fragrance.id}/${dupe.slug}">View Dupe</button>
    </article>
  `;
}

function renderSeasonGrid(ratings) {
  return `
    <div class="season-grid">
      ${Object.entries(ratings)
        .map(([label, value]) => renderRatingBar(capitalize(label), value))
        .join("")}
    </div>
  `;
}

function renderRatingBar(label, value) {
  return `
    <div class="rating-bar">
      <div class="rating-bar__row">
        <span>${label}</span>
        <strong>${value}/10</strong>
      </div>
      <div class="rating-bar__track">
        <div class="rating-bar__fill" style="width:${value * 10}%"></div>
      </div>
    </div>
  `;
}

function renderSmellTag(label) {
  return `<span class="chip chip--smell">${label}</span>`;
}

function renderOccasionTag(label) {
  return `<span class="chip chip--occasion">${label}</span>`;
}

function renderDecisionCard(title, items) {
  return `
    <section class="card">
      <h3>${title}</h3>
      <ul class="decision-list">${items.map((item) => `<li>${item}</li>`).join("")}</ul>
    </section>
  `;
}

function renderRetailerCard(retailer) {
  return `
    <article class="card price-card">
      <div>
        <p>${retailer.name}</p>
        <h3>${retailer.price}</h3>
      </div>
      <div class="price-card__meta">
        <span>${retailer.size}</span>
        <span>${retailer.shipping}</span>
        <span>${retailer.inStock ? "In stock" : "Out of stock"}</span>
      </div>
      <a href="${retailer.link}">Buy</a>
    </article>
  `;
}

function renderBuyScoreCircle(score) {
  return `
    <div class="buy-score-circle" style="--score:${score}">
      <div>
        <span>Buy Score</span>
        <strong>${score}</strong>
      </div>
      <small>${scoreLabel(score)}</small>
    </div>
  `;
}

function renderPercentCard(label, value) {
  return `
    <div class="card">
      <div class="rating-bar">
        <div class="rating-bar__row">
          <span>${label}</span>
          <strong>${Math.round(value)}%</strong>
        </div>
        <div class="rating-bar__track">
          <div class="rating-bar__fill" style="width:${Math.min(100, value)}%"></div>
        </div>
      </div>
    </div>
  `;
}

function renderFilterSidebar(options) {
  return `
    <aside class="card filter-sidebar">
      <div class="filter-sidebar__header">
        <h3>Filters</h3>
        <button data-action="reset-filters">Reset</button>
      </div>
      ${Object.entries(options)
        .map(
          ([key, values]) => `
            <label class="filter-field">
              <span>${capitalize(key)}</span>
              <select data-filter="${key}">
                <option value="All">All</option>
                ${values
                  .map(
                    (value) =>
                      `<option value="${escapeAttribute(value)}" ${state.filters[key] === value ? "selected" : ""}>${value}</option>`,
                  )
                  .join("")}
              </select>
            </label>
          `,
        )
        .join("")}
    </aside>
  `;
}

function renderQuizQuestion(key, question, options) {
  return `
    <section class="card quiz-question">
      <h3>${question}</h3>
      <div class="option-grid">
        ${options
          .map(
            (option) => `
              <button class="option ${state.answers[key] === option ? "option--active" : ""}" data-quiz-key="${key}" data-quiz-value="${escapeAttribute(option)}">
                ${option}
              </button>
            `,
          )
          .join("")}
      </div>
    </section>
  `;
}

function renderQuizResult(fragrance, index) {
  return `
    <button class="quiz-result" data-nav="#/fragrance/${fragrance.id}">
      <span>#${index + 1}</span>
      <div>
        <strong>${fragrance.name}</strong>
        <small>${fragrance.brand}</small>
        <small>${getQuizReason(fragrance)}</small>
      </div>
      <em>${fragrance.buyScore}</em>
    </button>
  `;
}

function renderBestListCard(fragrance, rank) {
  return `
    <article class="card best-list-card">
      <div class="best-list-card__rank">#${rank}</div>
      ${renderFragranceImage(fragrance, true)}
      <div class="best-list-card__body">
        <p>${fragrance.brand}</p>
        <h3>${fragrance.name}</h3>
        <p class="muted">${fragrance.description}</p>
        <div class="best-list-card__meta">
          <span>Buy Score ${fragrance.buyScore}</span>
          <span>${fragrance.priceRange}</span>
          <span>Best for ${fragrance.bestFor.slice(0, 2).join(", ")}</span>
        </div>
        <button data-nav="#/fragrance/${fragrance.id}">View Details</button>
      </div>
    </article>
  `;
}

function handleClick(event) {
  const navTarget = event.target.closest("[data-nav]");
  if (navTarget) {
    window.location.hash = navTarget.dataset.nav;
    return;
  }

  const filterReset = event.target.closest("[data-action='reset-filters']");
  if (filterReset) {
    state.filters = {
      brand: "All",
      season: "All",
      time: "All",
      style: "All",
      occasion: "All",
      performance: "All",
      budget: "All",
      hasDupes: "All",
    };
    renderApp();
    return;
  }

  const quizOption = event.target.closest("[data-quiz-key]");
  if (quizOption) {
    state.answers[quizOption.dataset.quizKey] = quizOption.dataset.quizValue;
    renderApp();
    return;
  }

  const runQuiz = event.target.closest("[data-action='run-quiz']");
  if (runQuiz) {
    state.quizResults = getQuizResults();
    renderApp();
  }
}

function handleSubmit(event) {
  if (event.target.matches("[data-form='search']")) {
    event.preventDefault();
    window.location.hash = "#/explore";
  }
}

function handleInput(event) {
  if (event.target.name === "search") {
    state.searchValue = event.target.value;
  }
}

function handleChange(event) {
  if (event.target.matches("[data-filter]")) {
    state.filters[event.target.dataset.filter] = event.target.value;
    renderApp();
  }
}

function getQuizResults() {
  return [...fragrances]
    .map((fragrance) => {
      let score = fragrance.buyScore;
      if (state.answers.budget === "Under $50" && fragrance.budget === "Under $50") score += 10;
      if (state.answers.budget === "Under $100" && ["Under $50", "Under $100"].includes(fragrance.budget)) score += 8;
      if (state.answers.budget === "Under $200" && fragrance.budget !== "Luxury") score += 6;
      if (state.answers.budget === "No budget" && fragrance.budget === "Luxury") score += 6;
      if (state.answers.occasion && fragrance.occasion.includes(state.answers.occasion)) score += 8;
      if (state.answers.style && fragrance.style.includes(state.answers.style)) score += 8;
      if (state.answers.weather === "Hot weather") score += average([fragrance.seasonRatings.spring, fragrance.seasonRatings.summer]);
      if (state.answers.weather === "Cold weather") score += average([fragrance.seasonRatings.fall, fragrance.seasonRatings.winter]);
      if (state.answers.weather === "All year") score += average(Object.values(fragrance.seasonRatings));
      if (state.answers.priority === "Compliments") score += fragrance.compliments * 1.8;
      if (state.answers.priority === "Long lasting") score += fragrance.longevity * 1.8;
      if (state.answers.priority === "Cheap price") score += fragrance.value * 2;
      if (state.answers.priority === "Unique smell") score += fragrance.style.includes("Dark") || fragrance.style.includes("Fruity") ? 10 : 4;
      if (state.answers.priority === "Safe everyday wear") score += fragrance.bestFor.includes("Everyday") ? 10 : 4;
      return { fragrance, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 5)
    .map((item) => item.fragrance);
}

function getQuizReason(fragrance) {
  if (state.answers.priority === "Compliments") return `Easy crowd-pleaser with ${fragrance.compliments}/10 compliment score.`;
  if (state.answers.priority === "Long lasting") return `Strong wear with ${fragrance.longevity}/10 longevity.`;
  if (state.answers.priority === "Cheap price") return `High value pick in the ${fragrance.priceRange} range.`;
  if (state.answers.priority === "Safe everyday wear") return `Easy daily option for ${fragrance.bestFor.slice(0, 2).join(" and ")}.`;
  if (state.answers.weather === "Hot weather") return "Best when you want something cleaner and lighter in heat.";
  if (state.answers.weather === "Cold weather") return "Better for colder days when you want more warmth.";
  return `Fits a ${fragrance.style[0].toLowerCase()} style with a ${fragrance.shortVibe.toLowerCase()}`;
}

function getRoute() {
  const hash = window.location.hash.replace(/^#/, "") || "/";
  const parts = hash.split("/").filter(Boolean);
  if (!parts.length) return { page: "home" };
  if (parts[0] === "explore") return { page: "explore" };
  if (parts[0] === "quiz") return { page: "quiz" };
  if (parts[0] === "fragrance" && parts[1]) return { page: "fragrance", id: parts[1] };
  if (parts[0] === "compare" && parts[1] && parts[2]) return { page: "compare", id: parts[1], dupeSlug: parts[2] };
  if (parts[0] === "lists" && parts[1]) return { page: "list", slug: parts[1] };
  return { page: "home" };
}

function capitalize(value) {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function escapeAttribute(value) {
  return String(value).replace(/"/g, "&quot;");
}
