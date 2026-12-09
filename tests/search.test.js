
const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const net = require('node:net');
const { once } = require('node:events');

const API = 'http://localhost:3000/api/flags';
let server;
let testDirectory;

// Prepare isolated test data
before(async () => {
    // Check that port 3000 is available
    const probe = net.createServer();

    await new Promise((resolve, reject) => {
        probe.once('error', reject);
        probe.listen(3000, () => probe.close(resolve));
    });

    testDirectory = fs.mkdtempSync(
        path.join(os.tmpdir(), 'launchlab-test-')
    );

    const flags = [
        {
            id: 1,
            name: 'red-theme',
            description: 'Search test flag',
            enabled: false,
            rollout: 100,
            createdAt: new Date().toISOString()
        }
    ];

    fs.writeFileSync(
        path.join(testDirectory, 'flags.json'),
        JSON.stringify(flags)
    );

    // Start an isolated server
    server = spawn(
        process.execPath,
        [path.resolve(__dirname, '../server.js')],
        { cwd: testDirectory }
    );

    await new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            reject(new Error('Server startup timed out'));
        }, 10000);

        server.stdout.on('data', data => {
            if (data.toString().includes('running at')) {
                clearTimeout(timer);
                resolve();
            }
        });

        server.once('error', error => {
            clearTimeout(timer);
            reject(error);
        });

        server.once('exit', code => {
            clearTimeout(timer);
            reject(new Error(`Server exited: ${code}`));
        });
    });
});

// Test 1: Search for an existing flag
test('Search red returns a matching flag', async () => {
    const response = await fetch(`${API}/search?name=red`);
    const flags = await response.json();

    assert.equal(response.status, 200);
    assert.equal(flags.length, 1);
    assert.equal(flags[0].name, 'red-theme');
});

// Test 2: Search for a nonexistent flag
test('Search zzz returns no flags found', async () => {
    const response = await fetch(`${API}/search?name=zzz`);
    const data = await response.json();

    assert.equal(response.status, 404);
    assert.equal(data.error, 'No flags found');
});

// Clean up after testing
after(async () => {
    if (server && server.exitCode === null && server.signalCode === null) {
        const exited = once(server, 'exit');
        server.kill();
        await exited;
    }

    if (testDirectory) {
        fs.rmSync(testDirectory, {
            recursive: true,
            force: true
        });
    }
});
