const audio = document.getElementById("audio");
const playPauseBtn = document.getElementById("playPause");
const prevBtn = document.getElementById("prev");
const nextBtn = document.getElementById("next");
const cover = document.getElementById("cover");
const title = document.getElementById("title");
const artist = document.getElementById("artist");
const progress = document.getElementById("progress");
const currentTimeEl = document.getElementById("currentTime");
const durationEl = document.getElementById("duration");
const playlistEl = document.getElementById("playlist");
const moreBtn = document.getElementById("more");
const dropdownMenu = document.getElementById("dropdownMenu");
const downloadSong = document.getElementById("downloadSong");
const shareWhatsapp = document.getElementById("shareWhatsapp");
const volume = document.getElementById("volume");
const search = document.getElementById("search");
const searchResults = document.getElementById("searchResults");
const playerBox = document.getElementById("playerBox");
const addSongBtn = document.getElementById("addSong");
const modeToggle = document.getElementById("modeToggle");
const favBtn = document.getElementById("favBtn");

let playlist = [];
let currentIndex = -1;
let isPlaying = false;
let isFav = false;

// SEARCH - show multiple results with blur
search.addEventListener("keydown", async e => {
  if (e.key === "Enter") {
    const query = e.target.value.trim();
    if (!query) return;
    playerBox.classList.add("blur");
    const res = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&limit=10`);
    const data = await res.json();
    showSearchResults(data.results);
  }
});

function showSearchResults(results) {
  searchResults.innerHTML = "";
  searchResults.classList.remove("hidden");
  results.forEach(song => {
    const div = document.createElement("div");
    div.textContent = `${song.trackName} - ${song.artistName}`;
    div.onclick = () => {
      playSongData(song);
      playlist.push(song);
      renderPlaylist();
      hideSearchResults();
    };
    searchResults.appendChild(div);
  });
}

function hideSearchResults() {
  searchResults.classList.add("hidden");
  playerBox.classList.remove("blur");
}

document.addEventListener("click", e => {
  if (!searchResults.contains(e.target) && !search.contains(e.target))
    hideSearchResults();
});

// FAVORITE BUTTON
favBtn.onclick = () => {
  isFav = !isFav;
  favBtn.classList.toggle("fav", isFav);
};

// PLAY SONG DATA
function playSongData(song) {
  title.childNodes[0].textContent = song.trackName + " ";
  artist.textContent = song.artistName;
  cover.src = song.artworkUrl100?.replace("100x100", "400x400") || cover.src;
  audio.src = song.previewUrl;
  audio.play();
  playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
  isPlaying = true;
  downloadSong.href = song.previewUrl;
  shareWhatsapp.href = `https://wa.me/?text=🎧 Listen to ${song.trackName} - ${song.previewUrl}`;
}

// MANUAL ADD SONG
addSongBtn.onclick = () => {
  const name = prompt("Enter song name:");
  const artistName = prompt("Enter artist name:");
  const url = prompt("Enter song preview URL (.mp3):");
  const coverUrl = prompt("Enter cover image URL:");
  if (name && url) {
    playlist.push({ trackName: name, artistName: artistName || "Unknown", previewUrl: url, artworkUrl100: coverUrl });
    renderPlaylist();
  }
};

function renderPlaylist() {
  playlistEl.innerHTML = "";
  playlist.forEach((song, i) => {
    const li = document.createElement("li");
    li.textContent = `${song.trackName} - ${song.artistName}`;
    li.onclick = () => playSong(i);
    playlistEl.appendChild(li);
  });
}

function playSong(index) {
  currentIndex = index;
  playSongData(playlist[index]);
}

// CONTROLS
playPauseBtn.onclick = () => {
  if (!audio.src) return;
  if (isPlaying) {
    audio.pause();
    playPauseBtn.innerHTML = '<i class="fa-solid fa-play"></i>';
  } else {
    audio.play();
    playPauseBtn.innerHTML = '<i class="fa-solid fa-pause"></i>';
  }
  isPlaying = !isPlaying;
};
nextBtn.onclick = () => {
  if (playlist.length === 0) return;
  playSong((currentIndex + 1) % playlist.length);
};
prevBtn.onclick = () => {
  if (playlist.length === 0) return;
  playSong((currentIndex - 1 + playlist.length) % playlist.length);
};

// PROGRESS
audio.addEventListener("timeupdate", () => {
  if (!audio.duration) return;
  progress.value = (audio.currentTime / audio.duration) * 100;
  currentTimeEl.textContent = format(audio.currentTime);
  durationEl.textContent = format(audio.duration);
});
progress.oninput = () => {
  audio.currentTime = (progress.value / 100) * audio.duration;
};
function format(sec) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

// VOLUME
volume.oninput = () => (audio.volume = volume.value);

// DROPDOWN
moreBtn.onclick = () => dropdownMenu.classList.toggle("hidden");
document.addEventListener("click", e => {
  if (!moreBtn.contains(e.target)) dropdownMenu.classList.add("hidden");
});

// THEME TOGGLE
modeToggle.onclick = () => {
  document.body.classList.toggle("light");
  const icon = modeToggle.querySelector("i");
  icon.classList.toggle("fa-sun");
  icon.classList.toggle("fa-moon");
};
