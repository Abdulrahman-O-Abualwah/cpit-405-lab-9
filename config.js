// Put your Spoonacular API key here (console -> Profile -> API Key)
export const SPOONACULAR_API_KEY = "PASTE_YOUR_API_KEY_HERE";

export function getApiKey() {
  const saved = localStorage.getItem("spoonacularKey");
  if (saved) return saved;
  return SPOONACULAR_API_KEY.startsWith("PASTE") ? "" : SPOONACULAR_API_KEY;
}

export const API_BASE = "https://api.spoonacular.com";
