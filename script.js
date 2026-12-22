// The name used to save favorites in localStorage
const STORAGE_KEY = "quotely-favorites";

// Page elements
const quoteText = document.getElementById("quote-text");
const quoteAuthor = document.getElementById("quote-author");
const quoteCategory = document.getElementById("quote-category");
const newButton = document.getElementById("new-button");
const copyButton = document.getElementById("copy-button");
const favoriteButton = document.getElementById("favorite-button");
const filterButtons = document.querySelectorAll(".filter");
const favoritesList = document.getElementById("favorites-list");
const emptyMessage = document.getElementById("empty-message");
const statusMessage = document.getElementById("status");

// What the app is currently showing
let selectedCategory = "All";
let currentQuote = null;
let favoriteIds = loadFavorites(); // we only save the quote ids

// Read saved favorites (returns an empty list if there are none)
function loadFavorites() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return []; // storage is blocked or the data is broken
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favoriteIds));
  } catch (error) {
    showStatus("Your browser could not save favorites.");
  }
}

// Pick a random quote from the selected category
function showRandomQuote() {
  const choices = quotes.filter(function (quote) {
    const matches = selectedCategory === "All" || quote.category === selectedCategory;
    const isNew = !currentQuote || quote.id !== currentQuote.id; // avoid repeats
    return matches && isNew;
  });

  currentQuote = choices[Math.floor(Math.random() * choices.length)];

  quoteText.textContent = "“" + currentQuote.text + "”";
  quoteAuthor.textContent = "— " + currentQuote.author;
  quoteCategory.textContent = currentQuote.category;
  showStatus("");
  updateFavoriteButton();
}

function updateFavoriteButton() {
  const isFavorite = favoriteIds.includes(currentQuote.id);
  favoriteButton.textContent = isFavorite ? "♥ Favorited" : "♡ Favorite";
  favoriteButton.setAttribute("aria-pressed", isFavorite);
}

// Add the quote to favorites, or remove it if it is already there
function toggleFavorite(id) {
  if (favoriteIds.includes(id)) {
    favoriteIds = favoriteIds.filter(function (savedId) {
      return savedId !== id;
    });
  } else {
    favoriteIds.push(id);
  }

  saveFavorites();
  updateFavoriteButton();
  showFavorites();
}

// Draw the list of saved quotes
function showFavorites() {
  favoritesList.innerHTML = "";

  const saved = quotes.filter(function (quote) {
    return favoriteIds.includes(quote.id);
  });

  saved.forEach(function (quote) {
    const item = document.createElement("li");

    const text = document.createElement("span");
    text.textContent = quote.text + " — " + quote.author;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", function () {
      toggleFavorite(quote.id);
    });

    item.append(text, removeButton);
    favoritesList.append(item);
  });

  emptyMessage.hidden = saved.length > 0;
}

function showStatus(message) {
  statusMessage.textContent = message;
}

async function copyQuote() {
  const text = "“" + currentQuote.text + "” — " + currentQuote.author;

  try {
    await navigator.clipboard.writeText(text);
    showStatus("Copied to clipboard!");
  } catch (error) {
    showStatus("Could not copy. Please select the text and copy it.");
  }
}

// Button clicks
newButton.addEventListener("click", showRandomQuote);
copyButton.addEventListener("click", copyQuote);

favoriteButton.addEventListener("click", function () {
  toggleFavorite(currentQuote.id);
});

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    selectedCategory = button.dataset.category;

    filterButtons.forEach(function (other) {
      other.setAttribute("aria-pressed", other === button);
    });

    showRandomQuote();
  });
});

// Start the app
showRandomQuote();
showFavorites();
