import { useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import Search from "./Search.jsx";
import RecipeDetails from "./RecipeDetails.jsx";

export default function App() {
  // Kept in App so the results are still there after going back from a recipe
  const [query, setQuery] = useState("");
  const [recipes, setRecipes] = useState([]);

  return (
    <div className="app">
      <header className="header">
        <Link to="/" className="logo">🍝 Recipe Finder</Link>
      </header>
      <main className="content">
        <Routes>
          <Route
            path="/"
            element={
              <Search
                query={query}
                setQuery={setQuery}
                recipes={recipes}
                setRecipes={setRecipes}
              />
            }
          />
          <Route path="/recipe/:source/:id" element={<RecipeDetails />} />
        </Routes>
      </main>
    </div>
  );
}
