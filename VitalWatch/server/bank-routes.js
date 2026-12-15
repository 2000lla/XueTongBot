// Bank API routes — add to existing Express server with: require('./bank-routes')(app);
const fs = require('fs');
const path = require('path');

const DATA_FILE = path.join('/app/data', 'bank.json');

function loadBank() {
    try {
        if (fs.existsSync(DATA_FILE)) {
            return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
        }
    } catch (e) {
        console.error('Failed to load bank:', e.message);
    }
    return { schemaVersion: 2, subjects: [] };
}

function saveBank(bank) {
    const dir = path.dirname(DATA_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(bank, null, 2), 'utf8');
}

module.exports = function (app) {
    // GET /api/bank — watch fetches the full question bank
    app.get('/api/bank', (req, res) => {
        res.json(loadBank());
    });

    // POST /api/bank/upload — replace the entire bank
    app.post('/api/bank/upload', (req, res) => {
        const bank = req.body;
        if (!bank || !Array.isArray(bank.subjects)) {
            return res.status(400).json({ error: "Invalid bank format: missing 'subjects' array" });
        }
        bank.schemaVersion = 2;
        saveBank(bank);
        res.json({ ok: true, totalSubjects: bank.subjects.length });
    });

    // GET /api/bank/export — download bank JSON
    app.get('/api/bank/export', (req, res) => {
        res.setHeader('Content-Disposition', 'attachment; filename="questionbank.json"');
        res.json(loadBank());
    });

    // GET /editor — serve the web editor page
    app.get('/editor', (req, res) => {
        res.sendFile(path.join(__dirname, 'editor.html'));
    });

    // GET / — redirect to editor
    app.get('/', (req, res) => {
        res.redirect('/editor');
    });

    console.log('Bank API routes registered: /api/bank, /api/bank/upload, /editor');
};
