// Admin Data Store - Enhanced with Google Sheets Integration
// Simple online data storage using admin password protection
// Now with Google Sheets backup capability

// Import Google Sheets API (if available)
let googleSheetsAPI = null;
if (typeof window !== 'undefined' && window.GoogleSheetsAPI) {
    googleSheetsAPI = window.GoogleSheetsAPI;
}

// Admin credentials (change these)
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'mahor123';

// In-memory storage (will work when hosted with server-side support)
let weddingWishes = [];

// Local storage fallback
function getStoredWishes() {
    if (typeof Storage !== 'undefined') {
        return JSON.parse(localStorage.getItem('weddingWishes') || '[]');
    }
    return weddingWishes;
}

function saveStoredWishes(wishes) {
    if (typeof Storage !== 'undefined') {
        localStorage.setItem('weddingWishes', JSON.stringify(wishes));
    }
    weddingWishes = wishes;
}

// Admin authentication
function authenticateAdmin(username, password) {
    return username === ADMIN_USERNAME && password === ADMIN_PASSWORD;
}

// Save wish with Google Sheets backup
async function saveWish(wishData) {
    // Save to localStorage first (immediate)
    const wishes = getStoredWishes();
    const newWish = {
        ...wishData,
        timestamp: new Date().toISOString(),
        id: Date.now() // Unique ID
    };
    wishes.push(newWish);
    saveStoredWishes(wishes);
    
    // Try to save to Google Sheets (async)
    if (googleSheetsAPI) {
        try {
            const result = await googleSheetsAPI.saveWish(wishData);
            console.log('Google Sheets save result:', result);
            
            // Mark as synced if successful
            if (result.status === 'success') {
                const syncedWishes = JSON.parse(localStorage.getItem('syncedWishes') || '[]');
                syncedWishes.push(newWish.id);
                localStorage.setItem('syncedWishes', JSON.stringify(syncedWishes));
            }
        } catch (error) {
            console.log('Google Sheets save failed, using localStorage only:', error);
        }
    }
    
    return wishes;
}

// Get all wishes (try Google Sheets first, then localStorage)
async function getAllWishes() {
    if (googleSheetsAPI) {
        try {
            const result = await googleSheetsAPI.getAllWishes();
            if (result.status === 'success' && result.wishes) {
                return result.wishes;
            }
        } catch (error) {
            console.log('Google Sheets fetch failed, using localStorage:', error);
        }
    }
    
    return getStoredWishes();
}

// Get statistics from Google Sheets or localStorage
async function getStats() {
    if (googleSheetsAPI) {
        try {
            const result = await googleSheetsAPI.getStats();
            if (result.status === 'success' && result.stats) {
                return result.stats;
            }
        } catch (error) {
            console.log('Google Sheets stats failed, calculating from localStorage:', error);
        }
    }
    
    // Calculate from localStorage
    const wishes = getStoredWishes();
    return {
        total: wishes.length,
        confirmed: wishes.filter(w => w.attendance === 'Yes').length,
        pending: wishes.filter(w => !w.attendance || w.attendance === 'Maybe').length,
        declined: wishes.filter(w => w.attendance === 'No').length
    };
}

// Export to CSV (admin only)
function exportToCSV() {
    const wishes = getStoredWishes();
    if (wishes.length === 0) return '';
    
    let csv = 'Entry,EntryName,Name,Message,Date,Email,Phone,Attendance\n';
    wishes.forEach((wish, index) => {
        csv += `${index + 1},"${wish.entryName || wish.name}","${wish.name}","${wish.message}","${wish.date}","${wish.email || ''}","${wish.phone || ''}","${wish.attendance || ''}"\n`;
    });
    return csv;
}

// Export to Excel format (admin only)
function exportToExcel() {
    const wishes = getStoredWishes();
    if (wishes.length === 0) return '';
    
    // Create Excel-compatible CSV with proper formatting
    let excelData = 'Entry#,Guest Name,Message,Date & Time,Email,Phone,Attendance,Notes\n';
    wishes.forEach((wish, index) => {
        const message = wish.message ? `"${wish.message.replace(/"/g, '""')}"` : '""';
        const name = wish.name || wish.entryName || 'Unknown';
        const date = wish.date ? `"${wish.date}"` : '""';
        const email = wish.email ? `"${wish.email}"` : '""';
        const phone = wish.phone ? `"${wish.phone}"` : '""';
        const attendance = wish.attendance ? `"${wish.attendance}"` : '""';
        const notes = wish.notes ? `"${wish.notes.replace(/"/g, '""')}"` : '""';
        
        excelData += `${index + 1},"${name}",${message},${date},${email},${phone},${attendance},${notes}\n`;
    });
    return excelData;
}

// Generate Excel template
function generateExcelTemplate() {
    const template = 'Entry#,Guest Name,Message,Date & Time,Email,Phone,Attendance,Notes\n';
    template += '1,"Example Guest","Your wedding message here!","25/03/2026, 12:30:45 PM","guest@email.com","1234567890","Yes","Additional notes"\n';
    template += '2,"Another Guest","Congratulations!","25/03/2026, 01:15:22 PM","another@email.com","9876543210","Maybe","Bringing +1"\n';
    return template;
}

// Download CSV file
function downloadCSV() {
    const csv = exportToCSV();
    if (!csv) {
        alert('No wishes to download!');
        return;
    }
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wedding-wishes.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

// Download Excel file
function downloadExcel() {
    const excelData = exportToExcel();
    if (!excelData) {
        alert('No wishes to download!');
        return;
    }
    
    const blob = new Blob([excelData], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wedding-wishes-excel.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

// Download Excel template
function downloadExcelTemplate() {
    const template = generateExcelTemplate();
    const blob = new Blob([template], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wedding-data-template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

// Server-side simulation (when hosted)
if (typeof window === 'undefined') {
    // Node.js server code example
    const express = require('express');
    const app = express();
    app.use(express.json());
    
    // Store wishes in memory (or use database)
    let serverWishes = [];
    
    app.post('/api/wishes', (req, res) => {
        const { auth, wish } = req.body;
        
        // Simple auth check
        if (auth !== ADMIN_PASSWORD) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        
        serverWishes.push({
            ...wish,
            timestamp: new Date().toISOString(),
            id: Date.now()
        });
        
        res.json({ success: true, total: serverWishes.length });
    });
    
    app.get('/api/wishes', (req, res) => {
        const { auth } = req.query;
        
        if (auth !== ADMIN_PASSWORD) {
            return res.status(401).json({ error: 'Unauthorized' });
        }
        
        res.json({ wishes: serverWishes });
    });
    
    app.listen(3000, () => {
        console.log('Admin data store running on port 3000');
    });
}

// Browser-side API
if (typeof window !== 'undefined') {
    window.AdminDataStore = {
        authenticate: authenticateAdmin,
        saveWish: saveWish,
        getAllWishes: getAllWishes,
        exportToCSV: exportToCSV,
        downloadCSV: downloadCSV,
        exportToExcel: exportToExcel,
        downloadExcel: downloadExcel,
        generateExcelTemplate: generateExcelTemplate,
        downloadExcelTemplate: downloadExcelTemplate,
        
        // Try to save to external service
        saveToExternal: async function(wish) {
            // Method 1: JSONBin (free service)
            try {
                const response = await fetch('https://api.jsonbin.io/v3/b', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-Master-Key': 'YOUR_JSONBIN_KEY' // Get free key from jsonbin.io
                    },
                    body: JSON.stringify({
                        weddingWishes: getStoredWishes(),
                        lastUpdated: new Date().toISOString()
                    })
                });
                
                if (response.ok) {
                    const data = await response.json();
                    console.log('Saved to JSONBin:', data.record);
                    return true;
                }
            } catch (error) {
                console.log('JSONBin backup failed:', error);
            }
            
            // Method 2: GitHub Gist (if you have GitHub token)
            try {
                const response = await fetch('https://api.github.com/gists', {
                    method: 'POST',
                    headers: {
                        'Authorization': 'token YOUR_GITHUB_TOKEN',
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        description: 'Wedding Wishes Backup',
                        public: false,
                        files: {
                            'wedding-wishes.json': {
                                content: JSON.stringify(getStoredWishes(), null, 2)
                            }
                        }
                    })
                });
                
                if (response.ok) {
                    const data = await response.json();
                    console.log('Saved to GitHub Gist:', data.html_url);
                    return true;
                }
            } catch (error) {
                console.log('GitHub Gist backup failed:', error);
            }
            
            // Method 3: Pastebin (simple text storage)
            try {
                const response = await fetch('https://pastebin.com/api/api_post.php', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded'
                    },
                    body: new URLSearchParams({
                        api_dev_key: 'YOUR_PASTEBIN_KEY',
                        api_option: 'paste',
                        api_paste_code: JSON.stringify(getStoredWishes(), null, 2),
                        api_paste_private: '1',
                        api_paste_name: 'wedding-wishes'
                    })
                });
                
                if (response.ok) {
                    const data = await response.text();
                    console.log('Saved to Pastebin:', data);
                    return true;
                }
            } catch (error) {
                console.log('Pastebin backup failed:', error);
            }
            
            return false; // All methods failed
        }
    };
}
