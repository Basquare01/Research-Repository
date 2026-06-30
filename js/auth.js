/**
 * =================================================
 * AUTH.JS - AUTHENTICATION & LOGIN/REGISTER
 * Handles user authentication and form management
 * =================================================
 */

// ====================================================
// LOGIN PAGE INITIALIZATION
// ====================================================

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    
    if (loginForm) {
        initializeLoginPage();
    }
    
    if (registerForm) {
        initializeRegisterPage();
    }
});

/**
 * Initialize login page
 */
function initializeLoginPage() {
    const form = document.getElementById('loginForm');
    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');
    const toggleBtn = document.getElementById('togglePassword');
    const rememberMe = document.getElementById('rememberMe');
    
    // Load saved email if "Remember Me" was checked
    const savedEmail = localStorage.getItem('rememberMeEmail');
    if (savedEmail) {
        emailInput.value = savedEmail;
        rememberMe.checked = true;
    }
    
    // Password visibility toggle
    toggleBtn.addEventListener('click', function() {
        togglePasswordVisibility(passwordInput, toggleBtn);
    });
    
    // Form submission
    form.addEventListener('submit', handleLogin);
}

/**
 * Handle login form submission
 * @param {Event} e - Form submission event
 */
function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    const alert = document.getElementById('loginAlert');
    
    // Clear previous alerts
    hideAlert(alert);
    
    // Validation
    if (!email || !password) {
        showAlert(alert, 'Please fill in all fields', 'warning');
        return;
    }
    
    if (!isValidEmail(email)) {
        showAlert(alert, 'Please enter a valid email address', 'danger');
        return;
    }
    
    // Attempt login
    try {
        const user = loginUser(email, password);
        
        if (user) {
            // Save "Remember Me" preference
            if (rememberMe) {
                localStorage.setItem('rememberMeEmail', email);
            } else {
                localStorage.removeItem('rememberMeEmail');
            }
            
            showAlert(alert, 'Login successful! Redirecting...', 'success');
            
            // Redirect to dashboard
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        } else {
            showAlert(alert, 'Invalid email or password', 'danger');
        }
    } catch (error) {
        showAlert(alert, error.message, 'danger');
    }
}

// ====================================================
// REGISTER PAGE INITIALIZATION
// ====================================================

/**
 * Initialize register page
 */
function initializeRegisterPage() {
    const form = document.getElementById('registerForm');
    const studentName = document.getElementById('studentName');
    const matricNumber = document.getElementById('matricNumber');
    const abstractField = document.getElementById('projectAbstract');
    const registerPassword = document.getElementById('registerPassword');
    const confirmPassword = document.getElementById('confirmPassword');
    const toggleRegPassword = document.getElementById('toggleRegPassword');
    const toggleConfirm = document.getElementById('toggleConfirmPassword');
    
    // Character counter for abstract (if on upload page)
    if (abstractField) {
        abstractField.addEventListener('input', function() {
            const charCount = this.value.length;
            document.getElementById('charCount').textContent = `${charCount}/500 characters`;
        });
    }
    
    // Password visibility toggles
    if (toggleRegPassword) {
        toggleRegPassword.addEventListener('click', function() {
            togglePasswordVisibility(registerPassword, toggleRegPassword);
        });
    }
    
    if (toggleConfirm) {
        toggleConfirm.addEventListener('click', function() {
            togglePasswordVisibility(confirmPassword, toggleConfirm);
        });
    }
    
    // Form submission
    form.addEventListener('submit', handleRegister);
    
    // Real-time validation
    if (matricNumber) {
        matricNumber.addEventListener('blur', validateMatricNumber);
    }
    
    if (studentName) {
        studentName.addEventListener('blur', validateStudentName);
    }
}

/**
 * Handle registration form submission
 * @param {Event} e - Form submission event
 */
function handleRegister(e) {
    e.preventDefault();
    
    const form = document.getElementById('registerForm');
    const alert = document.getElementById('registerAlert');
    
    // Get form data
    const userData = {
        name: document.getElementById('studentName').value.trim(),
        matricNumber: document.getElementById('matricNumber').value.trim().toUpperCase(),
        department: document.getElementById('department').value,
        programme: document.getElementById('programme').value,
        level: document.getElementById('level').value,
        email: document.getElementById('registerEmail').value.trim().toLowerCase(),
        phone: document.getElementById('phoneNumber').value.trim(),
        password: document.getElementById('registerPassword').value,
        confirmPassword: document.getElementById('confirmPassword').value,
        agreeTerms: document.getElementById('agreeTerms').checked
    };
    
    // Clear previous alerts
    hideAlert(alert);
    
    // Validation
    const validation = validateRegistrationForm(userData);
    if (!validation.isValid) {
        showAlert(alert, validation.message, 'danger');
        return;
    }
    
    // Attempt registration
    try {
        const user = registerUser({
            name: userData.name,
            matricNumber: userData.matricNumber,
            department: userData.department,
            programme: userData.programme,
            level: userData.level,
            email: userData.email,
            phone: userData.phone,
            password: userData.password
        });
        
        showAlert(alert, 'Account created successfully! Redirecting to login...', 'success');
        
        // Redirect to login
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 2000);
    } catch (error) {
        showAlert(alert, error.message, 'danger');
    }
}

/**
 * Validate registration form
 * @param {Object} data - Form data
 * @returns {Object} - Validation result
 */
function validateRegistrationForm(data) {
    // Name validation
    if (!data.name || data.name.length < 3) {
        return { isValid: false, message: 'Please enter a valid name (at least 3 characters)' };
    }
    
    // Matric number validation
    if (!data.matricNumber || !isValidMatric(data.matricNumber)) {
        return { isValid: false, message: 'Please enter a valid matric number (e.g., CSC/2020/001)' };
    }
    
    // Department validation
    if (!data.department) {
        return { isValid: false, message: 'Please select a department' };
    }
    
    // Programme validation
    if (!data.programme) {
        return { isValid: false, message: 'Please select a programme' };
    }
    
    // Level validation
    if (!data.level) {
        return { isValid: false, message: 'Please select an academic level' };
    }
    
    // Email validation
    if (!data.email || !isValidEmail(data.email)) {
        return { isValid: false, message: 'Please enter a valid email address' };
    }
    
    // Phone validation
    if (!data.phone || !isValidPhone(data.phone)) {
        return { isValid: false, message: 'Please enter a valid Nigerian phone number' };
    }
    
    // Password validation
    const passwordValidation = validatePassword(data.password);
    if (!passwordValidation.isValid) {
        return { isValid: false, message: 'Password must be at least 6 characters long' };
    }
    
    // Confirm password validation
    if (data.password !== data.confirmPassword) {
        return { isValid: false, message: 'Passwords do not match' };
    }
    
    // Terms acceptance validation
    if (!data.agreeTerms) {
        return { isValid: false, message: 'You must agree to the terms and conditions' };
    }
    
    return { isValid: true, message: 'Form is valid' };
}

/**
 * Validate matric number in real-time
 */
function validateMatricNumber() {
    const input = document.getElementById('matricNumber');
    const error = document.getElementById('matricError');
    const value = input.value.trim().toUpperCase();
    
    if (value && !isValidMatric(value)) {
        showElement(error);
        error.textContent = 'Invalid format (e.g., CSC/2020/001)';
        addClass(input, 'is-invalid');
    } else {
        hideElement(error);
        removeClass(input, 'is-invalid');
    }
}

/**
 * Validate student name in real-time
 */
function validateStudentName() {
    const input = document.getElementById('studentName');
    const error = document.getElementById('nameError');
    const value = input.value.trim();
    
    if (value && value.length < 3) {
        showElement(error);
        error.textContent = 'Name must be at least 3 characters long';
        addClass(input, 'is-invalid');
    } else {
        hideElement(error);
        removeClass(input, 'is-invalid');
    }
}

/**
 * Toggle password visibility
 * @param {HTMLElement} input - Password input field
 * @param {HTMLElement} button - Toggle button
 */
function togglePasswordVisibility(input, button) {
    if (input.type === 'password') {
        input.type = 'text';
        button.innerHTML = '<i class="bi bi-eye-slash"></i>';
    } else {
        input.type = 'password';
        button.innerHTML = '<i class="bi bi-eye"></i>';
    }
}

// ====================================================
// SESSION MANAGEMENT
// ====================================================

/**
 * Check if user is logged in
 * @returns {Boolean} - True if logged in
 */
function isLoggedIn() {
    return !!localStorage.getItem('currentSession');
}

/**
 * Redirect if not logged in
 */
function requireLogin() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
    }
}

/**
 * Setup auto-logout on inactivity
 * @param {Number} timeoutMinutes - Inactivity timeout in minutes
 */
function setupAutoLogout(timeoutMinutes = 30) {
    let timeout;
    
    const resetTimeout = () => {
        clearTimeout(timeout);
        
        timeout = setTimeout(() => {
            showToast('Your session has expired. Please log in again.', 'warning');
            logout();
            window.location.href = 'login.html';
        }, timeoutMinutes * 60 * 1000);
    };
    
    // Reset timeout on user activity
    document.addEventListener('mousedown', resetTimeout);
    document.addEventListener('keydown', resetTimeout);
    document.addEventListener('scroll', resetTimeout);
    
    // Initial setup
    resetTimeout();
}

/**
 * Initialize demo account
 */
function initializeDemoAccount() {
    initializeDemoData();
}
