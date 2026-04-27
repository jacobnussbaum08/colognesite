import {
  BestListCard,
  BuyScoreCircle,
  DupeCard,
  FilterSidebar,
  FragranceCard,
  FragranceImage,
  OccasionTag,
  PriceComparisonCard,
  QuizQuestion,
  ScoreBadge,
  SearchBar,
  SeasonRatingGrid,
  SmellTag,
} from "./components";
import { findBestListBySlug, listBestLists, listFragrances } from "./services/fragranceRepository";
import { average, matchFilter } from "./lib/utils";

export function HomePage({ navigate, searchValue, setSearchValue, onSearch }) {
  const fragrances = listFragrances();
  const featured = fragrances.slice(0, 4);
  const trending = [...fragrances].sort((a, b) => b.compliments - a.compliments).slice(0, 4);
  const dupes = fragrances.filter((fragrance) => fragrance.dupes.length).slice(0, 3);

  return (
    <div className="page page--home">
      <section className="hero">
        <div className="hero__copy">
          <span className="eyebrow">Fragrance made simple</span>
          <h1>Find the right fragrance before you buy it.</h1>
          <p>
            Quick answers on whether people will like it, when to wear it, and if there is a better-value option.
          </p>
          <SearchBar
            value={searchValue}
            onChange={setSearchValue}
            onSubmit={onSearch}
            placeholder="Search Dior Sauvage, LV Imagination, YSL Y..."
          />
          <div className="quick-actions">
            {[
              ["Best for School", "/lists/best-school-colognes"],
              ["Best Summer Fragrances", "/lists/best-summer-fragrances"],
              ["Best Date Night", "/lists/best-date-night-fragrances"],
              ["Best Under $50", "/lists/best-cheap-fragrances"],
              ["Best Dupes", "/lists/best-dupes"],
              ["Most Complimented", "/lists/most-complimented-fragrances"],
            ].map(([label, path]) => (
              <button key={label} className="pill-button" onClick={() => navigate(path)}>
                {label}
              </button>
            ))}
          </div>
        </div>
        <div className="hero__panel card">
          <p>Right now</p>
          <h3>Start with what matters most</h3>
          <div className="hero__stats">
            <ScoreBadge label="Easy daily picks" value="24" tone="accent" />
            <ScoreBadge label="Strong cheap finds" value="12" tone="success" />
            <ScoreBadge label="Top dupes" value="18" tone="default" />
          </div>
          <div className="hero__feature-list">
            <div>
              <strong>Will people like it?</strong>
              <span>See likeability, compliments, and simple scent vibes.</span>
            </div>
            <div>
              <strong>When should I wear it?</strong>
              <span>Season and daytime scores tell you fast.</span>
            </div>
            <div>
              <strong>Is there a cheaper dupe?</strong>
              <span>We surface the close alternatives without the clutter.</span>
            </div>
          </div>
        </div>
      </section>

      <PageSection title="Featured fragrances" actionLabel="Explore all" action={() => navigate("/explore")}>
        <div className="card-grid">
          {featured.map((fragrance) => (
            <FragranceCard key={fragrance.id} fragrance={fragrance} onOpen={() => navigate(`/fragrance/${fragrance.id}`)} />
          ))}
        </div>
      </PageSection>

      <PageSection title="Trending now" subtitle="The picks people keep coming back to for easy compliments.">
        <div className="card-grid">
          {trending.map((fragrance) => (
            <FragranceCard key={fragrance.id} fragrance={fragrance} onOpen={() => navigate(`/fragrance/${fragrance.id}`)} />
          ))}
        </div>
      </PageSection>

      <PageSection title="Best dupes" subtitle="Cheaper alternatives that still make sense.">
        <div className="card-grid card-grid--small">
          {dupes.map((fragrance) => (
            <div key={fragrance.id} className="card stack">
              <div className="stack__header">
                <div>
                  <p>{fragrance.brand}</p>
                  <h3>{fragrance.name}</h3>
                </div>
                <ScoreBadge label="Original" value={fragrance.buyScore} tone="accent" />
              </div>
              <DupeCard
                dupe={fragrance.dupes[0]}
                onOpen={() => navigate(`/compare/${fragrance.id}/${fragrance.dupes[0].slug}`)}
              />
            </div>
          ))}
        </div>
      </PageSection>

      <section className="card quiz-cta">
        <div>
          <span className="eyebrow">Need a shortcut?</span>
          <h2>Take the 60-second fragrance quiz.</h2>
          <p>Tell us your budget, vibe, and where you will wear it. We will narrow it down to five easy picks.</p>
        </div>
        <button onClick={() => navigate("/quiz")}>Start quiz</button>
      </section>
    </div>
  );
}

export function ExplorePage({ navigate, searchValue, setSearchValue, filters, setFilters }) {
  const fragrances = listFragrances();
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

  const query = searchValue.trim().toLowerCase();
  const filtered = fragrances.filter((fragrance) => {
    const matchesSearch =
      !query ||
      `${fragrance.brand} ${fragrance.name} ${fragrance.description} ${fragrance.simpleSmells.join(" ")}`
        .toLowerCase()
        .includes(query);
    const matchesBrand = matchFilter(fragrance.brand, filters.brand);
    const matchesSeason = filters.season === "All" || fragrance.season.includes(filters.season);
    const matchesTime =
      filters.time === "All" ||
      (filters.time === "Day" ? fragrance.seasonRatings.daytime >= 7 : fragrance.seasonRatings.night >= 7);
    const matchesStyle = filters.style === "All" || fragrance.style.includes(filters.style);
    const matchesOccasion = filters.occasion === "All" || fragrance.occasion.includes(filters.occasion);
    const matchesPerformance = matchFilter(fragrance.performance, filters.performance);
    const matchesBudget =
      filters.budget === "All" ||
      fragrance.budget === filters.budget ||
      (filters.budget === "Under $100" && fragrance.budget === "Under $50") ||
      (filters.budget === "Under $200" && ["Under $50", "Under $100"].includes(fragrance.budget));
    const matchesDupes =
      filters.hasDupes === "All" ||
      (filters.hasDupes === "Yes" ? fragrance.dupes.length > 0 : fragrance.dupes.length === 0);
    return matchesSearch && matchesBrand && matchesSeason && matchesTime && matchesStyle && matchesOccasion && matchesPerformance && matchesBudget && matchesDupes;
  });

  return (
    <div className="page">
      <section className="section-heading">
        <div>
          <span className="eyebrow">Explore</span>
          <h1>Search fragrances without the overload.</h1>
          <p>Filter by budget, vibe, season, and where you actually plan to wear it.</p>
        </div>
        <SearchBar value={searchValue} onChange={setSearchValue} onSubmit={(event) => event.preventDefault()} />
      </section>
      <div className="explore-layout">
        <FilterSidebar filters={filters} setFilters={setFilters} options={filterOptions} />
        <section className="results-area">
          <div className="results-area__header">
            <strong>{filtered.length} fragrances</strong>
            <span>Sorted for fast decision-making.</span>
          </div>
          <div className="card-grid">
            {filtered.map((fragrance) => (
              <FragranceCard key={fragrance.id} fragrance={fragrance} onOpen={() => navigate(`/fragrance/${fragrance.id}`)} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export function FragranceDetailPage({ fragrance, navigate }) {
  const primaryDupe = fragrance.dupes[0];

  return (
    <div className="page">
      <section className="detail-hero">
        <FragranceImage fragrance={fragrance} />
        <div className="detail-hero__content">
          <span className="eyebrow">{fragrance.brand}</span>
          <h1>{fragrance.name}</h1>
          <p>{fragrance.description}</p>
          <div className="detail-hero__scores">
            <BuyScoreCircle score={fragrance.buyScore} />
            <div className="score-grid">
              <ScoreBadge label="Likeability" value={`${fragrance.likeability}/10`} tone="accent" />
              <ScoreBadge label="Longevity" value={`${fragrance.longevity}/10`} tone="default" />
              <ScoreBadge label="Compliments" value={`${fragrance.compliments}/10`} tone="success" />
              <ScoreBadge label="Value" value={`${fragrance.value}/10`} tone="default" />
            </div>
          </div>
        </div>
      </section>

      <div className="detail-layout">
        <div className="detail-main">
          <PageSection title="Season and time">
            <SeasonRatingGrid ratings={fragrance.seasonRatings} />
          </PageSection>

          <PageSection title="Main smells" subtitle="Simple scent cues, not niche jargon.">
            <div className="chip-row">
              {fragrance.simpleSmells.map((smell) => (
                <SmellTag key={smell} label={smell} />
              ))}
            </div>
          </PageSection>

          <PageSection title="Best for">
            <div className="chip-row">
              {fragrance.bestFor.map((item) => (
                <OccasionTag key={item} label={item} />
              ))}
            </div>
          </PageSection>

          <div className="decision-grid">
            <DecisionCard title="Who should buy this" items={fragrance.buyIf} />
            <DecisionCard title="Who should skip this" items={fragrance.avoidIf} />
          </div>

          <PageSection title="Price comparison" subtitle="Placeholder retailer data for now.">
            <div className="card-grid card-grid--small">
              {fragrance.retailers.map((retailer) => (
                <PriceComparisonCard key={`${retailer.name}-${retailer.size}`} retailer={retailer} />
              ))}
            </div>
          </PageSection>
        </div>

        <aside className="detail-side">
          <section className="card">
            <h3>Quick take</h3>
            <p>{fragrance.shortVibe}</p>
            <div className="side-metrics">
              <span>Best weather: {fragrance.seasonRatings.summer >= fragrance.seasonRatings.winter ? "Warm" : "Cold"}</span>
              <span>Best time: {fragrance.seasonRatings.daytime >= fragrance.seasonRatings.night ? "Day" : "Night"}</span>
              <span>Price: {fragrance.priceRange}</span>
            </div>
          </section>
          <section className="card">
            <h3>Dupes</h3>
            {primaryDupe ? (
              <DupeCard dupe={primaryDupe} onOpen={() => navigate(`/compare/${fragrance.id}/${primaryDupe.slug}`)} />
            ) : (
              <p className="muted">No featured dupe yet for this one.</p>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}

export function DupeComparisonPage({ fragrance, dupe }) {
  const similaritySplit = [
    ["Overall similarity", dupe.similarityPercentage],
    ["Opening similarity", Math.min(96, dupe.similarityPercentage + 7)],
    ["After 1 hour similarity", Math.max(70, dupe.similarityPercentage - 6)],
    ["Longevity", fragrance.longevity >= 8 ? 7 : 8],
    ["Projection", fragrance.compliments >= 9 ? 8 : 7],
    ["Price value", dupe.valueScore],
  ];

  return (
    <div className="page">
      <section className="comparison-header">
        <div>
          <span className="eyebrow">Original vs dupe</span>
          <h1>{fragrance.name} compared with {dupe.name}</h1>
          <p>The dupe is very close at first but can shift a bit later. This page keeps the answer simple.</p>
        </div>
        <div className="comparison-score">{dupe.similarityPercentage}% match</div>
      </section>

      <section className="comparison-grid">
        <article className="card comparison-panel">
          <p>Original</p>
          <h2>{fragrance.name}</h2>
          <span>{fragrance.brand}</span>
          <div className="chip-row">
            {fragrance.simpleSmells.slice(0, 4).map((smell) => (
              <SmellTag key={smell} label={smell} />
            ))}
          </div>
          <ul>
            <li>Smells smoother and more polished.</li>
            <li>Usually the better pick if you care about finish and quality.</li>
            <li>Costs more, but feels more complete.</li>
          </ul>
        </article>
        <article className="card comparison-panel comparison-panel--accent">
          <p>Dupe</p>
          <h2>{dupe.name}</h2>
          <span>{dupe.brand}</span>
          <div className="chip-row">
            <SmellTag label="Cheaper" />
            <SmellTag label="Close opening" />
            <SmellTag label={dupe.longevityComparison} />
          </div>
          <ul>
            <li>{dupe.difference}</li>
            <li>Better if you care more about price than polish.</li>
            <li>Often the smarter buy for casual everyday use.</li>
          </ul>
        </article>
      </section>

      <PageSection title="Comparison breakdown">
        <div className="comparison-bars">
          {similaritySplit.map(([label, value]) => (
            <div key={label} className="card">
              <RatingBarLike label={label} value={value} />
            </div>
          ))}
        </div>
      </PageSection>

      <section className="card best-choice">
        <h3>Best choice</h3>
        <p>{dupe.valueScore >= 9 ? "The dupe is better if you want to save money." : "The original is worth it if you want the smoother experience."}</p>
      </section>
    </div>
  );
}

export function QuizPage({ answers, setAnswers, results, onSubmit, navigate }) {
  const questions = [
    ["budget", "What is your budget?", ["Under $50", "Under $100", "Under $200", "No budget"]],
    ["occasion", "When will you wear it most?", ["School", "Work", "Date", "Gym", "Club", "Everyday"]],
    ["style", "What style do you like?", ["Fresh", "Sweet", "Clean", "Spicy", "Woody", "Dark", "Vanilla"]],
    ["weather", "What weather do you need it for?", ["Hot weather", "Cold weather", "All year"]],
    ["priority", "What matters most?", ["Compliments", "Long lasting", "Cheap price", "Unique smell", "Safe everyday wear"]],
  ];

  return (
    <div className="page">
      <section className="section-heading">
        <div>
          <span className="eyebrow">Quiz</span>
          <h1>Find your next fragrance fast.</h1>
          <p>Five questions. Five recommendations. No fragrance nerd language required.</p>
        </div>
      </section>
      <div className="quiz-layout">
        <div className="quiz-questions">
          {questions.map(([key, question, options]) => (
            <QuizQuestion key={key} question={question} options={options} value={answers[key]} onSelect={(value) => setAnswers((current) => ({ ...current, [key]: value }))} />
          ))}
          <button className="primary-button" onClick={onSubmit}>See my picks</button>
        </div>
        <aside className="card quiz-side">
          <h3>Your best matches</h3>
          {results.length ? (
            <div className="quiz-results">
              {results.map((fragrance, index) => (
                <button key={fragrance.id} className="quiz-result" onClick={() => navigate(`/fragrance/${fragrance.id}`)}>
                  <span>#{index + 1}</span>
                  <div>
                    <strong>{fragrance.name}</strong>
                    <small>{fragrance.brand}</small>
                    <small>{getQuizReason(fragrance, answers)}</small>
                  </div>
                  <em>{fragrance.buyScore}</em>
                </button>
              ))}
            </div>
          ) : (
            <p className="muted">Your top 5 recommendations will appear here.</p>
          )}
        </aside>
      </div>
    </div>
  );
}

export function BestListPage({ slug, navigate }) {
  const fragrances = listFragrances();
  const list = findBestListBySlug(slug) || listBestLists()[0];
  const picks = list.picks.map((id) => fragrances.find((fragrance) => fragrance.id === id)).filter(Boolean);

  return (
    <div className="page">
      <section className="section-heading">
        <div>
          <span className="eyebrow">Best list</span>
          <h1>{list.title}</h1>
          <p>Short, clean picks built around quick buying decisions.</p>
        </div>
      </section>
      <div className="best-list-layout">
        {picks.map((fragrance, index) => (
          <BestListCard key={fragrance.id} fragrance={fragrance} rank={index + 1} onOpen={() => navigate(`/fragrance/${fragrance.id}`)} />
        ))}
      </div>
    </div>
  );
}

function DecisionCard({ title, items }) {
  return (
    <section className="card">
      <h3>{title}</h3>
      <ul className="decision-list">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}

function PageSection({ title, subtitle, actionLabel, action, children }) {
  return (
    <section className="page-section">
      <div className="page-section__header">
        <div>
          <h2>{title}</h2>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        {actionLabel ? <button onClick={action}>{actionLabel}</button> : null}
      </div>
      {children}
    </section>
  );
}

function RatingBarLike({ label, value }) {
  return (
    <div className="rating-bar">
      <div className="rating-bar__row">
        <span>{label}</span>
        <strong>{Math.round(value)}%</strong>
      </div>
      <div className="rating-bar__track">
        <div className="rating-bar__fill" style={{ width: `${Math.min(100, value)}%` }} />
      </div>
    </div>
  );
}

function getQuizReason(fragrance, answers) {
  if (answers.priority === "Compliments") return `Easy crowd-pleaser with ${fragrance.compliments}/10 compliment score.`;
  if (answers.priority === "Long lasting") return `Strong wear with ${fragrance.longevity}/10 longevity.`;
  if (answers.priority === "Cheap price") return `High value pick in the ${fragrance.priceRange} range.`;
  if (answers.priority === "Safe everyday wear") return `Easy daily option for ${fragrance.bestFor.slice(0, 2).join(" and ")}.`;
  if (answers.weather === "Hot weather") return `Best when you want something cleaner and lighter in heat.`;
  if (answers.weather === "Cold weather") return `Better for colder days when you want more warmth.`;
  return `Fits a ${fragrance.style[0].toLowerCase()} style with a ${fragrance.shortVibe.toLowerCase()}`;
}
