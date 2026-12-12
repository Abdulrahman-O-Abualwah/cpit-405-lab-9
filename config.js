// Put your Spoonacular API key here (console -> Profile -> API Key)
export const SPOONACULAR_API_KEY = "PASTE_YOUR_API_KEY_HERE";

export function getApiKey() {
  const saved = localStorage.getItem("spoonacularKey");
  if (saved) return saved;
  return SPOONACULAR_API_KEY.startsWith("PASTE") ? "" : SPOONACULAR_API_KEY;
}

export const API_BASE = "https://api.spoonacular.com";

// Used only when no Spoonacular key is set, so the app still works in a demo.
// TheMealDB's free test key "1" needs no sign-up.
export const MEALDB_BASE = "https://www.themealdb.com/api/json/v1/1";
