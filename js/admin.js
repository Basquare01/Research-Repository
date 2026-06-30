/**
 * =================================================
 * ADMIN.JS - ADMIN DASHBOARD FUNCTIONALITY
 * Project approval, user management, and reports
 * =================================================
 */

// ====================================================
// PAGE INITIALIZATION
// ====================================================

document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('admin.html')) {
        initializeAdminPage();
    }
});

/**
 * Initialize admin page
 */
function initializeAdminPage() {
    // Check if user is admin
    const user = getUserData();
    if (!user || user.role !== 'admin') {
        window.location.href = 'index.html';
        return;
    }
    
    // Load dashboard
    loadAdminDashboard();
    
    // Setup tabs
    setupAdminTabs();
}

/**
 * Load admin dashboard
 */
function loadAdminDashboard() {
    const stats = getSystemStatistics();
    
    // Update stat cards
    document.getElementById('totalUsersCard').textContent = stats.totalUsers;
    document.getElementById('totalProjectsCard').textContent = stats.totalProjects;
    document.getElementById('pendingProjectsCard').textContent = stats.pendingProjects;
    document.getElementById('totalDownloadsCard').textContent = stats.totalDownloads;
    
    // Load pending projects
    loadPendingProjectsTable();
    
    // Load users table
    loadUsersTable();
    
    // Load reports
    loadReports();
    
    // Load settings
    loadSystemSettings();
}

/**
 * Setup admin tabs
 */
function setupAdminTabs() {
    const tabs = document.querySelectorAll('[data-bs-toggle="tab"]');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const target = this.getAttribute('data-bs-target');
            
            if (target === '#projectsTab') {
                loadPendingProjectsTable();
            } else if (target === '#usersTab') {
                loadUsersTable();
            } else if (target === '#reportsTab') {
                loadReports();
            }
        });
    });
}

// ====================================================
// PENDING PROJECTS MANAGEMENT
// ====================================================

/**
 * Load pending projects table
 */
function loadPendingProjectsTable() {
    const pendingProjects = getPendingProjects();
    const tableBody = document.getElementById('pendingProjectsTable');
    
    if (!tableBody) return;
    
    if (pendingProjects.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center p-4">
                    <p class="text-muted mb-0">No pending projects</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tableBody.innerHTML = pendingProjects.map(project => `
        <tr>
            <td class="fw-bold">${truncateText(project.title, 40)}</td>
            <td>${project.author}</td>
            <td>
                <span class="badge bg-info">${project.category}</span>
            </td>
            <td>${formatDate(project.uploadDate, 'short')}</td>
            <td>
                <small class="text-muted">${truncateText(project.abstract, 50)}</small>
            </td>
            <td>
                <button class="btn btn-sm btn-success me-2" onclick="approveProject(${project.id})">
                    <i class="bi bi-check-circle"></i> Approve
                </button>
                <button class="btn btn-sm btn-danger" onclick="rejectProject(${project.id})">
                    <i class="bi bi-x-circle"></i> Reject
                </button>
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewProjectDetails(${project.id})">
                    <i class="bi bi-eye"></i> View
                </button>
            </td>
        </tr>
    `).join('');
}

/**
 * Approve project
 * @param {Number} projectId - Project ID
 */
function approveProject(projectId) {
    const project = getProjectById(projectId);
    
    if (confirm(`Approve "${project.title}" by ${project.author}?`)) {
        updateProjectStatus(projectId, 'approved');
        showToast('Project approved!', 'success');
        loadPendingProjectsTable();
        loadAdminDashboard();
    }
}

/**
 * Reject project
 * @param {Number} projectId - Project ID
 */
function rejectProject(projectId) {
    const project = getProjectById(projectId);
    const reason = prompt('Please provide a reason for rejection:');
    
    if (reason !== null) {
        updateProjectStatus(projectId, 'rejected');
        showToast('Project rejected!', 'info');
        loadPendingProjectsTable();
        loadAdminDashboard();
    }
}

/**
 * View project details
 * @param {Number} projectId - Project ID
 */
function viewProjectDetails(projectId) {
    const project = getProjectById(projectId);
    
    if (!project) return;
    
    const modal = new bootstrap.Modal(document.getElementById('projectDetailsModal'));
    
    document.getElementById('projectDetailsContent').innerHTML = `
        <div class="row">
            <div class="col-md-8">
                <h5 class="fw-bold mb-3">${project.title}</h5>
                
                <h6 class="fw-bold mb-2">Abstract</h6>
                <p>${project.abstract}</p>
                
                <h6 class="fw-bold mb-2">Project Information</h6>
                <div class="row g-3 mb-3">
                    <div class="col-md-6">
                        <strong>Author:</strong> ${project.author}
                    </div>
                    <div class="col-md-6">
                        <strong>Email:</strong> ${project.authorEmail}
                    </div>
                    <div class="col-md-6">
                        <strong>Category:</strong> ${project.category}
                    </div>
                    <div class="col-md-6">
                        <strong>Department:</strong> ${project.department}
                    </div>
                    <div class="col-md-6">
                        <strong>Supervisor:</strong> ${project.supervisor}
                    </div>
                    <div class="col-md-6">
                        <strong>Academic Session:</strong> ${project.academicSession}
                    </div>
                </div>
                
                ${project.keywords ? `
                    <h6 class="fw-bold mb-2">Keywords</h6>
                    <p>${project.keywords.split(',').map(k => `<span class="badge bg-info me-2">${k.trim()}</span>`).join('')}</p>
                ` : ''}
                
                ${project.technologies ? `
                    <h6 class="fw-bold mb-2">Technologies</h6>
                    <p>${project.technologies}</p>
                ` : ''}
            </div>
            <div class="col-md-4">
                <div class="card bg-light">
                    <div class="card-body">
                        <h6 class="fw-bold mb-3">Statistics</h6>
                        <div class="mb-3">
                            <small class="text-muted">Upload Date</small>
                            <p class="mb-0">${formatDate(project.uploadDate)}</p>
                        </div>
                        <div class="mb-3">
                            <small class="text-muted">Status</small>
                            <p class="mb-0">
                                <span class="badge bg-warning text-dark">${project.status}</span>
                            </p>
                        </div>
                        <div class="mb-3">
                            <small class="text-muted">Views</small>
                            <p class="mb-0">${project.views || 0}</p>
                        </div>
                        <div>
                            <small class="text-muted">Downloads</small>
                            <p class="mb-0">${project.downloads || 0}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    modal.show();
}

// ====================================================
// USER MANAGEMENT
// ====================================================

/**
 * Load users table
 */
function loadUsersTable() {
    const users = getAllUsers();
    const tableBody = document.getElementById('usersTable');
    
    if (!tableBody) return;
    
    if (users.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center p-4">
                    <p class="text-muted mb-0">No users found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tableBody.innerHTML = users.map(user => `
        <tr>
            <td>
                <div class="d-flex align-items-center">
                    <div class="avatar-sm bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-2">
                        ${generateAvatar(user.name)}
                    </div>
                    <div>
                        <strong>${user.name}</strong>
                        <br>
                        <small class="text-muted">${user.email}</small>
                    </div>
                </div>
            </td>
            <td>${user.department}</td>
            <td>${user.programme}</td>
            <td>${user.level}</td>
            <td>${formatDate(user.createdAt, 'short')}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary" onclick="viewUserDetails('${user.email}')">
                    <i class="bi bi-person"></i> View
                </button>
            </td>
        </tr>
    `).join('');
}

/**
 * View user details
 * @param {String} email - User email
 */
function viewUserDetails(email) {
    const users = getAllUsers();
    const user = users.find(u => u.email === email);
    
    if (!user) return;
    
    const userProjects = getProjectsByUser(email);
    const modal = new bootstrap.Modal(document.getElementById('userDetailsModal'));
    
    document.getElementById('userDetailsContent').innerHTML = `
        <div class="row">
            <div class="col-md-8">
                <h5 class="fw-bold mb-3">${user.name}</h5>
                
                <h6 class="fw-bold mb-3">Personal Information</h6>
                <div class="row g-3 mb-4">
                    <div class="col-md-6">
                        <strong>Email:</strong> ${user.email}
                    </div>
                    <div class="col-md-6">
                        <strong>Phone:</strong> ${user.phone || 'N/A'}
                    </div>
                    <div class="col-md-6">
                        <strong>Matric Number:</strong> ${user.matricNumber}
                    </div>
                    <div class="col-md-6">
                        <strong>Department:</strong> ${user.department}
                    </div>
                    <div class="col-md-6">
                        <strong>Programme:</strong> ${user.programme}
                    </div>
                    <div class="col-md-6">
                        <strong>Level:</strong> ${user.level}
                    </div>
                </div>
                
                ${user.bio ? `
                    <h6 class="fw-bold mb-2">Bio</h6>
                    <p>${user.bio}</p>
                ` : ''}
                
                <h6 class="fw-bold mb-3">Projects (${userProjects.length})</h6>
                ${userProjects.length > 0 ? `
                    <div class="list-group">
                        ${userProjects.map(p => `
                            <a href="#" class="list-group-item list-group-item-action p-3">
                                <div class="d-flex justify-content-between">
                                    <h6 class="fw-bold mb-1">${truncateText(p.title, 50)}</h6>
                                    <span class="badge ${p.status === 'approved' ? 'bg-success' : 'bg-warning'} text-dark">${p.status}</span>
                                </div>
                            </a>
                        `).join('')}
                    </div>
                ` : `
                    <p class="text-muted">No projects uploaded</p>
                `}
            </div>
            <div class="col-md-4">
                <div class="card bg-light">
                    <div class="card-body">
                        <h6 class="fw-bold mb-3">Statistics</h6>
                        <div class="mb-3">
                            <small class="text-muted">Member Since</small>
                            <p class="mb-0">${formatDate(user.createdAt)}</p>
                        </div>
                        <div class="mb-3">
                            <small class="text-muted">Total Projects</small>
                            <p class="mb-0">${userProjects.length}</p>
                        </div>
                        <div class="mb-3">
                            <small class="text-muted">Total Views</small>
                            <p class="mb-0">${userProjects.reduce((sum, p) => sum + (p.views || 0), 0)}</p>
                        </div>
                        <div>
                            <small class="text-muted">Total Downloads</small>
                            <p class="mb-0">${userProjects.reduce((sum, p) => sum + (p.downloads || 0), 0)}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    modal.show();
}

// ====================================================
// REPORTS & ANALYTICS
// ====================================================

/**
 * Load reports and analytics
 */
function loadReports() {
    const stats = getSystemStatistics();
    
    // Update report cards
    document.getElementById('reportTotalUsers').textContent = stats.totalUsers;
    document.getElementById('reportTotalProjects').textContent = stats.totalProjects;
    document.getElementById('reportApprovedProjects').textContent = stats.approvedProjects;
    document.getElementById('reportTotalDownloads').textContent = stats.totalDownloads;
    
    // Load charts
    loadUploadTrendChart();
    loadCategoryChart();
    loadDepartmentChart();
}

/**
 * Load upload trend chart
 */
function loadUploadTrendChart() {
    const projects = getAllProjects();
    const ctx = document.getElementById('uploadTrendChart');
    
    if (!ctx) return;
    
    // Group projects by month
    const monthlyData = {};
    projects.forEach(p => {
        const date = new Date(p.uploadDate);
        const month = date.toLocaleString('default', { month: 'short', year: 'numeric' });
        monthlyData[month] = (monthlyData[month] || 0) + 1;
    });
    
    // Create chart
    if (window.uploadTrendChartInstance) {
        window.uploadTrendChartInstance.destroy();
    }
    
    window.uploadTrendChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: Object.keys(monthlyData),
            datasets: [{
                label: 'Projects Uploaded',
                data: Object.values(monthlyData),
                borderColor: '#0F4C81',
                backgroundColor: 'rgba(15, 76, 129, 0.1)',
                tension: 0.3,
                fill: true
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}

/**
 * Load category distribution chart
 */
function loadCategoryChart() {
    const projects = getApprovedProjects();
    const ctx = document.getElementById('categoryChart');
    
    if (!ctx) return;
    
    // Count by category
    const categories = {};
    projects.forEach(p => {
        categories[p.category] = (categories[p.category] || 0) + 1;
    });
    
    // Create chart
    if (window.categoryChartInstance) {
        window.categoryChartInstance.destroy();
    }
    
    window.categoryChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(categories),
            datasets: [{
                data: Object.values(categories),
                backgroundColor: [
                    '#0F4C81',
                    '#1B9AAA',
                    '#FFC857',
                    '#E15554',
                    '#2E86AB'
                ]
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'bottom'
                }
            }
        }
    });
}

/**
 * Load department distribution chart
 */
function loadDepartmentChart() {
    const users = getAllUsers();
    const ctx = document.getElementById('departmentChart');
    
    if (!ctx) return;
    
    // Count by department
    const departments = {};
    users.forEach(u => {
        departments[u.department] = (departments[u.department] || 0) + 1;
    });
    
    // Create chart
    if (window.departmentChartInstance) {
        window.departmentChartInstance.destroy();
    }
    
    window.departmentChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: Object.keys(departments),
            datasets: [{
                label: 'Number of Students',
                data: Object.values(departments),
                backgroundColor: '#1B9AAA',
                borderColor: '#0F4C81',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            indexAxis: 'y',
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                x: {
                    beginAtZero: true
                }
            }
        }
    });
}

// ====================================================
// SYSTEM SETTINGS
// ====================================================

/**
 * Load system settings
 */
function loadSystemSettings() {
    const settings = JSON.parse(localStorage.getItem('systemSettings') || '{}');
    
    const maintenanceMode = document.getElementById('maintenanceMode');
    const allowUpload = document.getElementById('allowUpload');
    
    if (maintenanceMode) {
        maintenanceMode.checked = settings.maintenanceMode || false;
    }
    
    if (allowUpload) {
        allowUpload.checked = settings.allowUpload !== false;
    }
}

/**
 * Save system settings
 */
function saveSystemSettings() {
    const settings = {
        maintenanceMode: document.getElementById('maintenanceMode').checked,
        allowUpload: document.getElementById('allowUpload').checked
    };
    
    localStorage.setItem('systemSettings', JSON.stringify(settings));
    showToast('Settings saved successfully', 'success');
}

/**
 * Export system data
 */
function exportSystemData() {
    const data = exportRepositoryData();
    const json = JSON.stringify(data, null, 2);
    
    downloadFile(json, `researchhub-export-${getCurrentDate()}.json`, 'application/json');
    showToast('Data exported successfully', 'success');
}

/**
 * Clear system data
 */
function clearSystemData() {
    if (confirm('Are you sure you want to clear ALL system data? This cannot be undone!')) {
        if (confirm('This is your last warning. Really delete everything?')) {
            clearAllData();
            showToast('System data cleared', 'info');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        }
    }
}
