let lastUrl = "";
let lastType = "movie";
let page = 1;
const loadMoreBtn = document.getElementById("loadMoreBtn");
let currentMovies = [];
const apiKey = "eca8d16ff260713fb20c64f1e43a7c86";
const url = `https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}`;

const imageUrl = "https://image.tmdb.org/t/p/w500";
const movieList = document.getElementById("movieList");
const loading = document.getElementById("loading")

function showMovies(movies, append = false) {
 if (append) {
  currentMovies = [...currentMovies, ...movies];
 } else {
  currentMovies = movies;
  movieList.innerHTML = "";
 }

  loading.style.display = "none";

  movies.forEach(movie => {
    if (!movie.poster_path) {
       return;
   }

    const date = movie.release_date || movie.first_air_date || "";
    const year = date.slice(0, 4);
   
    movieList.innerHTML += `
      <div class="movie" data-id="${movie.id}">
        <img src="${imageUrl}${movie.poster_path}" alt="${movie.title || movie.name}">
        <h3>${movie.title || movie.name}</h3>
        <p>${year} • ⭐ ${movie.vote_average.toFixed(1)}</p>
      </div>
    `;
  });
}

async function fetchList(baseUrl, type, append) {
  loading.style.display = "block";
  lastUrl = baseUrl;
  lastType = type;
  if (!append) page = 1;

  const response = await fetch(`${baseUrl}&page=${page}`);
  const data = await response.json();

  let list = data.results;
  if (type === "multi") {
    list = list.filter(m => m.media_type === "movie" || m.media_type === "tv");
  } else {
    list = list.map(m => ({ ...m, media_type: type }));
  }

  showMovies(list, append);
  loadMoreBtn.style.display = page >= data.total_pages ? "none" : "block";
}

function getMovies() {
  fetchList(`https://api.themoviedb.org/3/movie/popular?api_key=${apiKey}`, "movie", false);
}

function searchMovies(text) {
  fetchList(`https://api.themoviedb.org/3/search/multi?api_key=${apiKey}&query=${encodeURIComponent(text)}`, "multi", false);
}

function loadCategory(path, type) {
  fetchList(`https://api.themoviedb.org/3/${path}api_key=${apiKey}`, type, false);
}

loadMoreBtn.addEventListener("click", () => {
  page++;
  fetchList(lastUrl, lastType, true);
});

getMovies();

const searchTab = document.getElementById("searchTab");

searchTab.addEventListener("keyup", () => {
  const text = searchTab.value;

  if (text.trim() === "") {
    getMovies();
  } else {
    searchMovies(text);
  }
});

const categoryButtons = document.querySelectorAll(".cat-btn");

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
  loadMoreBtn.style.display = "none";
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
