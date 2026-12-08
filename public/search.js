// Issue #13: Search box on the dashboard
const searchInput = document.getElementById('searchInput');
const searchButton = document.getElementById('searchButton');
const searchResults = document.getElementById('searchResults');

// Show one line of text in the results list
function showMessage(text) {
  const item = document.createElement('li');
  item.textContent = text;
  searchResults.appendChild(item);
}

// Ask the server for flags that match the text
async function searchFlags() {
  const text = searchInput.value.trim();
  searchResults.innerHTML = '';

  if (!text) {
    showMessage('Please type a name to search');
    return;
  }

  try {
    const res = await fetch('/api/flags/search?name=' + encodeURIComponent(text));
    const data = await res.json();

    if (!res.ok) {
      showMessage(data.error); // e.g. "No flags found"
      return;
    }

    data.forEach(flag => showMessage(flag.name));
  } catch (err) {
    showMessage('Something went wrong. Is the server running?');
  }
}

// Search when the button is clicked or Enter is pressed
searchButton.addEventListener('click', searchFlags);
searchInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') searchFlags();
});