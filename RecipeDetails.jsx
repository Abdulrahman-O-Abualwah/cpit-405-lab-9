import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { API_BASE, MEALDB_BASE, getApiKey } from "./config.js";

// Turns either API's response into the same shape
function fromSpoonacular(data) {
  return {
    title: data.title,
    image: data.image,
    meta: `⏱ ${data.readyInMinutes} min · 🍽 ${data.servings} servings`,
    ingredients: data.extendedIngredients.map((ing) => ing.original),
    steps: data.analyzedInstructions?.[0]?.steps.map((s) => s.step) || [],
    html: data.instructions || "",
  };
}

function fromMealDb(meal) {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`];
    if (name && name.trim()) ingredients.push(`${meal[`strMeasure${i}`] || ""} ${name}`.trim());
  }
  return {
    title: meal.strMeal,
    image: meal.strMealThumb,
    meta: `${meal.strArea} · ${meal.strCategory}`,
    ingredients,
    steps: meal.strInstructions.split(/\r?\n/).map((s) => s.trim()).filter(Boolean),
    html: "",
  };
}

export default function RecipeDetails() {
  const { source, id } = useParams();
  const [recipe, setRecipe] = useState(null);
  const [error, setError] = useState("");

  // fetch called from useEffect when the component loads
  useEffect(() => {
    let cancelled = false;
    setRecipe(null);
    setError("");

    let url;
    if (source === "spoonacular") {
      const apiKey = getApiKey();
      if (!apiKey) {
        setError("Missing Spoonacular API key.");
        return;
      }
      url = `${API_BASE}/recipes/${id}/information?apiKey=${apiKey}`;
    } else {
      url = `${MEALDB_BASE}/lookup.php?i=${id}`;
    }

    fetch(url)
      .then((response) => {
        if (!response.ok) throw new Error(`Request failed (${response.status})`);
        return response.json();
      })
      .then((data) => {
        if (cancelled) return;
        setRecipe(source === "spoonacular" ? fromSpoonacular(data) : fromMealDb(data.meals[0]));
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });

    return () => {
      cancelled = true;
    };
  }, [source, id]);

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
      <p className="meta">{recipe.meta}</p>

      <h2>Ingredients</h2>
      <ul>
        {recipe.ingredients.map((ing, index) => (
          <li key={index}>{ing}</li>
        ))}
      </ul>

      <h2>Instructions</h2>
      {recipe.steps.length > 0 ? (
        <ol>
          {recipe.steps.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>
      ) : recipe.html ? (
        <div dangerouslySetInnerHTML={{ __html: recipe.html }} />
      ) : (
        <p>No instructions available.</p>
      )}
    </article>
  );
}
