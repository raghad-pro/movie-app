// ==================== Config ====================
const API_KEY = "9f4065b3";
const API_BASE = `https://www.omdbapi.com/?apikey=${API_KEY}`;

// ==================== DOM Elements ====================
const slidersContainer = document.querySelector(".sliders");
const heroTitle = document.querySelector("#hero .container h1");
const heroDetails = document.querySelector("#hero .container .details");
const heroDescription = document.querySelector("#hero .container .description");
const overlay = document.querySelector(".overlay");
const buttonsDiv = document.querySelector("#slider .buttons");
const searchInput = document.querySelector("#mainHeader .search input");
const prevBtn = document.querySelector("#prevBtn");
const nextBtn = document.querySelector("#nextBtn");
let selectedMovie = null;
let allMovies = [];

// ==================== Hero ====================
function resetHero() {
  overlay.style.background = "#000";
  heroTitle.textContent = "";
  heroDetails.innerHTML = "";
  heroDescription.textContent = "";
  buttonsDiv.style.display = "none";
}

function updateHero(movie) {
  heroTitle.textContent = movie.Title || "Unknown Title";
  heroDetails.innerHTML = `
    <span>IMDb</span>
    <span>${movie.imdbRating ?? "Not Rated"} · ${movie.Year ?? "Unknown Year"}</span>
    <span>${movie.Runtime ?? "Duration Unknown"}</span>
    <span>${movie.Genre ?? "Genre Unknown"}</span>
  `;
  heroDescription.textContent = movie.Plot || "";
}

function updateBackground(movie) {
  const poster = movie.Poster && movie.Poster !== "N/A" ? movie.Poster : null;

  if (!poster) {
    overlay.style.background = "#000";
    return;
  }

  const img = new Image();
  img.onload = () => {
    overlay.style.background = `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.2)), url('${poster}') no-repeat center center/cover`;
  };
  img.onerror = () => {
    overlay.style.background = "#000";
  };
  img.src = poster;
}

// ==================== States ====================
function showLoading() {
  resetHero();
  slidersContainer.innerHTML = `
    <div class="state-message">
     <i class="fas fa-spinner fa-spin"></i>
      <p>Loading...</p>
      <p>Please wait</p>
    </div>
  `;
}

function showError() {
  resetHero();
  slidersContainer.innerHTML = `
    <div class="state-message">
      <i class="fas fa-circle-exclamation"></i>
      <p>Something went wrong</p>
      <p>Please try again later</p>
    </div>
  `;
}

function showEmpty() {
  resetHero();
  slidersContainer.innerHTML = `
    <div class="state-message">
      <i class="fas fa-film"></i>
      <p>No Results Found</p>
      <p>Try searching for a different movie</p>
    </div>
  `;
}

// ==================== API ====================
async function fetchMovies(query = "action") {
  showLoading();
  try {
    const res = await fetch(`${API_BASE}&s=${query}&type=movie`);
    const data = await res.json();

    if (data.Response === "False") {
      showEmpty();
    } else {
      allMovies = data.Search.slice(0, 20);
      renderMovies(allMovies);
    }
  } catch (err) {
    console.log(err);
    showError();
  }
}

async function fetchMovieDetails(imdbID, isSelected) {
  try {
    const res = await fetch(`${API_BASE}&i=${imdbID}`);
    const movie = await res.json();
    updateHero(movie);
    updateBackground(movie);
    if (isSelected) selectedMovie = movie;
  } catch (err) {
    console.log("Failed to fetch movie details:", err);
  }
}

// ==================== Render ====================
function renderMovies(movies) {
  slidersContainer.innerHTML = "";
  buttonsDiv.style.display = "block";

  movies.forEach((movie, index) => {
    const card = createMovieCard(movie);
    slidersContainer.appendChild(card);

    if (index === 0) {
      selectedMovie = movie;
      fetchMovieDetails(movie.imdbID, true);
    }
  });
}

function createMovieCard(movie) {
  const card = document.createElement("div");
  card.classList.add("movie-card");

  const img = document.createElement("img");
  img.src = movie.Poster !== "N/A" ? movie.Poster : "https://placehold.co/300x450?text=No+Poster";
  img.alt = movie.Title || "Movie";
  img.onerror = () => {
    img.src = "https://placehold.co/300x450?text=No+Poster";
  };

  card.appendChild(img);

  card.addEventListener("click", () => {
    selectedMovie = movie;
    fetchMovieDetails(movie.imdbID, true);
  });

  card.addEventListener("mouseenter", () => {
    fetchMovieDetails(movie.imdbID, false);
  });

  card.addEventListener("mouseleave", () => {
    if (selectedMovie) {
      fetchMovieDetails(selectedMovie.imdbID, false);
    }
  });

  return card;
}

// ==================== Search ====================
searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const query = searchInput.value.trim();
    if (query) fetchMovies(query);
  }
});


// ==================== Carousel ====================
prevBtn.addEventListener("click", () => {
  slidersContainer.scrollBy({ left: -300 });
});

nextBtn.addEventListener("click", () => {
  slidersContainer.scrollBy({ left: 300 });
});

// ==================== Init ====================
fetchMovies();
