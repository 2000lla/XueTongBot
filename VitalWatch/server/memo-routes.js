// Simple text memo relay: web input → watch display
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join('/app/data', 'memo.json');

function load() {
    try { if (fs.existsSync(DATA_FILE)) return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); }
    catch (e) { console.error(e.message); }
    return { text: '', updatedAt: null };
}

function save(data) {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = function (app) {
    app.get('/api/memo', (req, res) => {
        res.json(load());
    });

    app.post('/api/memo', (req, res) => {
        const text = (req.body && req.body.text !== undefined) ? String(req.body.text) : '';
        const data = { text, updatedAt: new Date().toISOString() };
        save(data);
        res.json({ ok: true });
    });

    app.get('/editor', (req, res) => {
        res.sendFile(path.join(__dirname, 'editor.html'));
    });

    app.get('/', (req, res) => {
        res.redirect('/editor');
    });

    console.log('Memo routes: GET/POST /api/memo, /editor');
};
