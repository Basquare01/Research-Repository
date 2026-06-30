/**
 * =================================================
 * UTILS.JS - UTILITY FUNCTIONS
 * Helper functions used across ResearchHub
 * =================================================
 */

// ====================================================
// VALIDATION FUNCTIONS
// ====================================================

/**
 * Validate email format
 * @param {String} email - Email to validate
 * @returns {Boolean} - True if valid
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

/**
 * Validate password strength
 * @param {String} password - Password to validate
 * @returns {Object} - Validation result
 */
function validatePassword(password) {
    return {
        isValid: password.length >= 6,
        hasNumber: /\d/.test(password),
        hasUppercase: /[A-Z]/.test(password),
        hasLowercase: /[a-z]/.test(password),
        length: password.length
    };
}

/**
 * Validate phone number (Nigerian format)
 * @param {String} phone - Phone number to validate
 * @returns {Boolean} - True if valid
 */
function isValidPhone(phone) {
    const phoneRegex = /^(\+234|0)[789]\d{9}$/;
    return phoneRegex.test(phone.replace(/\s/g, ''));
}

/**
 * Validate matric number format
 * @param {String} matricNumber - Matric number to validate
 * @returns {Boolean} - True if valid
 */
function isValidMatric(matricNumber) {
    const matricRegex = /^[A-Z]{2,4}\/\d{4}\/\d{3,4}$/;
    return matricRegex.test(matricNumber);
}

/**
 * Validate file size
 * @param {File} file - File to validate
 * @param {Number} maxSizeMB - Maximum size in MB
 * @returns {Boolean} - True if valid
 */
function isValidFileSize(file, maxSizeMB = 10) {
    return file.size <= (maxSizeMB * 1024 * 1024);
}

/**
 * Validate file type
 * @param {File} file - File to validate
 * @param {Array} allowedTypes - Allowed file extensions
 * @returns {Boolean} - True if valid
 */
function isValidFileType(file, allowedTypes = ['pdf', 'doc', 'docx']) {
    const fileExtension = file.name.split('.').pop().toLowerCase();
    return allowedTypes.includes(fileExtension);
}

// ====================================================
// STRING MANIPULATION
// ====================================================

/**
 * Capitalize first letter
 * @param {String} str - String to capitalize
 * @returns {String} - Capitalized string
 */
function capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

/**
 * Convert string to title case
 * @param {String} str - String to convert
 * @returns {String} - Title case string
 */
function toTitleCase(str) {
    return str.split(/\s+/).map(word => capitalize(word)).join(' ');
}

/**
 * Truncate text to specified length
 * @param {String} text - Text to truncate
 * @param {Number} length - Maximum length
 * @returns {String} - Truncated text
 */
function truncateText(text, length = 100) {
    return text.length > length ? text.substring(0, length) + '...' : text;
}

/**
 * Generate slug from text
 * @param {String} text - Text to slugify
 * @returns {String} - Slug
 */
function slugify(text) {
    return text
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, '')
        .replace(/[\s_-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/**
 * Highlight search query in text
 * @param {String} text - Text to highlight in
 * @param {String} query - Query to highlight
 * @returns {String} - HTML with highlighted text
 */
function highlightText(text, query) {
    const regex = new RegExp(`(${query})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
}

// ====================================================
// DATE & TIME FUNCTIONS
// ====================================================

/**
 * Format date to readable format
 * @param {String|Date} date - Date to format
 * @param {String} format - Format type (long, short, time)
 * @returns {String} - Formatted date
 */
function formatDate(date, format = 'long') {
    const d = new Date(date);
    
    const options = {
        long: { year: 'numeric', month: 'long', day: 'numeric' },
        short: { year: 'numeric', month: 'short', day: 'numeric' },
        time: { hour: '2-digit', minute: '2-digit' }
    };
    
    return d.toLocaleDateString('en-US', options[format]);
}

/**
 * Get relative time (e.g., "2 hours ago")
 * @param {String|Date} date - Date to convert
 * @returns {String} - Relative time string
 */
function getRelativeTime(date) {
    const d = new Date(date);
    const now = new Date();
    const seconds = Math.floor((now - d) / 1000);
    
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + ' years ago';
    
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + ' months ago';
    
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + ' days ago';
    
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + ' hours ago';
    
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + ' minutes ago';
    
    return Math.floor(seconds) + ' seconds ago';
}

/**
 * Get current date in YYYY-MM-DD format
 * @returns {String} - Current date
 */
function getCurrentDate() {
    const today = new Date();
    return today.toISOString().split('T')[0];
}

/**
 * Check if date is today
 * @param {String|Date} date - Date to check
 * @returns {Boolean} - True if date is today
 */
function isToday(date) {
    const d = new Date(date);
    const today = new Date();
    return d.toDateString() === today.toDateString();
}

// ====================================================
// NUMBER FORMATTING
// ====================================================

/**
 * Format number with thousands separator
 * @param {Number} num - Number to format
 * @returns {String} - Formatted number
 */
function formatNumber(num) {
    return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Format file size
 * @param {Number} bytes - File size in bytes
 * @returns {String} - Formatted size
 */
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
}

/**
 * Format percentage
 * @param {Number} value - Value
 * @param {Number} total - Total
 * @returns {String} - Percentage
 */
function formatPercentage(value, total) {
    return Math.round((value / total) * 100) + '%';
}

// ====================================================
// DOM MANIPULATION
// ====================================================

/**
 * Show element
 * @param {HTMLElement} element - Element to show
 */
function showElement(element) {
    if (element) {
        element.classList.remove('d-none');
        element.style.display = '';
    }
}

/**
 * Hide element
 * @param {HTMLElement} element - Element to hide
 */
function hideElement(element) {
    if (element) {
        element.classList.add('d-none');
        element.style.display = 'none';
    }
}

/**
 * Toggle element visibility
 * @param {HTMLElement} element - Element to toggle
 */
function toggleElement(element) {
    if (element) {
        element.classList.toggle('d-none');
    }
}

/**
 * Add class to element
 * @param {HTMLElement} element - Element
 * @param {String} className - Class name
 */
function addClass(element, className) {
    if (element) element.classList.add(className);
}

/**
 * Remove class from element
 * @param {HTMLElement} element - Element
 * @param {String} className - Class name
 */
function removeClass(element, className) {
    if (element) element.classList.remove(className);
}

/**
 * Check if element has class
 * @param {HTMLElement} element - Element
 * @param {String} className - Class name
 * @returns {Boolean} - True if has class
 */
function hasClass(element, className) {
    return element && element.classList.contains(className);
}

// ====================================================
// NOTIFICATION FUNCTIONS
// ====================================================

/**
 * Show toast notification
 * @param {String} message - Notification message
 * @param {String} type - Type (success, danger, warning, info)
 * @param {Number} duration - Duration in milliseconds
 */
function showToast(message, type = 'info', duration = 3000) {
    const container = document.getElementById('toastContainer') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `alert alert-${type} alert-dismissible fade show`;
    toast.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    
    container.appendChild(toast);
    
    // Auto remove after duration
    setTimeout(() => {
        toast.remove();
    }, duration);
}

/**
 * Create toast container if it doesn't exist
 * @returns {HTMLElement} - Container element
 */
function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toastContainer';
    container.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        z-index: 9999;
        width: 300px;
    `;
    document.body.appendChild(container);
    return container;
}

/**
 * Show alert with message
 * @param {HTMLElement} alertElement - Alert element
 * @param {String} message - Message
 * @param {String} type - Type (success, danger, warning, info)
 */
function showAlert(alertElement, message, type = 'info') {
    if (!alertElement) return;
    
    alertElement.className = `alert alert-${type} alert-dismissible fade show`;
    alertElement.innerHTML = `
        ${message}
        <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
    `;
    alertElement.classList.remove('d-none');
}

/**
 * Hide alert
 * @param {HTMLElement} alertElement - Alert element
 */
function hideAlert(alertElement) {
    if (alertElement) {
        alertElement.classList.add('d-none');
    }
}

// ====================================================
// FORM MANIPULATION
// ====================================================

/**
 * Get form data as object
 * @param {HTMLElement} form - Form element
 * @returns {Object} - Form data
 */
function getFormData(form) {
    const data = {};
    const formData = new FormData(form);
    
    for (let [key, value] of formData.entries()) {
        data[key] = value;
    }
    
    return data;
}

/**
 * Populate form with data
 * @param {HTMLElement} form - Form element
 * @param {Object} data - Data to populate
 */
function populateForm(form, data) {
    Object.keys(data).forEach(key => {
        const field = form.elements[key];
        if (field) {
            if (field.type === 'checkbox') {
                field.checked = data[key];
            } else if (field.type === 'radio') {
                const radio = form.querySelector(`[name="${key}"][value="${data[key]}"]`);
                if (radio) radio.checked = true;
            } else {
                field.value = data[key];
            }
        }
    });
}

/**
 * Clear form
 * @param {HTMLElement} form - Form element
 */
function clearForm(form) {
    form.reset();
}

/**
 * Disable form fields
 * @param {HTMLElement} form - Form element
 * @param {Boolean} disabled - Disabled state
 */
function setFormDisabled(form, disabled = true) {
    Array.from(form.elements).forEach(element => {
        element.disabled = disabled;
    });
}

// ====================================================
// ARRAY FUNCTIONS
// ====================================================

/**
 * Remove duplicates from array
 * @param {Array} array - Array to process
 * @returns {Array} - Unique array
 */
function removeDuplicates(array) {
    return [...new Set(array)];
}

/**
 * Group array items by property
 * @param {Array} array - Array to group
 * @param {String} key - Property to group by
 * @returns {Object} - Grouped data
 */
function groupBy(array, key) {
    return array.reduce((groups, item) => {
        const group = item[key];
        groups[group] = groups[group] || [];
        groups[group].push(item);
        return groups;
    }, {});
}

/**
 * Sort array of objects
 * @param {Array} array - Array to sort
 * @param {String} key - Property to sort by
 * @param {String} order - Order (asc, desc)
 * @returns {Array} - Sorted array
 */
function sortBy(array, key, order = 'asc') {
    return [...array].sort((a, b) => {
        if (order === 'asc') {
            return a[key] > b[key] ? 1 : -1;
        } else {
            return a[key] < b[key] ? 1 : -1;
        }
    });
}

/**
 * Filter array of objects
 * @param {Array} array - Array to filter
 * @param {Object} conditions - Filter conditions
 * @returns {Array} - Filtered array
 */
function filterObjects(array, conditions) {
    return array.filter(item => {
        return Object.keys(conditions).every(key => {
            return item[key] === conditions[key];
        });
    });
}

// ====================================================
// BROWSER FUNCTIONS
// ====================================================

/**
 * Get URL parameters
 * @returns {Object} - URL parameters
 */
function getURLParams() {
    const params = new URLSearchParams(window.location.search);
    const obj = {};
    
    for (let [key, value] of params.entries()) {
        obj[key] = value;
    }
    
    return obj;
}

/**
 * Set URL parameter
 * @param {String} key - Parameter key
 * @param {String} value - Parameter value
 */
function setURLParam(key, value) {
    const params = new URLSearchParams(window.location.search);
    params.set(key, value);
    window.history.replaceState({}, '', `${window.location.pathname}?${params}`);
}

/**
 * Copy text to clipboard
 * @param {String} text - Text to copy
 * @returns {Boolean} - Success status
 */
function copyToClipboard(text) {
    try {
        navigator.clipboard.writeText(text);
        return true;
    } catch (err) {
        console.error('Failed to copy:', err);
        return false;
    }
}

/**
 * Download file
 * @param {String} content - File content
 * @param {String} filename - Filename
 * @param {String} type - File type (mime type)
 */
function downloadFile(content, filename, type = 'text/plain') {
    const element = document.createElement('a');
    element.setAttribute('href', `data:${type};charset=utf-8,${encodeURIComponent(content)}`);
    element.setAttribute('download', filename);
    element.style.display = 'none';
    
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
}

/**
 * Print content
 * @param {String} elementId - Element ID to print
 */
function printElement(elementId) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const printWindow = window.open('', '', 'height=600,width=800');
    printWindow.document.write(element.outerHTML);
    printWindow.document.close();
    printWindow.print();
}

// ====================================================
// OBJECT FUNCTIONS
// ====================================================

/**
 * Deep clone object
 * @param {Object} obj - Object to clone
 * @returns {Object} - Cloned object
 */
function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

/**
 * Merge objects
 * @param {...Object} objects - Objects to merge
 * @returns {Object} - Merged object
 */
function mergeObjects(...objects) {
    return objects.reduce((acc, obj) => {
        return { ...acc, ...obj };
    }, {});
}

/**
 * Check if object is empty
 * @param {Object} obj - Object to check
 * @returns {Boolean} - True if empty
 */
function isEmpty(obj) {
    return Object.keys(obj).length === 0;
}

// ====================================================
// RANDOM FUNCTIONS
// ====================================================

/**
 * Generate random ID
 * @returns {String} - Random ID
 */
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Generate random color
 * @returns {String} - Random color hex
 */
function generateRandomColor() {
    return '#' + Math.floor(Math.random() * 16777215).toString(16);
}

// ====================================================
// DARK MODE
// ====================================================

/**
 * Toggle dark mode
 */
function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    
    const isDarkMode = document.body.classList.contains('dark-mode');
    localStorage.setItem('darkMode', isDarkMode);
}

/**
 * Initialize dark mode from storage
 */
function initializeDarkMode() {
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    if (isDarkMode) {
        document.body.classList.add('dark-mode');
    }
}

// Initialize dark mode on page load
document.addEventListener('DOMContentLoaded', initializeDarkMode);
