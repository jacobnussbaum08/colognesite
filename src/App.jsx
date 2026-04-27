import { useEffect, useMemo, useState } from "react";
import { average } from "./lib/utils";
import { BestListPage, DupeComparisonPage, ExplorePage, FragranceDetailPage, HomePage, QuizPage } from "./pages";
import { findFragranceById, listFragrances } from "./services/fragranceRepository";

const defaultFilters = {
  brand: "All",
  season: "All",
  time: "All",
  style: "All",
  occasion: "All",
  performance: "All",
  budget: "All",
  hasDupes: "All",
};

const defaultAnswers = {
  budget: "",
  occasion: "",
  style: "",
  weather: "",
  priority: "",
};

function getCurrentPath() {
  return window.location.pathname || "/";
}

export default function App() {
  const fragrances = listFragrances();
  const [path, setPath] = useState(getCurrentPath);
  const [searchValue, setSearchValue] = useState("");
  const [filters, setFilters] = useState(defaultFilters);
  const [answers, setAnswers] = useState(defaultAnswers);
  const [quizResults, setQuizResults] = useState([]);

  useEffect(() => {
    const onPopState = () => setPath(getCurrentPath());
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  function navigate(nextPath) {
    window.history.pushState({}, "", nextPath);
    setPath(nextPath);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleSearch(event) {
    event.preventDefault();
    navigate("/explore");
  }

  function handleQuizSubmit() {
    const results = [...fragrances]
      .map((fragrance) => {
        let score = fragrance.buyScore;
        if (answers.budget === "Under $50" && fragrance.budget === "Under $50") score += 10;
        if (answers.budget === "Under $100" && ["Under $50", "Under $100"].includes(fragrance.budget)) score += 8;
        if (answers.budget === "Under $200" && fragrance.budget !== "Luxury") score += 6;
        if (answers.budget === "No budget" && fragrance.budget === "Luxury") score += 6;
        if (answers.occasion && fragrance.occasion.includes(answers.occasion)) score += 8;
        if (answers.style && fragrance.style.includes(answers.style)) score += 8;
        if (answers.weather === "Hot weather") score += average([fragrance.seasonRatings.spring, fragrance.seasonRatings.summer]);
        if (answers.weather === "Cold weather") score += average([fragrance.seasonRatings.fall, fragrance.seasonRatings.winter]);
        if (answers.weather === "All year") score += average(Object.values(fragrance.seasonRatings));
        if (answers.priority === "Compliments") score += fragrance.compliments * 1.8;
        if (answers.priority === "Long lasting") score += fragrance.longevity * 1.8;
        if (answers.priority === "Cheap price") score += fragrance.value * 2;
        if (answers.priority === "Unique smell") score += fragrance.style.includes("Dark") || fragrance.style.includes("Fruity") ? 10 : 4;
        if (answers.priority === "Safe everyday wear") score += fragrance.bestFor.includes("Everyday") ? 10 : 4;
        return { fragrance, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 5)
      .map((item) => item.fragrance);
    setQuizResults(results);
  }

  const content = useMemo(() => {
    if (path === "/") {
      return (
        <HomePage
          navigate={navigate}
          searchValue={searchValue}
          setSearchValue={setSearchValue}
          onSearch={handleSearch}
        />
      );
    }
    if (path === "/explore") {
      return (
        <ExplorePage
          navigate={navigate}
          searchValue={searchValue}
          setSearchValue={setSearchValue}
          filters={filters}
          setFilters={setFilters}
        />
      );
    }
    if (path === "/quiz") {
      return (
        <QuizPage
          answers={answers}
          setAnswers={setAnswers}
          results={quizResults}
          onSubmit={handleQuizSubmit}
          navigate={navigate}
        />
      );
    }
    if (path.startsWith("/fragrance/")) {
      const fragrance = findFragranceById(path.split("/")[2]);
      return fragrance ? <FragranceDetailPage fragrance={fragrance} navigate={navigate} /> : <NotFound navigate={navigate} />;
    }
    if (path.startsWith("/compare/")) {
      const [, , fragranceId, dupeSlug] = path.split("/");
      const fragrance = findFragranceById(fragranceId);
      const dupe = fragrance?.dupes.find((item) => item.slug === dupeSlug);
      return fragrance && dupe ? <DupeComparisonPage fragrance={fragrance} dupe={dupe} /> : <NotFound navigate={navigate} />;
    }
    if (path.startsWith("/lists/")) {
      return <BestListPage slug={path.split("/")[2]} navigate={navigate} />;
    }
    return <NotFound navigate={navigate} />;
  }, [answers, filters, path, quizResults, searchValue]);

  return (
    <div className="app-shell">
      <header className="site-header">
        <button className="brand" onClick={() => navigate("/")}>
          <span className="brand__mark">S</span>
          <div>
            <strong>Scentwise</strong>
            <small>Buy fragrances smarter</small>
          </div>
        </button>
        <nav className="site-nav">
          <button onClick={() => navigate("/explore")}>Explore</button>
          <button onClick={() => navigate("/lists/best-summer-fragrances")}>Best Lists</button>
          <button onClick={() => navigate("/quiz")}>Quiz</button>
        </nav>
      </header>
      <main>{content}</main>
    </div>
  );
}

function NotFound({ navigate }) {
  return (
    <section className="page card not-found">
      <h1>Page not found</h1>
      <p>The page you tried to open does not exist in this first build yet.</p>
      <button onClick={() => navigate("/")}>Go home</button>
    </section>
  );
}
