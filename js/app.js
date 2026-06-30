/**
 * =================================================
 * APP.JS - MAIN APPLICATION FILE
 * General initialization and utility functions
 * =================================================
 */

// ====================================================
// PAGE INITIALIZATION
// ====================================================

document.addEventListener('DOMContentLoaded', function() {
    // Initialize demo data
    initializeDemoData();
    
    // Setup navigation
    setupNavigation();
    
    // Setup dark mode toggle
    setupDarkMode();
    
    // Check user login status
    checkUserLoginStatus();
    
    // Update user avatar
    updateUserAvatars();
    
    // Initialize tooltips
    initializeTooltips();
    
    // Setup auto-logout (30 minutes)
    if (isLoggedIn()) {
        setupAutoLogout(30);
    }
});

/**
 * Setup navigation functionality
 */
function setupNavigation() {
    const navToggle = document.querySelector('.navbar-toggler');
    
    if (navToggle) {
        navToggle.addEventListener('click', function() {
            const navbar = document.querySelector('.navbar-collapse');
            if (navbar) {
                navbar.classList.toggle('show');
            }
        });
    }
    
    // Close mobile menu when link is clicked
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            const navbar = document.querySelector('.navbar-collapse');
            if (navbar && navbar.classList.contains('show')) {
                navbar.classList.remove('show');
            }
        });
    });
}

/**
 * Setup dark mode toggle
 */
function setupDarkMode() {
    const darkModeToggles = document.querySelectorAll('#darkModeToggle');
    
    darkModeToggles.forEach(toggle => {
        toggle.addEventListener('click', function() {
            toggleDarkMode();
            updateDarkModeIcon();
        });
    });
    
    // Set initial icon
    updateDarkModeIcon();
}

/**
 * Update dark mode icon
 */
function updateDarkModeIcon() {
    const isDarkMode = document.body.classList.contains('dark-mode');
    const icons = document.querySelectorAll('#darkModeToggle i');
    
    icons.forEach(icon => {
        if (isDarkMode) {
            icon.classList.remove('bi-moon-stars');
            icon.classList.add('bi-sun');
        } else {
            icon.classList.remove('bi-sun');
            icon.classList.add('bi-moon-stars');
        }
    });
}

/**
 * Check user login status and update UI
 */
function checkUserLoginStatus() {
    const user = getUserData();
    
    if (user && window.location.pathname.includes('index.html') || window.location.pathname === '/') {
        // Redirect logged-in users away from landing page
        // (optional - you might want users to see it)
    }
    
    if (!user && (window.location.pathname.includes('dashboard.html') || 
                  window.location.pathname.includes('profile.html') ||
                  window.location.pathname.includes('upload.html') ||
                  window.location.pathname.includes('repository.html'))) {
        // Redirect to login if user is not authenticated
        setTimeout(() => {
            window.location.href = 'login.html';
        }, 500);
    }
}

/**
 * Update user avatars throughout the page
 */
function updateUserAvatars() {
    const user = getUserData();
    
    if (!user) return;
    
    const avatars = document.querySelectorAll('[id="userAvatar"]');
    const initials = generateAvatar(user.name);
    
    avatars.forEach(avatar => {
        avatar.textContent = initials;
    });
}

/**
 * Initialize Bootstrap tooltips
 */
function initializeTooltips() {
    const tooltipElements = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    tooltipElements.forEach(el => {
        new bootstrap.Tooltip(el);
    });
}

// ====================================================
// DASHBOARD FUNCTIONS
// ====================================================

/**
 * Load and display dashboard statistics
 */
function loadDashboardStatistics() {
    const user = getUserData();
    if (!user) return;
    
    const userProjects = getProjectsByUser(user.email);
    const bookmarks = getBookmarkedProjects();
    const downloads = getDownloadedProjects();
    
    // Calculate total views
    const totalViews = userProjects.reduce((sum, p) => sum + (p.views || 0), 0);
    
    // Update dashboard cards
    const totalUploadsEl = document.getElementById('totalUploads');
    const totalDownloadsEl = document.getElementById('totalDownloads');
    const totalViewsEl = document.getElementById('totalViews');
    const bookmarkedCountEl = document.getElementById('bookmarkedCount');
    
    if (totalUploadsEl) totalUploadsEl.textContent = userProjects.length;
    if (totalDownloadsEl) totalDownloadsEl.textContent = downloads.length;
    if (totalViewsEl) totalViewsEl.textContent = totalViews;
    if (bookmarkedCountEl) bookmarkedCountEl.textContent = bookmarks.length;
}

/**
 * Load recent uploads to dashboard
 */
function loadRecentUploads() {
    const user = getUserData();
    if (!user) return;
    
    const userProjects = getProjectsByUser(user.email);
    const recentProjects = userProjects
        .sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate))
        .slice(0, 5);
    
    const listContainer = document.getElementById('recentUploadsList');
    if (!listContainer) return;
    
    if (recentProjects.length === 0) {
        listContainer.innerHTML = `
            <div class="list-group-item p-4">
                <p class="text-muted text-center mb-0">
                    No uploads yet. <a href="upload.html">Upload your first project</a>
                </p>
            </div>
        `;
        return;
    }
    
    listContainer.innerHTML = recentProjects.map(project => `
        <div class="list-group-item p-4 border-bottom">
            <div class="d-flex justify-content-between align-items-start mb-2">
                <h6 class="fw-bold mb-0">${truncateText(project.title, 40)}</h6>
                <span class="badge ${project.status === 'approved' ? 'bg-success' : 'bg-warning'} text-dark">
                    ${project.status}
                </span>
            </div>
            <p class="text-muted small mb-2">${truncateText(project.abstract, 100)}</p>
            <div class="d-flex gap-3 small text-muted">
                <span><i class="bi bi-eye"></i> ${project.views || 0}</span>
                <span><i class="bi bi-download"></i> ${project.downloads || 0}</span>
                <span>${getRelativeTime(project.uploadDate)}</span>
            </div>
        </div>
    `).join('');
}

/**
 * Load bookmarked projects to sidebar
 */
function loadBookmarkedProjects() {
    const bookmarks = getBookmarkedProjects();
    const listContainer = document.getElementById('bookmarkedList');
    
    if (!listContainer) return;
    
    if (bookmarks.length === 0) {
        listContainer.innerHTML = `
            <div class="list-group-item p-4">
                <p class="text-muted text-center mb-0">No bookmarked projects yet</p>
            </div>
        `;
        return;
    }
    
    listContainer.innerHTML = bookmarks.slice(0, 3).map(bookmark => `
        <a href="#" class="list-group-item list-group-item-action p-3" onclick="viewProject(${bookmark.id})">
            <div class="d-flex justify-content-between align-items-start">
                <h6 class="fw-bold mb-1">${truncateText(bookmark.title, 30)}</h6>
                <i class="bi bi-bookmark-fill" style="color: #FFC857;"></i>
            </div>
            <p class="text-muted small mb-0">${bookmark.author}</p>
        </a>
    `).join('');
}

/**
 * Load profile statistics
 */
function loadProfileStatistics() {
    const user = getUserData();
    if (!user) return;
    
    const userProjects = getProjectsByUser(user.email);
    const totalViews = userProjects.reduce((sum, p) => sum + (p.views || 0), 0);
    const userDownloads = getDownloadedProjects().filter(d => {
        const project = getProjectById(d.projectId);
        return project && project.authorEmail === user.email;
    });
    
    const statUploads = document.getElementById('statUploads');
    const statViews = document.getElementById('statViews');
    const statDownloads = document.getElementById('statDownloads');
    
    if (statUploads) statUploads.textContent = userProjects.length;
    if (statViews) statViews.textContent = totalViews;
    if (statDownloads) statDownloads.textContent = userDownloads.length;
}

// ====================================================
// PROJECT FUNCTIONS
// ====================================================

/**
 * View project details
 * @param {Number} projectId - Project ID
 */
function viewProject(projectId) {
    const project = getProjectById(projectId);
    if (!project) {
        showToast('Project not found', 'warning');
        return;
    }
    
    // Increment views
    incrementProjectViews(projectId);
    
    // Show project modal
    const modal = new bootstrap.Modal(document.getElementById('projectModal'));
    
    // Populate modal
    document.getElementById('projectModalLabel').textContent = project.title;
    document.getElementById('projectModalContent').innerHTML = `
        <div class="row">
            <div class="col-md-8">
                <h5 class="fw-bold mb-2">Abstract</h5>
                <p>${project.abstract}</p>
                
                <h5 class="fw-bold mb-2 mt-4">Project Details</h5>
                <div class="row g-3">
                    <div class="col-md-6">
                        <strong>Category:</strong> ${project.category || 'N/A'}
                    </div>
                    <div class="col-md-6">
                        <strong>Department:</strong> ${project.department || 'N/A'}
                    </div>
                    <div class="col-md-6">
                        <strong>Supervisor:</strong> ${project.supervisor || 'N/A'}
                    </div>
                    <div class="col-md-6">
                        <strong>Academic Session:</strong> ${project.academicSession || 'N/A'}
                    </div>
                </div>
                
                ${project.keywords ? `
                    <h5 class="fw-bold mb-2 mt-4">Keywords</h5>
                    <p>${project.keywords.split(',').map(k => `<span class="badge bg-info me-2">${k.trim()}</span>`).join('')}</p>
                ` : ''}
                
                ${project.technologies ? `
                    <h5 class="fw-bold mb-2 mt-4">Technologies Used</h5>
                    <p>${project.technologies}</p>
                ` : ''}
            </div>
            <div class="col-md-4">
                <div class="card border-0 bg-light">
                    <div class="card-body">
                        <h6 class="fw-bold mb-3">Project Statistics</h6>
                        <div class="mb-3">
                            <small class="text-muted">Author</small>
                            <p class="mb-0">${project.author}</p>
                        </div>
                        <div class="mb-3">
                            <small class="text-muted">Uploaded</small>
                            <p class="mb-0">${formatDate(project.uploadDate)}</p>
                        </div>
                        <div class="mb-3">
                            <small class="text-muted">Views</small>
                            <p class="mb-0"><i class="bi bi-eye"></i> ${project.views || 0}</p>
                        </div>
                        <div class="mb-3">
                            <small class="text-muted">Downloads</small>
                            <p class="mb-0"><i class="bi bi-download"></i> ${project.downloads || 0}</p>
                        </div>
                        <div class="d-flex gap-2">
                            <button class="btn btn-sm btn-outline-primary flex-grow-1" onclick="handleBookmarkAction(${projectId})">
                                <i class="bi bi-bookmark"></i> Bookmark
                            </button>
                            <button class="btn btn-sm btn-outline-danger flex-grow-1" onclick="handleLikeAction(${projectId})">
                                <i class="bi bi-heart"></i> Like
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    // Setup download button
    document.getElementById('downloadProjectBtn').onclick = function() {
        downloadProject(projectId);
    };
    
    modal.show();
}

/**
 * Download project
 * @param {Number} projectId - Project ID
 */
function downloadProject(projectId) {
    incrementProjectDownloads(projectId);
    showToast('Download started...', 'success');
    // In a real application, this would trigger actual file download
}

/**
 * Handle bookmark action
 * @param {Number} projectId - Project ID
 */
function handleBookmarkAction(projectId) {
    if (!isLoggedIn()) {
        showToast('Please log in to bookmark projects', 'warning');
        return;
    }
    
    if (bookmarkProject(projectId)) {
        showToast('Project bookmarked!', 'success');
    }
}

/**
 * Handle like action
 * @param {Number} projectId - Project ID
 */
function handleLikeAction(projectId) {
    if (!isLoggedIn()) {
        showToast('Please log in to like projects', 'warning');
        return;
    }
    
    if (likeProject(projectId)) {
        showToast('You liked this project!', 'success');
    }
}

/**
 * Delete project (for user's own projects)
 * @param {Number} projectId - Project ID
 */
function deleteUserProject(projectId) {
    if (!confirm('Are you sure you want to delete this project?')) {
        return;
    }
    
    const project = getProjectById(projectId);
    const user = getUserData();
    
    if (!project || project.authorEmail !== user.email) {
        showToast('You can only delete your own projects', 'warning');
        return;
    }
    
    deleteProject(projectId);
    showToast('Project deleted successfully', 'success');
    
    // Refresh page
    setTimeout(() => {
        location.reload();
    }, 1000);
}

// ====================================================
// NAVIGATION & ROUTING
// ====================================================

/**
 * Logout function
 */
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        clearUserSession();
        showToast('Logged out successfully', 'success');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    }
}

/**
 * Admin logout
 */
function adminLogout() {
    if (confirm('Are you sure you want to logout?')) {
        clearUserSession();
        window.location.href = 'index.html';
    }
}

// ====================================================
// UTILITY INITIALIZATION
// ====================================================

/**
 * Update profile page with user data
 */
function populateProfilePage() {
    const user = getUserData();
    if (!user) return;
    
    const elements = {
        'profileName': user.name,
        'profileMatric': `Matric: ${user.matricNumber}`,
        'profileDept': user.department,
        'profileLevel': user.level,
        'profileProgramme': user.programme,
        'editName': user.name,
        'editEmail': user.email,
        'editPhone': user.phone,
        'editDept': user.department,
        'editProgramme': user.programme,
        'userAvatar': generateAvatar(user.name)
    };
    
    Object.keys(elements).forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.textContent = elements[id];
            if (el.tagName === 'SELECT') {
                el.value = elements[id];
            }
        }
    });
}

/**
 * Setup profile form submission
 */
function setupProfileForms() {
    const profileForm = document.getElementById('profileForm');
    const passwordForm = document.getElementById('passwordForm');
    
    if (profileForm) {
        profileForm.addEventListener('submit', handleProfileUpdate);
    }
    
    if (passwordForm) {
        passwordForm.addEventListener('submit', handlePasswordUpdate);
    }
}

/**
 * Handle profile update
 */
function handleProfileUpdate(e) {
    e.preventDefault();
    
    const data = {
        name: document.getElementById('editName').value,
        email: document.getElementById('editEmail').value,
        phone: document.getElementById('phoneNumber').value,
        bio: document.getElementById('editBio').value,
        department: document.getElementById('editDept').value,
        programme: document.getElementById('editProgramme').value
    };
    
    if (updateUserProfile(data)) {
        showToast('Profile updated successfully', 'success');
    } else {
        showToast('Failed to update profile', 'danger');
    }
}

/**
 * Handle password update
 */
function handlePasswordUpdate(e) {
    e.preventDefault();
    
    const currentPassword = document.getElementById('currentPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmPassword = document.getElementById('confirmNewPassword').value;
    
    if (newPassword !== confirmPassword) {
        showToast('New passwords do not match', 'warning');
        return;
    }
    
    if (newPassword.length < 6) {
        showToast('New password must be at least 6 characters long', 'warning');
        return;
    }
    
    if (changePassword(currentPassword, newPassword)) {
        showToast('Password changed successfully', 'success');
        document.getElementById('passwordForm').reset();
    } else {
        showToast('Current password is incorrect', 'danger');
    }
}

// Initialize profile page on load
if (window.location.pathname.includes('profile.html')) {
    document.addEventListener('DOMContentLoaded', function() {
        populateProfilePage();
        setupProfileForms();
        loadProfileStatistics();
    });
}
