import { formatCurrencyRange, scoreLabel } from "./lib/utils";

export function SearchBar({ value, onChange, onSubmit, placeholder = "Search fragrances..." }) {
  return (
    <form className="search-bar" onSubmit={onSubmit}>
      <input value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} />
      <button type="submit">Search</button>
    </form>
  );
}

export function ScoreBadge({ label, value, tone = "default" }) {
  return (
    <div className={`score-badge score-badge--${tone}`}>
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function RatingBar({ label, value, outOf = 10 }) {
  return (
    <div className="rating-bar">
      <div className="rating-bar__row">
        <span>{label}</span>
        <strong>{value}/{outOf}</strong>
      </div>
      <div className="rating-bar__track">
        <div className="rating-bar__fill" style={{ width: `${(value / outOf) * 100}%` }} />
      </div>
    </div>
  );
}

export function SeasonRatingGrid({ ratings }) {
  return (
    <div className="season-grid">
      {Object.entries(ratings).map(([label, value]) => (
        <RatingBar key={label} label={label[0].toUpperCase() + label.slice(1)} value={value} />
      ))}
    </div>
  );
}

export function SmellTag({ label }) {
  return <span className="chip chip--smell">{label}</span>;
}

export function OccasionTag({ label }) {
  return <span className="chip chip--occasion">{label}</span>;
}

export function BuyScoreCircle({ score }) {
  return (
    <div className="buy-score-circle" style={{ "--score": score }}>
      <div>
        <span>Buy Score</span>
        <strong>{score}</strong>
      </div>
      <small>{scoreLabel(score)}</small>
    </div>
  );
}

export function FragranceImage({ fragrance, compact = false }) {
  return (
    <div className={`fragrance-image ${compact ? "fragrance-image--compact" : ""}`} style={{ background: fragrance.image }}>
      <span>{fragrance.brand}</span>
      <strong>{fragrance.name}</strong>
    </div>
  );
}

export function FragranceCard({ fragrance, onOpen }) {
  const bestSeason = Object.entries({
    Spring: fragrance.seasonRatings.spring,
    Summer: fragrance.seasonRatings.summer,
    Fall: fragrance.seasonRatings.fall,
    Winter: fragrance.seasonRatings.winter,
  }).sort((a, b) => b[1] - a[1])[0][0];

  return (
    <article className="card fragrance-card">
      <FragranceImage fragrance={fragrance} compact />
      <div className="fragrance-card__body">
        <div className="fragrance-card__topline">
          <p>{fragrance.brand}</p>
          <ScoreBadge label="Buy Score" value={fragrance.buyScore} tone="accent" />
        </div>
        <h3>{fragrance.name}</h3>
        <p className="muted">{fragrance.shortVibe}</p>
        <div className="fragrance-card__meta">
          <span>Likeability {fragrance.likeability}/10</span>
          <span>Longevity {fragrance.longevity}/10</span>
          <span>Best season {bestSeason}</span>
        </div>
        <div className="fragrance-card__footer">
          <span>{formatCurrencyRange(fragrance.priceRange)}</span>
          <button onClick={onOpen}>View Details</button>
        </div>
      </div>
    </article>
  );
}

export function DupeCard({ dupe, onOpen }) {
  return (
    <article className="card dupe-card">
      <div className="dupe-card__headline">
        <div>
          <p>{dupe.brand}</p>
          <h3>{dupe.name}</h3>
        </div>
        <ScoreBadge label="Match" value={`${dupe.similarityPercentage}%`} tone="success" />
      </div>
      <p>{dupe.difference}</p>
      <div className="dupe-card__meta">
        <span>{dupe.priceRange}</span>
        <span>{dupe.longevityComparison}</span>
        <span>Value {dupe.valueScore}/10</span>
      </div>
      {onOpen ? <button onClick={onOpen}>View Dupe</button> : null}
    </article>
  );
}

export function PriceComparisonCard({ retailer }) {
  return (
    <article className="card price-card">
      <div>
        <p>{retailer.name}</p>
        <h3>{retailer.price}</h3>
      </div>
      <div className="price-card__meta">
        <span>{retailer.size}</span>
        <span>{retailer.shipping}</span>
        <span>{retailer.inStock ? "In stock" : "Out of stock"}</span>
      </div>
      <a href={retailer.link}>Buy</a>
    </article>
  );
}

export function QuizQuestion({ question, options, value, onSelect }) {
  return (
    <section className="card quiz-question">
      <h3>{question}</h3>
      <div className="option-grid">
        {options.map((option) => (
          <button
            key={option}
            className={value === option ? "option option--active" : "option"}
            onClick={() => onSelect(option)}
          >
            {option}
          </button>
        ))}
      </div>
    </section>
  );
}

export function FilterSidebar({ filters, setFilters, options }) {
  return (
    <aside className="card filter-sidebar">
      <div className="filter-sidebar__header">
        <h3>Filters</h3>
        <button
          onClick={() =>
            setFilters({
              brand: "All",
              season: "All",
              time: "All",
              style: "All",
              occasion: "All",
              performance: "All",
              budget: "All",
              hasDupes: "All",
            })
          }
        >
          Reset
        </button>
      </div>
      {Object.entries(options).map(([key, values]) => (
        <label key={key} className="filter-field">
          <span>{key[0].toUpperCase() + key.slice(1)}</span>
          <select value={filters[key]} onChange={(event) => setFilters((current) => ({ ...current, [key]: event.target.value }))}>
            <option value="All">All</option>
            {values.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
      ))}
    </aside>
  );
}

export function BestListCard({ fragrance, rank, onOpen }) {
  return (
    <article className="card best-list-card">
      <div className="best-list-card__rank">#{rank}</div>
      <FragranceImage fragrance={fragrance} compact />
      <div className="best-list-card__body">
        <p>{fragrance.brand}</p>
        <h3>{fragrance.name}</h3>
        <p className="muted">{fragrance.description}</p>
        <div className="best-list-card__meta">
          <span>Buy Score {fragrance.buyScore}</span>
          <span>{fragrance.priceRange}</span>
          <span>Best for {fragrance.bestFor.slice(0, 2).join(", ")}</span>
        </div>
        <button onClick={onOpen}>View Details</button>
      </div>
    </article>
  );
}
