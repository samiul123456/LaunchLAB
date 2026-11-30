// LaunchLab server
const express = require('express');
const fs = require('fs');

const app = express();
const PORT = 3000;
const DATA_FILE = 'flags.json';

app.use(express.json());           // lets the server read JSON data
app.use(express.static('public')); // shows web pages from the "public" folder

// Read all flags from the file
function readFlags() {
  if (!fs.existsSync(DATA_FILE)) return [];
  return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

// Save all flags to the file
function saveFlags(flags) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(flags, null, 2));
}

// Issue #1: Create a flag
app.post('/api/flags', (req, res) => {
   // Error check: name must be text
  if (typeof req.body.name !== 'string') {
    return res.status(400).json({ error: 'Flag name must be text' });
  }
  const name = req.body.name.trim();

  // Error check: name must not be empty
  if (!name) {
    return res.status(400).json({ error: 'Flag name is required' });
  }

  const flags = readFlags();

  // Error check: no two flags with the same name
  if (flags.some(f => f.name === name)) {
    return res.status(409).json({ error: 'A flag with this name already exists' });
  }

  const newFlag = {
    id: Date.now(),
    name: name,
    description: req.body.description || '',
    enabled: false,   // new flags start OFF
    rollout: 100,     // percentage of users (used later in Issue #5)
    createdAt: new Date().toISOString()
  };

  flags.push(newFlag);
  saveFlags(flags);
  res.status(201).json(newFlag);
});
// Issue #2: Turn a flag on or off
app.patch('/api/flags/:id/toggle', (req, res) => {
  const flags = readFlags();
  const flag = flags.find(f => f.id === Number(req.params.id));

  // Error check: the flag must exist
  if (!flag) {
    return res.status(404).json({ error: 'Flag not found' });
  }

  flag.enabled = !flag.enabled; // switch: ON becomes OFF, OFF becomes ON
  saveFlags(flags);
  res.json(flag);
});

// Issue #5: Set percentage rollout (0 to 100)
app.patch('/api/flags/:id/rollout', (req, res) => {
  const percentage = req.body.percentage;

  // Error check: must be a whole number from 0 to 100
  if (!Number.isInteger(percentage) || percentage < 0 || percentage > 100) {
    return res.status(400).json({ error: 'Percentage must be a whole number from 0 to 100' });
  }

  const flags = readFlags();
  const flag = flags.find(f => f.id === Number(req.params.id));

  // Error check: the flag must exist
  if (!flag) {
    return res.status(404).json({ error: 'Flag not found' });
  }

  flag.rollout = percentage;
  saveFlags(flags);
  res.json(flag);
});

// Issue #5: Check if a user sees the flag
app.get('/api/flags/:id/check', (req, res) => {
  const userId = req.query.user;

  // Error check: we need a user id
  if (!userId) {
    return res.status(400).json({ error: 'User id is required' });
  }

  const flags = readFlags();
  const flag = flags.find(f => f.id === Number(req.params.id));

  if (!flag) {
    return res.status(404).json({ error: 'Flag not found' });
  }

  // Turn the user id into a number from 0 to 99 (always the same for the same user)
  let total = 0;
  for (const char of userId) {
    total += char.charCodeAt(0);
  }
  const bucket = total % 100;

  // The user sees the feature only if the flag is ON and they are inside the percentage
  const active = flag.enabled && bucket < flag.rollout;
  res.json({ flag: flag.name, user: userId, active: active });
});

app.listen(PORT, () => {
  console.log(`LaunchLab running at http://localhost:${PORT}`);
});