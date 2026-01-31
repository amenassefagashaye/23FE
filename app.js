export class PharmacyApp {
    constructor() {
        this.socket = null;
        this.isConnected = false;
        this.user = null;
        this.stockItems = [];
        this.salesData = [];
        this.settings = {};
    }

    async init() {
        this.setupEventListeners();
        this.createParticles();
        await this.connectWebSocket();
        this.loadSettings();
    }

    async connectWebSocket() {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const wsUrl = `${protocol}//${window.location.host}/ws`;
        
        this.socket = new WebSocket(wsUrl);
        
        this.socket.onopen = () => {
            console.log('WebSocket connected');
            this.isConnected = true;
            this.send({ type: 'auth', token: localStorage.getItem('token') });
        };

        this.socket.onmessage = (event) => {
            const data = JSON.parse(event.data);
            this.handleWebSocketMessage(data);
        };

        this.socket.onclose = () => {
            console.log('WebSocket disconnected');
            this.isConnected = false;
            // Attempt to reconnect after 5 seconds
            setTimeout(() => this.connectWebSocket(), 5000);
        };

        this.socket.onerror = (error) => {
            console.error('WebSocket error:', error);
        };
    }

    send(data) {
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
            this.socket.send(JSON.stringify(data));
        }
    }

    handleWebSocketMessage(data) {
        switch(data.type) {
            case 'auth_response':
                if (data.success) {
                    this.user = data.user;
                    this.showMainApp();
                } else {
                    this.showToast('Authentication failed', 'danger');
                }
                break;
            
            case 'stock_update':
                this.stockItems = data.stock;
                this.renderStockTable();
                break;
            
            case 'sales_update':
                this.salesData = data.sales;
                break;
            
            case 'notification':
                this.showToast(data.message, data.level || 'info');
                break;
            
            case 'settings_update':
                this.settings = data.settings;
                break;
        }
    }

    async handleLogin() {
        const loginType = document.getElementById('loginType').value;
        const password = document.getElementById('password').value;
        
        if (!loginType || !password) {
            this.showToast('Please fill all fields', 'warning');
            return;
        }

        // Send login request via WebSocket
        this.send({
            type: 'login',
            loginType,
            password
        });
    }

    showMainApp() {
        document.getElementById('welcomePage').style.display = 'none';
        // Render main application interface
        this.renderAppInterface();
    }

    renderAppInterface() {
        const appDiv = document.getElementById('app');
        appDiv.innerHTML = `
            <div class="container" id="mainContainer">
                <header>
                    <div class="logo">
                        <div class="logo-icon">
                            <i class="fas fa-pills"></i>
                        </div>
                        <div class="logo-text">
                            <h1>Bete-Saida Pharmacy – Stock Management – ${new Date().getFullYear()}</h1>
                        </div>
                    </div>
                    
                    <button class="guideline-btn" id="guidelineBtn">
                        <i class="fas fa-book"></i>
                    </button>
                </header>
                
                <div class="nav-buttons">
                    <!-- Navigation buttons will be populated based on user role -->
                </div>

                <div class="pharmacy-info-container">
                    <!-- Main content area -->
                </div>
            </div>
        `;
    }

    setupEventListeners() {
        document.getElementById('loginBtn').addEventListener('click', () => {
            this.handleLogin();
        });

        document.getElementById('password').addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.handleLogin();
            }
        });

        document.getElementById('fullscreenToggle').addEventListener('click', () => {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen();
            } else {
                document.exitFullscreen();
            }
        });
    }

    createParticles() {
        const particlesContainer = document.getElementById('particles');
        for (let i = 0; i < 10; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.width = Math.random() * 2 + 1 + 'px';
            particle.style.height = particle.style.width;
            particle.style.left = Math.random() * 100 + '%';
            particle.style.top = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 10 + 's';
            particle.style.animationDuration = Math.random() * 15 + 5 + 's';
            particlesContainer.appendChild(particle);
        }
    }

    showToast(message, type = 'info') {
        // Toast notification implementation
        const toastContainer = document.getElementById('toastContainer') || this.createToastContainer();
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 
                             type === 'warning' ? 'exclamation-triangle' : 
                             type === 'danger' ? 'exclamation-circle' : 
                             'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        toastContainer.appendChild(toast);
        
        setTimeout(() => toast.remove(), 3000);
    }

    createToastContainer() {
        const container = document.createElement('div');
        container.className = 'toast-container';
        container.id = 'toastContainer';
        document.body.appendChild(container);
        return container;
    }

    async loadSettings() {
        // Load settings from localStorage or server
        const savedSettings = localStorage.getItem('pharmacy_settings');
        if (savedSettings) {
            this.settings = JSON.parse(savedSettings);
        }
    }

    async saveSettings() {
        localStorage.setItem('pharmacy_settings', JSON.stringify(this.settings));
        if (this.isConnected) {
            this.send({
                type: 'save_settings',
                settings: this.settings
            });
        }
    }

    // Additional methods for stock management, sales, etc.
    // ... (extracted from original StockSystem class)
}