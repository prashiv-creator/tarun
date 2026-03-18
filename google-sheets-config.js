// Google Sheets Configuration for Wedding Invitation
// Replace YOUR_WEB_APP_URL with your actual Google Apps Script URL

const GOOGLE_SHEETS_CONFIG = {
    // Your Google Apps Script Web App URL (from Step 3)
    webAppUrl: 'https://script.google.com/macros/s/AKfycby1n445QYpkzpc7LR_ruzcdqmsmtaslTfp6dS3dG3cR6l4F-nDCHze61NEWfK0jPqoe/exec',
    
    // Sheet configuration
    sheetName: 'Wedding Wishes',
    
    // Enable/disable Google Sheets backup
    enabled: true,
    
    // Fallback to localStorage if Google Sheets fails
    fallbackEnabled: true,
    
    // Retry configuration
    maxRetries: 3,
    retryDelay: 1000, // milliseconds
    
    // Email notification settings
    emailNotifications: {
        enabled: false,
        adminEmail: 'your-email@gmail.com' // Update this in Apps Script
    }
};

// Google Sheets API functions
class GoogleSheetsAPI {
    constructor() {
        this.config = GOOGLE_SHEETS_CONFIG;
        this.isOnline = navigator.onLine;
    }
    
    // Check if Google Sheets is available
    async checkConnection() {
        if (!this.config.enabled || !this.isOnline) {
            return false;
        }
        
        try {
            const response = await fetch(this.config.webAppUrl);
            return response.ok;
        } catch (error) {
            console.log('Google Sheets connection failed:', error);
            return false;
        }
    }
    
    // Save wish to Google Sheets
    async saveWish(wishData) {
        if (!this.config.enabled) {
            return this.fallbackSave(wishData);
        }
        
        const payload = {
            action: 'append',
            data: {
                ...wishData,
                timestamp: new Date().toISOString()
            }
        };
        
        return this.sendRequest(payload);
    }
    
    // Get all wishes from Google Sheets
    async getAllWishes() {
        if (!this.config.enabled) {
            return this.fallbackGetAll();
        }
        
        const payload = { action: 'get_all' };
        return this.sendRequest(payload);
    }
    
    // Get statistics from Google Sheets
    async getStats() {
        if (!this.config.enabled) {
            return this.fallbackGetStats();
        }
        
        const payload = { action: 'get_stats' };
        return this.sendRequest(payload);
    }
    
    // Send request to Google Sheets with retry logic
    async sendRequest(payload, retryCount = 0) {
        try {
            const response = await fetch(this.config.webAppUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload)
            });
            
            const result = await response.json();
            
            if (result.status === 'success') {
                return result;
            } else {
                throw new Error(result.message || 'Unknown error');
            }
            
        } catch (error) {
            console.log(`Google Sheets request failed (attempt ${retryCount + 1}):`, error);
            
            // Retry logic
            if (retryCount < this.config.maxRetries) {
                await this.delay(this.config.retryDelay);
                return this.sendRequest(payload, retryCount + 1);
            }
            
            // Fallback to localStorage after max retries
            if (this.config.fallbackEnabled) {
                console.log('Falling back to localStorage');
                return this.fallbackHandler(payload);
            }
            
            throw error;
        }
    }
    
    // Fallback to localStorage
    fallbackSave(wishData) {
        const wishes = JSON.parse(localStorage.getItem('weddingWishes') || '[]');
        wishes.push({
            ...wishData,
            timestamp: new Date().toISOString(),
            id: Date.now()
        });
        localStorage.setItem('weddingWishes', JSON.stringify(wishes));
        
        return {
            status: 'success',
            message: 'Saved to localStorage (Google Sheets unavailable)',
            entry: wishes.length
        };
    }
    
    fallbackGetAll() {
        const wishes = JSON.parse(localStorage.getItem('weddingWishes') || '[]');
        return {
            status: 'success',
            wishes: wishes.reverse()
        };
    }
    
    fallbackGetStats() {
        const wishes = JSON.parse(localStorage.getItem('weddingWishes') || '[]');
        const stats = {
            total: wishes.length,
            confirmed: wishes.filter(w => w.attendance === 'Yes').length,
            pending: wishes.filter(w => !w.attendance || w.attendance === 'Maybe').length,
            declined: wishes.filter(w => w.attendance === 'No').length
        };
        
        return {
            status: 'success',
            stats: stats
        };
    }
    
    fallbackHandler(payload) {
        switch (payload.action) {
            case 'append':
                return this.fallbackSave(payload.data);
            case 'get_all':
                return this.fallbackGetAll();
            case 'get_stats':
                return this.fallbackGetStats();
            default:
                throw new Error('Unknown action');
        }
    }
    
    // Utility function for delays
    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
    
    // Sync localStorage data to Google Sheets when back online
    async syncToGoogleSheets() {
        if (!this.isOnline || !this.config.enabled) {
            return false;
        }
        
        const localWishes = JSON.parse(localStorage.getItem('weddingWishes') || '[]');
        const syncedWishes = JSON.parse(localStorage.getItem('syncedWishes') || '[]');
        
        // Find wishes that haven't been synced
        const unsyncedWishes = localWishes.filter(wish => 
            !syncedWishes.includes(wish.id)
        );
        
        if (unsyncedWishes.length === 0) {
            return true; // Everything is already synced
        }
        
        try {
            // Sync each unsynced wish
            for (const wish of unsyncedWishes) {
                await this.saveWish(wish);
                syncedWishes.push(wish.id);
            }
            
            localStorage.setItem('syncedWishes', JSON.stringify(syncedWishes));
            console.log(`Synced ${unsyncedWishes.length} wishes to Google Sheets`);
            return true;
            
        } catch (error) {
            console.log('Sync to Google Sheets failed:', error);
            return false;
        }
    }
}

// Initialize Google Sheets API
window.GoogleSheetsAPI = new GoogleSheetsAPI();

// Auto-sync when coming back online
window.addEventListener('online', () => {
    console.log('Back online - syncing to Google Sheets...');
    window.GoogleSheetsAPI.isOnline = true;
    window.GoogleSheetsAPI.syncToGoogleSheets();
});

window.addEventListener('offline', () => {
    console.log('Gone offline - using localStorage');
    window.GoogleSheetsAPI.isOnline = false;
});

// Usage example:
// To save a wish: await window.GoogleSheetsAPI.saveWish({name: 'John', message: 'Congratulations!'});
// To get all wishes: await window.GoogleSheetsAPI.getAllWishes();
// To get stats: await window.GoogleSheetsAPI.getStats();
