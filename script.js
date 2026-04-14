const form = document.getElementById("searchForm");
const input = document.getElementById("wordInput");
const result = document.getElementById("result");
const errorDiv = document.getElementById("error");
const favoritesList = document.getElementById("favoritesList");

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

// Load favorites on start
renderFavorites();

// FORM SUBMIT EVENT
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const word = input.value.trim();
  if (!word) return;

  fetchWord(word);
});

// FETCH WORD FROM API
async function fetchWord(word) {
  try {
    errorDiv.textContent = "";
    result.classList.add("hidden");

    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);

    if (!res.ok) {
      throw new Error("Word not found");
    }

    const data = await res.json();
    displayWord(data[0]);

  } catch (err) {
    errorDiv.textContent = "❌ Word not found. Try another word.";
  }
}

// DISPLAY DATA
function displayWord(data) {
  const phonetic = data.phonetics.find(p => p.audio) || {};
  const audio = phonetic.audio;

  let meaningsHTML = "";

  data.meanings.forEach(meaning => {
    meaningsHTML += `
      <div class="definition">
        <h3>${meaning.partOfSpeech}</h3>
        <p>${meaning.definitions[0].definition}</p>
        ${meaning.definitions[0].example ? `<em>Example: ${meaning.definitions[0].example}</em>` : ""}
        
        <div class="synonyms">
          ${meaning.synonyms?.slice(0, 5).map(s => `<span>${s}</span>`).join("") || ""}
        </div>
      </div>
    `;
  });

  result.innerHTML = `
    <h2>${data.word}</h2>
    <p><strong>Origin:</strong> ${data.origin || "N/A"}</p>

    ${audio ? `<button class="audio-btn" onclick="playAudio('${audio}')">🔊 Listen</button>` : ""}

    ${meaningsHTML}

    <button class="save-btn" onclick="saveWord('${data.word}')">⭐ Save Word</button>
  `;

  result.classList.remove("hidden");
}

// AUDIO PLAY
function playAudio(url) {
  new Audio(url).play();
}

// SAVE WORD
function saveWord(word) {
  if (!favorites.includes(word)) {
    favorites.push(word);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    renderFavorites();
  }
}

// RENDER FAVORITES
function renderFavorites() {
  favoritesList.innerHTML = "";

  favorites.forEach(word => {
    const li = document.createElement("li");
    li.textContent = word;

    li.onclick = () => {
      input.value = word;
      fetchWord(word);
    };

    favoritesList.appendChild(li);
  });
}