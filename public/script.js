
// LaunchLAB Dashboard Functionality

const API_URL = '/api/flags';

let flags = [];

const form = document.getElementById('createFlagForm');
const flagList = document.getElementById('flagList');
const searchInput = document.getElementById('searchFlags');
const message = document.getElementById('message');

// Display success or error messages
function showMessage(text, type) {
    message.textContent = text;
    message.className = type;
}

// Load flags from the backend
async function loadFlags() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error('Unable to load flags');
        }

        flags = await response.json();

        updateStatistics();
        displayFlags();

    } catch (error) {
        showMessage(error.message, 'error');
        flagList.textContent = 'Unable to load feature flags.';
    }
}

// Update dashboard statistics
function updateStatistics() {
    const active = flags.filter(flag => flag.enabled).length;

    document.getElementById('totalFlags').textContent =
        flags.length;

    document.getElementById('activeFlags').textContent =
        active;

    document.getElementById('inactiveFlags').textContent =
        flags.length - active;
}

// Display flags and search results
function displayFlags() {
    const search = searchInput.value.toLowerCase();

    const filteredFlags = flags.filter(flag =>
        flag.name.toLowerCase().includes(search)
    );

    flagList.replaceChildren();

    if (filteredFlags.length === 0) {
        const row = flagList.insertRow();
        const cell = row.insertCell();

        cell.colSpan = 6;
        cell.textContent = 'No feature flags found.';
        return;
    }

    filteredFlags.forEach(flag => {
        const row = flagList.insertRow();

        row.insertCell().textContent = flag.name;

        row.insertCell().textContent =
            flag.description || 'No description';

        const statusCell = row.insertCell();
        const status = document.createElement('span');

        status.textContent = flag.enabled ? 'ON' : 'OFF';
        status.className = flag.enabled
            ? 'status status-on'
            : 'status status-off';
            // Click the badge to turn the flag ON/OFF (Issue #2)
            status.style.cursor = 'pointer';
            status.title = 'Click to turn ON/OFF';
            status.addEventListener('click', async () => {
                await fetch(`/api/flags/${flag.id}/toggle`, { method: 'PATCH' });
                location.reload();
            });

        statusCell.appendChild(status);

        row.insertCell().textContent = `${flag.rollout}%`;

        row.insertCell().textContent =
            new Date(flag.createdAt).toLocaleDateString('en-GB');

        const actionCell = row.insertCell();
        const deleteButton = document.createElement('button');

        deleteButton.textContent = 'Delete';
        deleteButton.className = 'delete-btn';

        deleteButton.addEventListener('click', () => {
            deleteFlag(flag.id, flag.name);
        });
const toggleButton = document.createElement('button');

toggleButton.type = 'button';
toggleButton.textContent = flag.enabled ? 'Turn OFF' : 'Turn ON';
toggleButton.className = 'toggle-btn';

toggleButton.addEventListener('click', () => {
    toggleFlag(flag.id, toggleButton);
});

actionCell.appendChild(toggleButton);
        actionCell.appendChild(deleteButton);
    });
}

// Create a new feature flag
form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const name = document.getElementById('flagName').value.trim();

    const description =
        document.getElementById('flagDescription').value.trim();

    if (!name) {
        showMessage('Flag name is required.', 'error');
        return;
    }

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, description })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Unable to create flag');
        }

        form.reset();

        showMessage('Feature flag created successfully!', 'success');

        await loadFlags();

    } catch (error) {
        showMessage(error.message, 'error');
    }
});

// Delete a feature flag
async function deleteFlag(id, name) {
    const confirmed = confirm(`Delete "${name}"?`);

    if (!confirmed) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: 'DELETE'
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Unable to delete flag');
        }

        showMessage('Feature flag deleted successfully!', 'success');

        await loadFlags();
// Toggle feature flag ON or OFF
async function toggleFlag(id, button) {
    button.disabled = true;

    try {
        const response = await fetch(`${API_URL}/${id}/toggle`, {
            method: 'PATCH'
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Unable to toggle flag');
        }

        showMessage(data.message || 'Flag updated successfully!', 'success');

        await loadFlags();

    } catch (error) {
        showMessage(error.message, 'error');
    } finally {
        button.disabled = false;
    }
}
    } catch (error) {
        showMessage(error.message, 'error');
    }
}

// Search feature flags
searchInput.addEventListener('input', displayFlags);

// Load dashboard when the page opens
loadFlags();
