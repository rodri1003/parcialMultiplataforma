const API_KEY = "5c38e474";
const API_URL = "https://www.omdbapi.com/";

const form = document.getElementById("search-form");
const input = document.getElementById("query");
const statusEl = document.getElementById("status");
const card = document.getElementById("card");
const titleEl = document.getElementById("movie-title");
const yearEl = document.getElementById("movie-year");
const posterEl = document.getElementById("movie-poster");
const plotEl = document.getElementById("movie-plot");
const fallbackPoster = document.getElementById("fallback-poster").innerHTML.trim();

// 🎬 Sugerencias distintas (sin Interstellar)
const SUGGESTIONS = [
  "Whiplash",
  "Parasite",
  "El Padrino",                 // OMDb acepta español/inglés
  "Spider-Man: Across the Spider-Verse",
  "The Social Network",
  "La La Land",
  "The Dark Knight",
  "Oldboy",
  "Your Name",
  "Coco"
];

// helpers
const setStatus = (msg, type = "") => {
  statusEl.textContent = msg || "";
  statusEl.className = `status ${type}`;
};
const showCard = (show) => card.classList.toggle("hidden", !show);

async function fetchByTitle(title) {
  const url = `${API_URL}?apikey=${API_KEY}&t=${encodeURIComponent(title)}&plot=full`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Error de red");
  const data = await res.json();
  return data;
}

// render de resultados
function renderMovie(data) {
  titleEl.textContent = data.Title;
  yearEl.textContent = data.Year || "—";
  const poster = data.Poster && data.Poster !== "N/A" ? data.Poster : fallbackPoster;

  posterEl.src = poster; // soporta data:image o url
  posterEl.alt = `Póster de ${data.Title}`;
  plotEl.textContent = data.Plot !== "N/A" ? data.Plot : "Sin descripción disponible.";
  showCard(true);
}

// manejo del submit
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const q = input.value.trim();
  showCard(false);
  if (!q) return setStatus("Escribe un título para buscar.");
  try {
    setStatus("Buscando…");
    const data = await fetchByTitle(q);
    if (data.Response === "False") {
      setStatus(`No se encontró: “${q}”. Prueba otro título.`, "error");
      return;
    }
    renderMovie(data);
    setStatus(""); // limpio
  } catch (err) {
    console.error(err);
    setStatus("Ups… algo salió mal. Revisa tu conexión o tu API key.", "error");
  }
});

input.addEventListener("keyup", (e) => {
  if (e.key === "Enter" && !input.value.trim()) e.preventDefault();
});

// Al cargar: elige una sugerencia al azar (distinta de Interstellar)
window.addEventListener("DOMContentLoaded", () => {
  // si viene ?q= en la URL, respétalo (extra por si te sirve)
  const params = new URLSearchParams(location.search);
  const qParam = params.get("q");

  const pick = qParam && qParam.trim()
    ? qParam.trim()
    : SUGGESTIONS[Math.floor(Math.random() * SUGGESTIONS.length)];

  // placeholder fresco
  input.placeholder = `Escribe un título… (p. ej. ${pick})`;

  // busca automáticamente una al azar al iniciar
  input.value = pick;
  form.requestSubmit();
});
