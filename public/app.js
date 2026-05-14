document.addEventListener('DOMContentLoaded', () => {
    fetchItems();
    connectWebSocket();
});

// Fetch initial item data from the Express API
async function fetchItems() {
    try {
        const response = await fetch('/api/items');
        const json = await response.json();
        if (json.success) {
            renderItems(json.data);
        }
    } catch (error) {
        console.error("Failed to fetch items:", error);
    }
}

// Draw items on the screen
function renderItems(items) {
    const grid = document.getElementById('itemGrid');
    grid.innerHTML = ''; 

    Object.values(items).forEach(item => {
        const projTag = item.projected ? `<span class="projected-tag">PROJECTED</span>` : '';
        
        const card = document.createElement('div');
        card.className = 'item-card';
        card.id = `item-${item.id}`;
        card.innerHTML = `
            <div class="item-name">${item.name} ${projTag}</div>
            
            <div class="stat-row">
                <span class="stat-label">Value</span>
                <span class="stat-value val-num">${item.value.toLocaleString()}</span>
            </div>
            
            <div class="stat-row">
                <span class="stat-label">RAP</span>
                <span class="stat-value rap-num">${item.rap.toLocaleString()}</span>
            </div>
            
            <div class="stat-row">
                <span class="stat-label">Demand</span>
                <span class="stat-value">${item.demand}</span>
            </div>
            
            <div class="stat-row">
                <span class="stat-label">Trend</span>
                <span class="stat-value">${item.trend}</span>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Connect to WebSocket for live RAP tracking
function connectWebSocket() {
    // Automatically use wss:// (secure) if on Render, and ws:// if local
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${protocol}//${window.location.host}`);

    ws.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === 'MARKET_UPDATE') {
            updateLiveItem(data.item, data.newRap);
        }
    };

    ws.onclose = () => {
        console.log("Disconnected from live feed. Reconnecting in 3s...");
        setTimeout(connectWebSocket, 3000);
    };
}

// Flash green/red when an item updates
function updateLiveItem(id, newRap) {
    const card = document.getElementById(`item-${id}`);
    if (card) {
        const rapElement = card.querySelector('.rap-num');
        const currentRap = parseInt(rapElement.innerText.replace(/,/g, ''));
        
        rapElement.innerText = newRap.toLocaleString();
        
        // Flash green if went up, red if went down
        if (newRap > currentRap) {
            rapElement.style.color = 'var(--success)';
            rapElement.style.textShadow = '0 0 10px var(--success)';
        } else {
            rapElement.style.color = 'var(--danger)';
            rapElement.style.textShadow = '0 0 10px var(--danger)';
        }

        // Reset color back to normal after 1 second
        setTimeout(() => {
            rapElement.style.color = '';
            rapElement.style.textShadow = 'none';
        }, 1000);
    }
}