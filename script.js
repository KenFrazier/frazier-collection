let currentMovies = [];
const apiKey = "eca8d16ff260713fb20c64f1e43a7c86";
const url = `https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}`;

const imageUrl = "https://image.tmdb.org/t/p/w500";
const movieList = document.getElementById("movieList");

function showMovies(movies) {
  currentMovies = movies;
  movieList.innerHTML = "";

  movies.forEach(movie => {
    if (!movie.poster_path) {
       return;
    }


    movieList.innerHTML += `
      <div class="movie" data-id="${movie.id}">
        <img src="${imageUrl}${movie.poster_path}" alt="${movie.title || movie.name}">
        <h3>${movie.title || movie.name}</h3>
        <p>⭐ ${movie.vote_average.toFixed(1)}</p>
      </div>
    `;
  });
}
async function getMovies() {
  const response = await fetch(url);
  const data = await response.json();
  showMovies(data.results);
}

getMovies();

const searchTab = document.getElementById("searchTab");


async function searchMovies(text) {
  const searchUrl = `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${encodeURIComponent(text)}`;
  const response = await fetch(searchUrl);
  const data = await response.json();
  showMovies(data.results);
}


searchTab.addEventListener("keyup", () => {
  const text =searchTab.value;

  if (text.trim() === "") {
    getMovies();
  } else {
    searchMovies(text);
  }
});

const categoryButtons = document.querySelectorAll(".cat-btn");

async function loadCategory(path, type) {
  const categoryUrl = `https://api.themoviedb.org/3/${path}api_key=${apiKey}`;
  const response = await fetch(categoryUrl);
  const data = await response.json();

  const list = data.results.map(m => ({ ...m, media_type: type}));
  showMovies(list);
}

categoryButtons.forEach(button => {
  button.addEventListener("click", () => {
    searchTab.value = "";
    loadCategory(button.dataset.path, button.dataset.type || "movie");
  });
});

const modal = document.getElementById("modal");
const modalTitle = document.getElementById("modalTitle");
const modalOverview = document.getElementById("modalOverview");
const closeBtn = document.getElementById("closeBtn");

// 1. Trailer code first (the block you pasted in the wrong place)
const trailerBox = document.getElementById("trailerBox");

async function showTrailer(id, type) {
  trailerBox.innerHTML = "";

  const videoUrl = `https://api.themoviedb.org/3/${type}/${id}/videos?api_key=${apiKey}`;
  const response = await fetch(videoUrl);
  const data = await response.json();

  const trailer = data.results.find(v => v.site === "YouTube" && v.type === "Trailer");
  if (!trailer) return;

  trailerBox.innerHTML = `
    <iframe width="100%" height="280"
      src="https://www.youtube.com/embed/${trailer.key}"
      allowfullscreen></iframe>
  `;
}

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];
let currentMovie = null;

const favBtn = document.getElementById("favBtn");
const favoritesBtn = document.getElementById("favoritesBtn");

function saveFavorites() {
  localStorage.setItem("favorites", JSON.stringify(favorites));
}

function updateFavBtn() {
  const isFav = favorites.some(m => m.id === currentMovie.id);
  favBtn.textContent = isFav ? "❤ Saved" : "♡ Save to favorites";
}

favBtn.addEventListener("click", () => {
  const isFav = favorites.some(m => m.id === currentMovie.id);

  if (isFav) {
    favorites = favorites.filter(m => m.id !== currentMovie.id);
  } else {
    favorites.push(currentMovie);
  }

  saveFavorites();
  updateFavBtn();
});

favoritesBtn.addEventListener("click", () => {
  searchTab.value = "";
  showMovies(favorites);
});

const watchBox = document.getElementById("watchBox");

async function showWhereToWatch(id, type) {
  watchBox.innerHTML = "";

  const watchUrl = `https://api.themoviedb.org/3/${type}/${id}/watch/providers?api_key=${apiKey}`;
  const response = await fetch(watchUrl);
  const data = await response.json();

  const kenya = data.results.KE;
  if (!kenya || !kenya.flatrate) {
    watchBox.innerHTML = `<p>Watch on: ${names}</p><small>Data by JustWatch</small>`;
    return;
  }

  const names = kenya.flatrate.map(p => p.provider_name).join(", ");
  watchBox.innerHTML = `<p>📺 Watch on: ${names}</p><small>Data by JustWatch</small>`;
}
// 2. Then the click code, in one piece
movieList.addEventListener("click", (event) => {
  const card = event.target.closest(".movie");
  if (!card) return;

  const id = Number(card.dataset.id);
  const movie = currentMovies.find(m => m.id === id);
  const type = movie.media_type || "movie"
  currentMovie = movie;
  updateFavBtn();

  modalTitle.textContent = movie.title || movie.name;
  modalOverview.textContent = movie.overview;
  modal.classList.remove("hidden");
  showTrailer(id, type);
  showWhereToWatch(id, type);
});

// 3. Then the close code
closeBtn.addEventListener("click", () => {
  modal.classList.add("hidden");
  trailerBox.innerHTML = "";
  watchBox.innerHTML = "";
});
