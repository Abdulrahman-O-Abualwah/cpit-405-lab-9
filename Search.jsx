import { useState } from "react";
import { Link } from "react-router-dom";
import { API_BASE, getApiKey } from "./config.js";

export default function Search({ query, setQuery, recipes, setRecipes }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [keyInput, setKeyInput] = useState("");

  // fetch called from an event handler (user submits the search form)
  async function handleSearch(event) {
    event.preventDefault();
    const apiKey = getApiKey();
    if (!apiKey) {
      setError("Add your Spoonacular API key first (API key settings below).");
      return;
    }
    if (!query.trim()) return;

    setLoading(true);
    setError("");
    try {
      const url = `${API_BASE}/recipes/complexSearch?query=${encodeURIComponent(
        query
      )}&number=12&apiKey=${apiKey}`;
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      const data = await response.json();
      setRecipes(data.results);
      if (data.results.length === 0) setError("No recipes found.");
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
      setError("");
    }
  }

  return (
    <section>
      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Search recipes, e.g. pasta"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Searching…" : "Search"}
        </button>
      </form>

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
          <Link to={`/recipe/${recipe.id}`} key={recipe.id} className="card">
            <img src={recipe.image} alt={recipe.title} />
            <h3>{recipe.title}</h3>
          </Link>
        ))}
      </div>
    </section>
  );
}
