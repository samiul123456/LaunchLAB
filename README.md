# LaunchLAB

LaunchLAB is a feature flag management and A/B testing platform.
It lets a team turn features ON or OFF without changing the code.

## Features
- Create a flag
- Turn a flag ON / OFF
- List all flags
- Delete a flag
- Percentage rollout (show a feature to only some users)
- Search flags by name

## Built with
- JavaScript
- Node.js and Express

## How to install
1. Install Node.js from https://nodejs.org
2. Download this project:
   git clone https://github.com/samiul123456/LaunchLAB.git
3. Go into the folder:
   cd LaunchLAB
4. Install the packages:
   npm install

## How to run
node server.js

Then open http://localhost:3000 in your browser.

## Example: search for a flag
http://localhost:3000/api/flags/search?name=dark

## Team
- Samiul – create flag, turn on/off, percentage rollout
- Rifat – list flags, delete flag, tests, UML diagrams
- Anika – search flag, README
