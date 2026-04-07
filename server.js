const express = require('express');
const fs = require('fs');
const path = require('path');
const app = express();

app.use(express.json());

app.use(express.static('public'));

const DATA_FILE = path.join(__dirname, 'listings.txt');

if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, '', 'utf8');
}

app.get('/api/listings', (req, res) => {
    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        const listings = data
            .split('\n')
            .filter(line => line.trim() !== '') 
            .map(line => JSON.parse(line));
        res.json(listings);
    } catch (err) {
        console.error("Error reading listings:", err);
        res.status(500).json({ error: "Could not read listings" });
    }
});

app.post('/api/listings', (req, res) => {
    const { food, location } = req.body;
    
    const newListing = { 
        id: Date.now(), 
        food: food, 
        location: location, 
        booked: false, 
        bookedBy: null,
        timestamp: new Date().toLocaleString()
    };

    try {
        fs.appendFileSync(DATA_FILE, JSON.stringify(newListing) + '\n');
        res.status(201).json(newListing);
    } catch (err) {
        console.error("Error saving listing:", err);
        res.status(500).json({ error: "Failed to save donation" });
    }
});

app.post('/api/book/:id', (req, res) => {
    const { username } = req.body; 
    const targetId = req.params.id;

    console.log(`Attempting to book ID ${targetId} for user: ${username}`);

    if (!username) {
        return res.status(400).json({ error: "Username is required for booking" });
    }

    try {
        const data = fs.readFileSync(DATA_FILE, 'utf8');
        const lines = data.split('\n').filter(line => line.trim() !== '');
        
        const updatedLines = lines.map(line => {
            let item = JSON.parse(line);
            if (item.id == targetId) {
                item.booked = true;
                item.bookedBy = username; 
            }
            return JSON.stringify(item);
        });

        fs.writeFileSync(DATA_FILE, updatedLines.join('\n') + '\n');
        res.json({ success: true });
    } catch (err) {
        console.error("Error updating booking:", err);
        res.status(500).json({ error: "Failed to process booking" });
    }
});

const PORT = 3000;
app.listen(PORT, () => {
    console.log(`
==================================================
   Annapurna Server Running!
   Link: http://localhost:${PORT}
   Storage: ${DATA_FILE}
==================================================
    `);
});