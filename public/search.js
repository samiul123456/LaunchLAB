// Issue #13: Search box on the dashboard
// Everything is inside { } so names don't clash with script.js
{
  const input = document.getElementById('apiSearchInput');
  const button = document.getElementById('apiSearchButton');
  const results = document.getElementById('apiSearchResults');

  // Show one line of text under the search box
  function showLine(text) {
    const item = document.createElement('li');
    item.textContent = text;
    results.appendChild(item);
  }

  // Ask the server for flags that match the text
  async function runSearch() {
    const text = input.value.trim();
    results.innerHTML = '';

    if (!text) {
      showLine('Please type a name to search');
      return;
    }

    try {
      const res = await fetch('/api/flags/search?name=' + encodeURIComponent(text));
      const data = await res.json();

      if (!res.ok) {
        showLine(data.error); // e.g. "No flags found"
        return;
      }

      data.forEach(flag => showLine(flag.name));
    } catch (err) {
      showLine('Something went wrong. Is the server running?');
    }
  }

  button.addEventListener('click', runSearch);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') runSearch();
  });
}