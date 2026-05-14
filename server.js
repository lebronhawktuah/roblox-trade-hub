const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');
const cors = require('cors');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Serve the frontend files from the 'public' folder
app.use(express.static(path.join(__dirname, 'public')));

// Database loader
const getItemsDB = () => {
    try {
        return JSON.parse(fs.readFileSync('./database/items.json', 'utf-8'));
    } catch (err) {
        console.error("Database read error", err);
        return {};
    }
};

// API Route: Send items to the frontend
app.get('/api/items', (req, res) => {
    res.json({ success: true, data: getItemsDB() });
});

// Realtime WebSocket Server
wss.on('connection', (ws) => {
    console.log('New user connected to live market feed.');
    
    // Simulate live RAP changes every 5 seconds for testing
    const interval = setInterval(() => {
        const itemIds = [123, 456, 789];
        const randomId = itemIds[Math.floor(Math.random() * itemIds.length)];
        
        // Broadcast the fake market spike
        const update = {
            type: 'MARKET_UPDATE',
            item: randomId,
            newRap: Math.floor(Math.random() * 2000000)
        };
        ws.send(JSON.stringify(update));
    }, 5000);

    ws.on('close', () => {
        clearInterval(interval);
        console.log('User disconnected.');
    });
});

server.listen(PORT, () => {
    console.log(`Server is live on port ${PORT}`);
});