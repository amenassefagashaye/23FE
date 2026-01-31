import { PharmacyApp } from './app.js';

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.pharmacyApp = new PharmacyApp();
    window.pharmacyApp.init();
});