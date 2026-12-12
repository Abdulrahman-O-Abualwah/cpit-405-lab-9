import { useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE, MEALDB_BASE, getApiKey } from "./config.js";

export default function Search({ query, setQuery, recipes, setRecipes }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [keyInput, setKeyInput] = useState("");
  const [hasKey, setHasKey] = useState(Boolean(getApiKey()));

  // fetch called from an event handler (user submits the search form)
  async function handleSearch(event) {
    event.preventDefault();
    if (!query.trim()) {
      setError("Type something to search for, e.g. pasta.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const apiKey = getApiKey();
      let results;

      if (apiKey) {
        // Spoonacular: recipes/complexSearch
        const url = `${API_BASE}/recipes/complexSearch?query=${encodeURIComponent(query)}&number=12&apiKey=${apiKey}`;
        const response = await fetch(url);
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
        const data = await response.json();
        results = data.results.map((r) => ({ id: r.id, title: r.title, image: r.image, source: "spoonacular" }));
      } else {
        // Demo mode without a key: TheMealDB search
        const response = await fetch(`${MEALDB_BASE}/search.php?s=${encodeURIComponent(query)}`);
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
        const data = await response.json();
        results = (data.meals || []).map((m) => ({ id: m.idMeal, title: m.strMeal, image: m.strMealThumb, source: "mealdb" }));
      }

      setRecipes(results);
      if (results.length === 0) setError("No recipes found.");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function saveKey() {
    if (keyInput.trim()) {
      localStorage.setItem("spoonacularKey", keyInput.trim());
      setKeyInput("");
      setHasKey(true);
      setError("");
    }
  }

  return (
    <section>
      <form className="search-form" onSubmit={handleSearch}>
        <label htmlFor="query" className="visually-hidden">Search recipes</label>
        <input
          id="query"
          type="text"
          placeholder="Search recipes, e.g. pasta"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Searching…" : "Search"}
        </button>
      </form>

      <p className="source-note">
        {hasKey
          ? "Using the Spoonacular API."
          : "Demo mode: no Spoonacular key set, so results come from TheMealDB. Add a key below to use Spoonacular."}
      </p>

      <details className="key-box">
        <summary>API key settings</summary>
        <p>Paste your Spoonacular API key (saved only in this browser), or set it in config.js.</p>
        <input
          type="text"
          value={keyInput}
          placeholder="Spoonacular API key"
          onChange={(e) => setKeyInput(e.target.value)}
        />
        <button type="button" onClick={saveKey}>Save key</button>
      </details>

      {error && <p className="error">{error}</p>}

      <div className="grid">
        {recipes.map((recipe) => (
          <Link to={`/recipe/${recipe.source}/${recipe.id}`} key={recipe.id} className="card">
            <img src={recipe.image} alt={recipe.title} />
            <h3>{recipe.title}</h3>
          </Link>
        ))}
      </div>
    </section>
  );
}
