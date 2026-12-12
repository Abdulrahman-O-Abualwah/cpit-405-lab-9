import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { API_BASE, getApiKey } from "./config.js";

export default function RecipeDetails() {
  const { id } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState("");

  // fetch called from useEffect when the component loads
  useEffect(() => {
    const apiKey = getApiKey();
    if (!apiKey) {
      setError("Missing Spoonacular API key.");
      return;
    }
    let cancelled = false;
    fetch(`${API_BASE}/recipes/${id}/information?apiKey=${apiKey}`)
      .then((response) => {
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
        return response.json();
      })
      .then((data) => {
        if (!cancelled) setRecipe(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (error) {
    return (
      <section>
        <Link to="/">← Back</Link>
        <p className="error">{error}</p>
      </section>
    );
  }
  if (!recipe) return <p>Loading recipe…</p>;

  return (
    <article className="details">
      <Link to="/">← Back to search</Link>
      <h1>{recipe.title}</h1>
      <img src={recipe.image} alt={recipe.title} />
      <p className="meta">
        ⏱ {recipe.readyInMinutes} min · 🍽 {recipe.servings} servings
      </p>

      <h2>Ingredients</h2>
      <ul>
        {recipe.extendedIngredients.map((ing, index) => (
          <li key={`${ing.id}-${index}`}>{ing.original}</li>
        ))}
      </ul>

      <h2>Instructions</h2>
      {recipe.analyzedInstructions?.length > 0 ? (
        <ol>
          {recipe.analyzedInstructions[0].steps.map((step) => (
            <li key={step.number}>{step.step}</li>
          ))}
        </ol>
      ) : recipe.instructions ? (
        <div dangerouslySetInnerHTML={{ __html: recipe.instructions }} />
      ) : (
        <p>No instructions available.</p>
      )}
    </article>
  );
}
