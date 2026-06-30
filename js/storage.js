/**
 * =================================================
 * STORAGE.JS - LOCAL STORAGE MANAGEMENT
 * Handles all data persistence for ResearchHub
 * =================================================
 * 
 * This module manages:
 * - User authentication data
 * - Projects and research submissions
 * - Bookmarks and favorites
 * - Downloads tracking
 * - Views tracking
 * - User settings
 * - Session management
 */

// ====================================================
// USER MANAGEMENT
// ====================================================

/**
 * Register a new user
 * @param {Object} userData - User registration data
 * @returns {Object} - Created user object
 */
function registerUser(userData) {
    const users = getAllUsers();
    
    // Check if email already exists
    if (users.some(u => u.email === userData.email)) {
        throw new Error('Email already registered');
    }
    
    // Check if matric number already exists
    if (users.some(u => u.matricNumber === userData.matricNumber)) {
        throw new Error('Matric number already registered');
    }
    
    const newUser = {
        id: Date.now(),
        ...userData,
        createdAt: new Date().toISOString(),
        avatar: generateAvatar(userData.name),
        role: 'student'
    };
    
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));
    
    return newUser;
}

/**
 * Login user
 * @param {String} email - User email
 * @param {String} password - User password
 * @returns {Object|null} - User object if login successful
 */
function loginUser(email, password) {
    const users = getAllUsers();
    const user = users.find(u => u.email === email && u.password === password);
    
    if (user) {
        // Store current user session
        const session = {
            userId: user.id,
            email: user.email,
            loginTime: new Date().toISOString(),
            lastActivity: new Date().toISOString()
        };
        localStorage.setItem('currentSession', JSON.stringify(session));
        
        return {
            id: user.id,
            name: user.name,
            email: user.email,
            department: user.department,
            programme: user.programme,
            level: user.level,
            avatar: user.avatar,
            role: user.role
        };
    }
    
    return null;
}

/**
 * Get all users
 * @returns {Array} - Array of all users
 */
function getAllUsers() {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : [];
}

/**
 * Get current logged-in user data
 * @returns {Object|null} - Current user object or null
 */
function getUserData() {
    const session = localStorage.getItem('currentSession');
    if (!session) return null;
    
    const { email } = JSON.parse(session);
    const users = getAllUsers();
    const user = users.find(u => u.email === email);
    
    return user ? {
        id: user.id,
        name: user.name,
        email: user.email,
        matricNumber: user.matricNumber,
        department: user.department,
        programme: user.programme,
        level: user.level,
        phone: user.phone,
        bio: user.bio || '',
        avatar: user.avatar,
        role: user.role
    } : null;
}

/**
 * Update user profile
 * @param {Object} updates - User fields to update
 * @returns {Boolean} - Success status
 */
function updateUserProfile(updates) {
    const user = getUserData();
    if (!user) return false;
    
    const users = getAllUsers();
    const index = users.findIndex(u => u.id === user.id);
    
    if (index !== -1) {
        users[index] = { ...users[index], ...updates };
        localStorage.setItem('users', JSON.stringify(users));
        return true;
    }
    
    return false;
}

/**
 * Change user password
 * @param {String} currentPassword - Current password
 * @param {String} newPassword - New password
 * @returns {Boolean} - Success status
 */
function changePassword(currentPassword, newPassword) {
    const user = getUserData();
    if (!user) return false;
    
    const users = getAllUsers();
    const fullUser = users.find(u => u.id === user.id);
    
    if (fullUser && fullUser.password === currentPassword) {
        fullUser.password = newPassword;
        localStorage.setItem('users', JSON.stringify(users));
        return true;
    }
    
    return false;
}

/**
 * Clear user session (on logout or timeout)
 */
function clearUserSession() {
    localStorage.removeItem('currentSession');
}

// ====================================================
// PROJECT MANAGEMENT
// ====================================================

/**
 * Create and store a new project
 * @param {Object} projectData - Project information
 * @returns {Object} - Created project object
 */
function uploadProject(projectData) {
    const user = getUserData();
    if (!user) throw new Error('User not authenticated');
    
    const projects = getAllProjects();
    
    // Check for duplicate title (optional validation)
    if (projects.some(p => p.title === projectData.title && p.authorEmail === user.email)) {
        throw new Error('You already uploaded a project with this title');
    }
    
    const newProject = {
        id: Date.now(),
        ...projectData,
        authorId: user.id,
        authorEmail: user.email,
        author: user.name,
        uploadDate: new Date().toISOString(),
        status: 'approved', // pending, approved, rejected - auto-approved for immediate visibility
        views: 0,
        downloads: 0,
        likes: 0,
        comments: []
    };
    
    projects.push(newProject);
    localStorage.setItem('projects', JSON.stringify(projects));
    
    // Track in user's activity
    addActivity({
        type: 'upload',
        projectId: newProject.id,
        description: `Uploaded project: ${projectData.title}`
    });
    
    return newProject;
}

/**
 * Get all projects
 * @returns {Array} - All projects
 */
function getAllProjects() {
    const projects = localStorage.getItem('projects');
    return projects ? JSON.parse(projects) : [];
}

/**
 * Get approved projects only
 * @returns {Array} - Approved projects
 */
function getApprovedProjects() {
    return getAllProjects().filter(p => p.status === 'approved');
}

/**
 * Get projects by specific user
 * @param {String} email - User email
 * @returns {Array} - User's projects
 */
function getProjectsByUser(email) {
    return getAllProjects().filter(p => p.authorEmail === email);
}

/**
 * Get single project by ID
 * @param {Number} projectId - Project ID
 * @returns {Object|null} - Project object or null
 */
function getProjectById(projectId) {
    return getAllProjects().find(p => p.id === projectId) || null;
}

/**
 * Update project status (for admin)
 * @param {Number} projectId - Project ID
 * @param {String} status - New status (approved/rejected)
 * @returns {Boolean} - Success status
 */
function updateProjectStatus(projectId, status) {
    const projects = getAllProjects();
    const project = projects.find(p => p.id === projectId);
    
    if (project) {
        project.status = status;
        localStorage.setItem('projects', JSON.stringify(projects));
        return true;
    }
    
    return false;
}

/**
 * Delete project (admin or author only)
 * @param {Number} projectId - Project ID
 * @returns {Boolean} - Success status
 */
function deleteProject(projectId) {
    const projects = getAllProjects().filter(p => p.id !== projectId);
    localStorage.setItem('projects', JSON.stringify(projects));
    return true;
}

/**
 * Increment project views
 * @param {Number} projectId - Project ID
 */
function incrementProjectViews(projectId) {
    const projects = getAllProjects();
    const project = projects.find(p => p.id === projectId);
    
    if (project) {
        project.views = (project.views || 0) + 1;
        localStorage.setItem('projects', JSON.stringify(projects));
        addViewRecord(projectId);
    }
}

/**
 * Increment project downloads
 * @param {Number} projectId - Project ID
 */
function incrementProjectDownloads(projectId) {
    const projects = getAllProjects();
    const project = projects.find(p => p.id === projectId);
    
    if (project) {
        project.downloads = (project.downloads || 0) + 1;
        localStorage.setItem('projects', JSON.stringify(projects));
        addDownloadRecord(projectId);
        
        const user = getUserData();
        if (user) {
            addActivity({
                type: 'download',
                projectId: projectId,
                description: `Downloaded: ${project.title}`
            });
        }
    }
}

// ====================================================
// BOOKMARKS & FAVORITES
// ====================================================

/**
 * Bookmark a project
 * @param {Number} projectId - Project ID
 * @returns {Boolean} - Success status
 */
function bookmarkProject(projectId) {
    const user = getUserData();
    if (!user) return false;
    
    const bookmarks = getBookmarkedProjects();
    
    if (!bookmarks.find(p => p.id === projectId)) {
        const project = getProjectById(projectId);
        if (project) {
            bookmarks.push(project);
            localStorage.setItem('bookmarks_' + user.email, JSON.stringify(bookmarks));
            return true;
        }
    }
    
    return false;
}

/**
 * Remove bookmark
 * @param {Number} projectId - Project ID
 * @returns {Boolean} - Success status
 */
function removeBookmark(projectId) {
    const user = getUserData();
    if (!user) return false;
    
    const bookmarks = getBookmarkedProjects().filter(p => p.id !== projectId);
    localStorage.setItem('bookmarks_' + user.email, JSON.stringify(bookmarks));
    
    return true;
}

/**
 * Get all bookmarked projects
 * @returns {Array} - Bookmarked projects
 */
function getBookmarkedProjects() {
    const user = getUserData();
    if (!user) return [];
    
    const bookmarks = localStorage.getItem('bookmarks_' + user.email);
    return bookmarks ? JSON.parse(bookmarks) : [];
}

/**
 * Check if project is bookmarked
 * @param {Number} projectId - Project ID
 * @returns {Boolean} - True if bookmarked
 */
function isProjectBookmarked(projectId) {
    return getBookmarkedProjects().some(p => p.id === projectId);
}

// ====================================================
// LIKES & FAVORITES
// ====================================================

/**
 * Like a project
 * @param {Number} projectId - Project ID
 * @returns {Boolean} - Success status
 */
function likeProject(projectId) {
    const projects = getAllProjects();
    const project = projects.find(p => p.id === projectId);
    
    if (project) {
        project.likes = (project.likes || 0) + 1;
        localStorage.setItem('projects', JSON.stringify(projects));
        
        const user = getUserData();
        if (user) {
            const userLikes = getUserLikes();
            if (!userLikes.includes(projectId)) {
                userLikes.push(projectId);
                localStorage.setItem('likes_' + user.email, JSON.stringify(userLikes));
            }
        }
        
        return true;
    }
    
    return false;
}

/**
 * Get user's liked projects
 * @returns {Array} - Array of liked project IDs
 */
function getUserLikes() {
    const user = getUserData();
    if (!user) return [];
    
    const likes = localStorage.getItem('likes_' + user.email);
    return likes ? JSON.parse(likes) : [];
}

// ====================================================
// SEARCH & FILTERS
// ====================================================

/**
 * Search projects
 * @param {String} query - Search query
 * @returns {Array} - Matching projects
 */
function searchProjects(query) {
    const projects = getApprovedProjects();
    const q = query.toLowerCase();
    
    return projects.filter(p => 
        p.title.toLowerCase().includes(q) ||
        p.author.toLowerCase().includes(q) ||
        (p.keywords && p.keywords.toLowerCase().includes(q)) ||
        (p.abstract && p.abstract.toLowerCase().includes(q)) ||
        (p.department && p.department.toLowerCase().includes(q)) ||
        (p.supervisor && p.supervisor.toLowerCase().includes(q))
    );
}

/**
 * Filter projects by category
 * @param {String} category - Project category
 * @returns {Array} - Projects in category
 */
function filterByCategory(category) {
    return getApprovedProjects().filter(p => p.category === category);
}

/**
 * Filter projects by department
 * @param {String} department - Department name
 * @returns {Array} - Projects from department
 */
function filterByDepartment(department) {
    return getApprovedProjects().filter(p => p.department === department);
}

/**
 * Get recently uploaded projects
 * @param {Number} limit - Number of projects to return
 * @returns {Array} - Recent projects
 */
function getRecentProjects(limit = 10) {
    return getApprovedProjects()
        .sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate))
        .slice(0, limit);
}

/**
 * Get popular projects (by views)
 * @param {Number} limit - Number of projects to return
 * @returns {Array} - Popular projects
 */
function getPopularProjects(limit = 10) {
    return getApprovedProjects()
        .sort((a, b) => (b.views || 0) - (a.views || 0))
        .slice(0, limit);
}

/**
 * Get most downloaded projects
 * @param {Number} limit - Number of projects to return
 * @returns {Array} - Most downloaded projects
 */
function getMostDownloadedProjects(limit = 10) {
    return getApprovedProjects()
        .sort((a, b) => (b.downloads || 0) - (a.downloads || 0))
        .slice(0, limit);
}

// ====================================================
// DOWNLOADS & VIEWS TRACKING
// ====================================================

/**
 * Add download record
 * @param {Number} projectId - Project ID
 */
function addDownloadRecord(projectId) {
    const user = getUserData();
    const downloads = getDownloadedProjects();
    
    downloads.push({
        projectId,
        timestamp: new Date().toISOString(),
        userId: user ? user.id : null
    });
    
    localStorage.setItem('downloads', JSON.stringify(downloads));
}

/**
 * Get all downloaded projects
 * @returns {Array} - Downloaded projects
 */
function getDownloadedProjects() {
    const downloads = localStorage.getItem('downloads');
    return downloads ? JSON.parse(downloads) : [];
}

/**
 * Add view record
 * @param {Number} projectId - Project ID
 */
function addViewRecord(projectId) {
    const user = getUserData();
    const views = getViewRecords();
    
    views.push({
        projectId,
        timestamp: new Date().toISOString(),
        userId: user ? user.id : null
    });
    
    localStorage.setItem('views', JSON.stringify(views));
}

/**
 * Get all view records
 * @returns {Array} - View records
 */
function getViewRecords() {
    const views = localStorage.getItem('views');
    return views ? JSON.parse(views) : [];
}

// ====================================================
// USER ACTIVITY & RECENTLY VIEWED
// ====================================================

/**
 * Add activity record
 * @param {Object} activity - Activity data
 */
function addActivity(activity) {
    const user = getUserData();
    if (!user) return;
    
    const activities = JSON.parse(localStorage.getItem('activities_' + user.email) || '[]');
    activities.push({
        ...activity,
        timestamp: new Date().toISOString()
    });
    
    // Keep only last 100 activities
    if (activities.length > 100) {
        activities.shift();
    }
    
    localStorage.setItem('activities_' + user.email, JSON.stringify(activities));
}

/**
 * Get user activity
 * @returns {Array} - User activities
 */
function getUserActivity() {
    const user = getUserData();
    if (!user) return [];
    
    const activities = localStorage.getItem('activities_' + user.email);
    return activities ? JSON.parse(activities) : [];
}

/**
 * Add recently viewed project
 * @param {Number} projectId - Project ID
 */
function addRecentlyViewed(projectId) {
    const user = getUserData();
    if (!user) return;
    
    const recentlyViewed = JSON.parse(localStorage.getItem('recentlyViewed_' + user.email) || '[]');
    
    // Remove if already exists
    const index = recentlyViewed.findIndex(p => p.id === projectId);
    if (index !== -1) {
        recentlyViewed.splice(index, 1);
    }
    
    // Add to beginning
    const project = getProjectById(projectId);
    if (project) {
        recentlyViewed.unshift({
            ...project,
            viewedAt: new Date().toISOString()
        });
        
        // Keep only last 20
        if (recentlyViewed.length > 20) {
            recentlyViewed.pop();
        }
        
        localStorage.setItem('recentlyViewed_' + user.email, JSON.stringify(recentlyViewed));
    }
}

/**
 * Get recently viewed projects
 * @returns {Array} - Recently viewed projects
 */
function getRecentlyViewed() {
    const user = getUserData();
    if (!user) return [];
    
    const recentlyViewed = localStorage.getItem('recentlyViewed_' + user.email);
    return recentlyViewed ? JSON.parse(recentlyViewed) : [];
}

// ====================================================
// ADMIN FUNCTIONS
// ====================================================

/**
 * Get pending projects (for admin)
 * @returns {Array} - Pending projects
 */
function getPendingProjects() {
    return getAllProjects().filter(p => p.status === 'pending');
}

/**
 * Get all statistics
 * @returns {Object} - System statistics
 */
function getSystemStatistics() {
    const users = getAllUsers();
    const projects = getAllProjects();
    const approved = projects.filter(p => p.status === 'approved');
    const pending = projects.filter(p => p.status === 'pending');
    const downloads = getDownloadedProjects();
    const views = getViewRecords();
    
    return {
        totalUsers: users.length,
        totalProjects: projects.length,
        approvedProjects: approved.length,
        pendingProjects: pending.length,
        totalDownloads: downloads.length,
        totalViews: views.length,
        departments: [...new Set(users.map(u => u.department))],
        categories: [...new Set(projects.map(p => p.category))]
    };
}

// ====================================================
// UTILITY FUNCTIONS
// ====================================================

/**
 * Generate avatar initials from name
 * @param {String} name - User name
 * @returns {String} - Initials
 */
function generateAvatar(name) {
    return name
        .split(' ')
        .map(word => word[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);
}

/**
 * Export repository data
 * @returns {Object} - All data
 */
function exportRepositoryData() {
    return {
        users: getAllUsers(),
        projects: getAllProjects(),
        statistics: getSystemStatistics(),
        exportDate: new Date().toISOString()
    };
}

/**
 * Clear all data (for development/testing)
 */
function clearAllData() {
    if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
        Object.keys(localStorage).forEach(key => {
            if (!key.includes('currentSession')) {
                localStorage.removeItem(key);
            }
        });
    }
}

// Initialize demo data if storage is empty
function initializeDemoData() {
    if (getAllUsers().length === 0) {
        // Create demo user
        const users = [{
            id: 1,
            name: 'Aisha Ibrahim',
            email: 'demo@test.com',
            password: 'demo123',
            matricNumber: 'CSC/2020/001',
            department: 'Computer Science',
            programme: 'B.Sc',
            level: '400',
            phone: '+234 803 000 0001',
            bio: 'Passionate about web development and AI',
            avatar: 'AI',
            role: 'student',
            createdAt: new Date().toISOString()
        }];
        
        localStorage.setItem('users', JSON.stringify(users));
    }
}
