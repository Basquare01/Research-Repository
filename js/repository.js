/**
 * =================================================
 * REPOSITORY.JS - REPOSITORY PAGE FUNCTIONALITY
 * Search, filter, sorting, and pagination
 * =================================================
 */

// Pagination state
let currentPage = 1;
let itemsPerPage = 12;
let currentFilter = {
    category: '',
    department: '',
    search: ''
};

// ====================================================
// PAGE INITIALIZATION
// ====================================================

document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('repository.html')) {
        initializeRepository();
    }
});

/**
 * Initialize repository page
 */
function initializeRepository() {
    // Load initial projects
    loadRepositoryProjects();
    
    // Setup search
    setupSearch();
    
    // Setup filters
    setupFilters();
    
    // Setup tabs
    setupTabs();
    
    // Populate filter dropdowns
    populateFilterDropdowns();
}

/**
 * Setup search functionality
 */
function setupSearch() {
    const searchInput = document.getElementById('searchInput') || document.getElementById('searchProjects');
    const searchSuggestions = document.getElementById('searchSuggestions');
    
    if (!searchInput) return;
    
    // Real-time search suggestions
    searchInput.addEventListener('input', function(e) {
        const query = e.target.value.trim();
        
        if (query.length > 0) {
            const results = searchProjects(query).slice(0, 5);
            
            if (results.length > 0) {
                searchSuggestions.innerHTML = results.map(project => `
                    <a href="#" class="dropdown-item" onclick="selectSearchSuggestion('${project.title}', ${project.id})">
                        <i class="bi bi-search"></i>
                        ${highlightText(project.title, query)}
                        <small class="text-muted"> - ${project.author}</small>
                    </a>
                `).join('');
                searchSuggestions.classList.add('show');
            } else {
                searchSuggestions.classList.remove('show');
            }
        } else {
            searchSuggestions.classList.remove('show');
        }
    });
    
    // Search form submission
    const searchForm = document.getElementById('repositorySearchForm');
    if (searchForm) {
        searchForm.addEventListener('submit', handleRepositorySearch);
    }
}

/**
 * Handle repository search
 */
function handleRepositorySearch(e) {
    e.preventDefault();
    
    const searchInput = document.getElementById('searchInput') || document.getElementById('searchProjects');
    const query = searchInput.value.trim();
    
    if (query.length < 2) {
        showToast('Please enter at least 2 characters to search', 'warning');
        return;
    }
    
    currentFilter.search = query;
    currentPage = 1;
    loadRepositoryProjects();
    
    document.getElementById('searchSuggestions').classList.remove('show');
}

/**
 * Select search suggestion
 * @param {String} title - Project title
 * @param {Number} projectId - Project ID
 */
function selectSearchSuggestion(title, projectId) {
    document.getElementById('searchProjects').value = title;
    currentFilter.search = title;
    currentPage = 1;
    loadRepositoryProjects();
    
    document.getElementById('searchSuggestions').classList.remove('show');
}

/**
 * Setup filter functionality
 */
function setupFilters() {
    const categoryFilter = document.getElementById('categoryFilter');
    const departmentFilter = document.getElementById('departmentFilter');
    const sortFilter = document.getElementById('sortBy') || document.getElementById('sortFilter');
    
    if (categoryFilter) {
        categoryFilter.addEventListener('change', function() {
            currentFilter.category = this.value;
            currentPage = 1;
            loadRepositoryProjects();
        });
    }
    
    if (departmentFilter) {
        departmentFilter.addEventListener('change', function() {
            currentFilter.department = this.value;
            currentPage = 1;
            loadRepositoryProjects();
        });
    }
    
    if (sortFilter) {
        sortFilter.addEventListener('change', function() {
            loadRepositoryProjects();
        });
    }
}

/**
 * Populate filter dropdowns
 */
function populateFilterDropdowns() {
    const projects = getApprovedProjects();
    
    // Get unique categories
    const categories = [...new Set(projects.map(p => p.category).filter(Boolean))];
    const categoryFilter = document.getElementById('categoryFilter');
    
    if (categoryFilter) {
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category;
            option.textContent = category;
            categoryFilter.appendChild(option);
        });
    }
    
    // Get unique departments
    const departments = [...new Set(projects.map(p => p.department).filter(Boolean))];
    const departmentFilter = document.getElementById('departmentFilter');
    
    if (departmentFilter) {
        departments.forEach(department => {
            const option = document.createElement('option');
            option.value = department;
            option.textContent = department;
            departmentFilter.appendChild(option);
        });
    }
}

/**
 * Setup repository tabs
 */
function setupTabs() {
    const tabs = document.querySelectorAll('[data-bs-toggle="tab"]');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', function() {
            const target = this.getAttribute('data-bs-target');
            
            if (target === '#allProjects') {
                currentFilter = { category: '', department: '', search: '' };
            } else if (target === '#recentProjects') {
                loadRecentProjectsTab();
            } else if (target === '#popularProjects') {
                loadPopularProjectsTab();
            } else if (target === '#bookmarkedProjects') {
                loadBookmarkedProjectsTab();
            }
            
            currentPage = 1;
            loadRepositoryProjects();
        });
    });
}

/**
 * Load recent projects tab
 */
function loadRecentProjectsTab() {
    const projects = getRecentProjects(50);
    displayProjects(projects);
}

/**
 * Load popular projects tab
 */
function loadPopularProjectsTab() {
    const projects = getPopularProjects(50);
    displayProjects(projects);
}

/**
 * Load bookmarked projects tab
 */
function loadBookmarkedProjectsTab() {
    const bookmarks = getBookmarkedProjects();
    const bookmarkedGrid = document.getElementById('bookmarkedProjectsGrid');
    const mainGrid = document.getElementById('projectsGrid');
    
    if (!bookmarkedGrid && !mainGrid) return;
    
    if (bookmarks.length === 0) {
        const grid = bookmarkedGrid || mainGrid;
        grid.innerHTML = `
            <div class="col-12 text-center p-5">
                <i class="bi bi-bookmark" style="font-size: 3rem; color: #ccc;"></i>
                <p class="text-muted mt-3 mb-3">No bookmarked projects yet</p>
                <a href="#allProjects-content" class="btn btn-primary btn-sm" data-bs-toggle="tab">Browse All Projects</a>
            </div>
        `;
        return;
    }
    
    // Display bookmarks in the bookmarked grid if it exists
    const targetGrid = bookmarkedGrid || mainGrid;
    const gridContent = bookmarks.map(project => `
        <div class="col-md-6 col-lg-4">
            <div class="card h-100 project-card">
                ${project.thumbnailFile ? `
                    <div class="project-image">
                        <img src="${project.thumbnailFile}" class="card-img-top" alt="${project.title}">
                    </div>
                ` : `
                    <div class="project-image bg-gradient" style="background: linear-gradient(135deg, #0F4C81, #1B9AAA); height: 200px;">
                        <div class="d-flex align-items-center justify-content-center h-100">
                            <i class="bi bi-file-earmark-pdf" style="font-size: 3rem; color: white;"></i>
                        </div>
                    </div>
                `}
                
                <div class="card-body">
                    <h5 class="card-title fw-bold">${truncateText(project.title, 50)}</h5>
                    <p class="card-text text-muted small mb-2">${truncateText(project.abstract, 80)}</p>
                    <div class="d-flex gap-2 mb-3 flex-wrap">
                        ${(project.keywords || '').split(',').slice(0, 2).map(k => `<span class="badge bg-light text-dark">${k.trim()}</span>`).join('')}
                    </div>
                </div>
                
                <div class="card-footer bg-white border-top-0">
                    <div class="d-flex justify-content-between align-items-center text-muted small mb-3">
                        <span><i class="bi bi-eye"></i> ${project.views || 0}</span>
                        <span><i class="bi bi-download"></i> ${project.downloads || 0}</span>
                        <span><i class="bi bi-heart"></i> ${project.likes || 0}</span>
                    </div>
                    
                    <div class="d-flex gap-2">
                        <button class="btn btn-sm btn-outline-primary flex-grow-1" onclick="viewProject(${project.id})">View</button>
                        <button class="btn btn-sm btn-outline-secondary" onclick="toggleBookmark(${project.id})" title="Remove Bookmark"><i class="bi bi-bookmark-fill"></i></button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
    
    targetGrid.innerHTML = `<div class="row g-4">${gridContent}</div>`;
}

// ====================================================
// LOAD & DISPLAY PROJECTS
// =====================================================

/**
 * Load repository projects with filters
 */
function loadRepositoryProjects() {
    let projects = getApprovedProjects();
    
    // Apply search filter
    if (currentFilter.search) {
        projects = projects.filter(p => 
            p.title.toLowerCase().includes(currentFilter.search.toLowerCase()) ||
            p.author.toLowerCase().includes(currentFilter.search.toLowerCase()) ||
            (p.keywords && p.keywords.toLowerCase().includes(currentFilter.search.toLowerCase()))
        );
    }
    
    // Apply category filter
    if (currentFilter.category) {
        projects = projects.filter(p => p.category === currentFilter.category);
    }
    
    // Apply department filter
    if (currentFilter.department) {
        projects = projects.filter(p => p.department === currentFilter.department);
    }
    
    // Apply sorting
    const sortFilter = document.getElementById('sortBy') || document.getElementById('sortFilter');
    const sortBy = sortFilter?.value || 'recent';
    projects = sortProjects(projects, sortBy);
    
    // Display projects
    displayProjects(projects);
    
    // Setup pagination
    setupPagination(projects.length);
}

/**
 * Sort projects
 * @param {Array} projects - Projects to sort
 * @param {String} sortType - Sort type
 * @returns {Array} - Sorted projects
 */
function sortProjects(projects, sortType) {
    const sorted = [...projects];
    
    switch (sortType) {
        case 'recent':
            return sorted.sort((a, b) => new Date(b.uploadDate) - new Date(a.uploadDate));
        case 'popular':
            return sorted.sort((a, b) => (b.views || 0) - (a.views || 0));
        case 'downloaded':
            return sorted.sort((a, b) => (b.downloads || 0) - (a.downloads || 0));
        case 'title':
            return sorted.sort((a, b) => a.title.localeCompare(b.title));
        case 'author':
            return sorted.sort((a, b) => a.author.localeCompare(b.author));
        default:
            return sorted;
    }
}

/**
 * Display projects in grid
 * @param {Array} projects - Projects to display
 */
function displayProjects(projects) {
    const grid = document.getElementById('projectsGrid');
    
    if (!grid) return;
    
    if (projects.length === 0) {
        grid.innerHTML = `
            <div class="col-12 text-center p-5">
                <i class="bi bi-search" style="font-size: 3rem; color: #ccc;"></i>
                <p class="text-muted mt-3">No projects found matching your criteria</p>
            </div>
        `;
        return;
    }
    
    // Get projects for current page
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    const paginatedProjects = projects.slice(start, end);
    
    grid.innerHTML = paginatedProjects.map(project => `
        <div class="col-md-6 col-lg-4">
            <div class="card h-100 project-card">
                ${project.thumbnailFile ? `
                    <div class="project-image">
                        <img src="${project.thumbnailFile}" class="card-img-top" alt="${project.title}">
                    </div>
                ` : `
                    <div class="project-image bg-gradient" style="background: linear-gradient(135deg, #0F4C81, #1B9AAA); height: 200px;">
                        <div class="d-flex align-items-center justify-content-center h-100">
                            <i class="bi bi-file-earmark-pdf" style="font-size: 3rem; color: white;"></i>
                        </div>
                    </div>
                `}
                
                <div class="card-body">
                    <h5 class="card-title fw-bold">${truncateText(project.title, 50)}</h5>
                    <p class="card-text text-muted small">${truncateText(project.abstract, 100)}</p>
                    
                    <div class="mb-3">
                        <small class="badge bg-info">${project.category}</small>
                        <small class="badge bg-secondary">${project.department}</small>
                    </div>
                    
                    <p class="card-text small mb-0"><strong>${project.author}</strong></p>
                    <p class="card-text small text-muted mb-3">${getRelativeTime(project.uploadDate)}</p>
                    
                    <div class="d-flex gap-2 justify-content-between mb-3 small text-muted">
                        <span><i class="bi bi-eye"></i> ${project.views || 0}</span>
                        <span><i class="bi bi-download"></i> ${project.downloads || 0}</span>
                        <span><i class="bi bi-heart"></i> ${project.likes || 0}</span>
                    </div>
                </div>
                
                <div class="card-footer bg-white border-top">
                    <div class="d-flex gap-2">
                        <button class="btn btn-sm btn-outline-primary flex-grow-1" onclick="viewProject(${project.id})">
                            <i class="bi bi-eye"></i> View
                        </button>
                        <button class="btn btn-sm btn-outline-secondary" onclick="toggleBookmark(${project.id})" title="Bookmark">
                            <i class="bi ${isProjectBookmarked(project.id) ? 'bi-bookmark-fill' : 'bi-bookmark'}"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

/**
 * Toggle bookmark
 * @param {Number} projectId - Project ID
 */
function toggleBookmark(projectId) {
    if (!isLoggedIn()) {
        showToast('Please log in to bookmark projects', 'warning');
        return;
    }
    
    if (isProjectBookmarked(projectId)) {
        removeBookmark(projectId);
        showToast('Bookmark removed', 'info');
    } else {
        bookmarkProject(projectId);
        showToast('Project bookmarked!', 'success');
    }
    
    // Refresh display
    loadRepositoryProjects();
}

// ====================================================
// PAGINATION
// ====================================================

/**
 * Setup pagination controls
 * @param {Number} totalItems - Total number of items
 */
function setupPagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const paginationContainer = document.getElementById('paginationControls');
    
    if (!paginationContainer || totalPages <= 1) {
        if (paginationContainer) {
            paginationContainer.innerHTML = '';
        }
        return;
    }
    
    let html = `
        <nav aria-label="Page navigation">
            <ul class="pagination justify-content-center">
                <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                    <a class="page-link" href="#" onclick="goToPage(1)">First</a>
                </li>
                <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
                    <a class="page-link" href="#" onclick="goToPage(${currentPage - 1})">Previous</a>
                </li>
    `;
    
    // Page numbers
    for (let i = 1; i <= totalPages; i++) {
        if (i === currentPage || (i >= currentPage - 1 && i <= currentPage + 1)) {
            html += `
                <li class="page-item ${i === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" onclick="goToPage(${i})">${i}</a>
                </li>
            `;
        }
    }
    
    html += `
                <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                    <a class="page-link" href="#" onclick="goToPage(${currentPage + 1})">Next</a>
                </li>
                <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
                    <a class="page-link" href="#" onclick="goToPage(${totalPages})">Last</a>
                </li>
            </ul>
        </nav>
    `;
    
    paginationContainer.innerHTML = html;
}

/**
 * Go to specific page
 * @param {Number} page - Page number
 */
function goToPage(page) {
    currentPage = page;
    loadRepositoryProjects();
    
    // Scroll to top
    document.getElementById('projectsGrid').scrollIntoView({ behavior: 'smooth' });
}

/**
 * Change items per page
 * @param {Number} count - Items per page
 */
function changeItemsPerPage(count) {
    itemsPerPage = count;
    currentPage = 1;
    loadRepositoryProjects();
}

// ====================================================
// CLEAR FILTERS
// ====================================================

/**
 * Clear all filters
 */
function clearAllFilters() {
    const searchInput = document.getElementById('searchInput') || document.getElementById('searchProjects');
    const sortFilter = document.getElementById('sortBy') || document.getElementById('sortFilter');
    
    if (searchInput) searchInput.value = '';
    document.getElementById('categoryFilter').value = '';
    document.getElementById('departmentFilter').value = '';
    if (sortFilter) sortFilter.value = 'recent';
    
    currentFilter = { category: '', department: '', search: '' };
    currentPage = 1;
    
    loadRepositoryProjects();
}

/**
 * Download project PDF
 */
function downloadProject(projectId) {
    if (!isLoggedIn()) {
        showToast('Please log in to download projects', 'warning');
        return;
    }
    
    const project = getProjectById(projectId);
    if (!project || !project.pdfFile) {
        showToast('Project PDF not available', 'danger');
        return;
    }
    
    // Track download
    incrementProjectDownloads(projectId);
    
    // Create a temporary link to download
    const link = document.createElement('a');
    link.href = project.pdfFile;
    link.download = (project.title || 'project') + '.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast('Download started!', 'success');
    
    // Refresh the projects to show updated download count
    setTimeout(() => loadRepositoryProjects(), 500);
}
