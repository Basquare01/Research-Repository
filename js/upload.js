/**
 * =================================================
 * UPLOAD.JS - PROJECT UPLOAD FUNCTIONALITY
 * File handling, form submission, and progress tracking
 * =================================================
 */

let uploadStep = 1;
const maxFileSize = 10 * 1024 * 1024; // 10MB

// ====================================================
// PAGE INITIALIZATION
// ====================================================

document.addEventListener('DOMContentLoaded', function() {
    if (window.location.pathname.includes('upload.html')) {
        initializeUploadPage();
    }
});

/**
 * Initialize upload page
 */
function initializeUploadPage() {
    // Require login
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }
    
    setupStepNavigation();
    setupFileDropZones();
    setupFormInputs();
    setupFormSubmission();
    populateUserInfo();
}

/**
 * Setup step navigation
 */
function setupStepNavigation() {
    const stepButtons = document.querySelectorAll('.step-button');
    
    stepButtons.forEach(button => {
        button.addEventListener('click', function() {
            const step = parseInt(this.dataset.step);
            goToStep(step);
        });
    });
    
    const nextBtn = document.getElementById('nextStepBtn');
    const prevBtn = document.getElementById('prevStepBtn');
    const submitBtn = document.getElementById('submitProjectBtn');
    
    if (nextBtn) {
        nextBtn.addEventListener('click', goToNextStep);
    }
    
    if (prevBtn) {
        prevBtn.addEventListener('click', goToPreviousStep);
    }
    
    if (submitBtn) {
        submitBtn.addEventListener('click', submitUploadForm);
    }
}

/**
 * Go to specific step
 * @param {Number} step - Step number
 */
function goToStep(step) {
    // Validate current step before moving
    if (step > uploadStep && !validateCurrentStep()) {
        showToast('Please complete all required fields', 'warning');
        return;
    }
    
    // Hide all steps
    document.querySelectorAll('.upload-step').forEach(el => {
        el.classList.add('d-none');
    });
    
    // Show selected step
    document.getElementById(`step${step}`).classList.remove('d-none');
    
    // Update step buttons
    document.querySelectorAll('.step-button').forEach(btn => {
        btn.classList.remove('active');
        if (parseInt(btn.dataset.step) === step) {
            btn.classList.add('active');
        }
    });
    
    // Update progress bar
    updateProgressBar(step);
    
    uploadStep = step;
}

/**
 * Go to next step
 */
function goToNextStep() {
    if (uploadStep < 3) {
        goToStep(uploadStep + 1);
    }
}

/**
 * Go to previous step
 */
function goToPreviousStep() {
    if (uploadStep > 1) {
        goToStep(uploadStep - 1);
    }
}

/**
 * Update progress bar
 * @param {Number} step - Current step
 */
function updateProgressBar(step) {
    const progress = (step / 3) * 100;
    const progressBar = document.getElementById('uploadProgressBar');
    
    if (progressBar) {
        progressBar.style.width = progress + '%';
        progressBar.setAttribute('aria-valuenow', progress);
    }
}

/**
 * Validate current step
 * @returns {Boolean} - True if valid
 */
function validateCurrentStep() {
    if (uploadStep === 1) {
        return validateStep1();
    } else if (uploadStep === 2) {
        return validateStep2();
    }
    return true;
}

/**
 * Validate step 1
 * @returns {Boolean} - True if valid
 */
function validateStep1() {
    const title = document.getElementById('projectTitle').value.trim();
    const abstract = document.getElementById('projectAbstract').value.trim();
    const keywordsInput = document.getElementById('projectKeywords') || document.getElementById('keywords');
    const keywords = keywordsInput ? keywordsInput.value.trim() : '';
    
    return title.length > 0 && abstract.length > 0 && keywords.length > 0;
}

/**
 * Validate step 2
 * @returns {Boolean} - True if valid
 */
function validateStep2() {
    const category = document.getElementById('projectCategory').value;
    const departmentInput = document.getElementById('projectDept') || document.getElementById('uploadDepartment');
    const department = departmentInput ? departmentInput.value : '';
    const supervisorInput = document.getElementById('projectSupervisor') || document.getElementById('supervisor');
    const supervisor = supervisorInput ? supervisorInput.value.trim() : '';
    
    return category && department && supervisor.length > 0;
}

// ====================================================
// FILE DROP ZONES
// ====================================================

/**
 * Setup file drop zones
 */
function setupFileDropZones() {
    const thumbnailArea = document.getElementById('thumbnailArea');
    const thumbnailInput = document.getElementById('thumbnailInput');
    const pdfArea = document.getElementById('pdfArea');
    const pdfInput = document.getElementById('pdfInput');
    
    if (thumbnailArea && thumbnailInput) {
        setupDropZone(thumbnailArea, thumbnailInput, 'thumbnail', ['jpg', 'jpeg', 'png', 'gif']);
    }
    
    if (pdfArea && pdfInput) {
        setupDropZone(pdfArea, pdfInput, 'pdf', ['pdf']);
    }
}

/**
 * Setup individual drop zone
 * @param {HTMLElement} zone - Drop zone element
 * @param {HTMLInputElement} input - Hidden file input
 * @param {String} fileType - Type of file (thumbnail or pdf)
 * @param {Array} allowedTypes - Allowed file extensions
 */
function setupDropZone(zone, input, fileType, allowedTypes) {
    input.accept = allowedTypes.map(t => '.' + t).join(',');

    input.addEventListener('change', function(e) {
        if (e.target.files && e.target.files.length > 0) {
            handleFileSelection(e.target.files[0], fileType, allowedTypes);
        }
    });

    const pickerButton = zone.querySelector('.select-file-btn');
    if (pickerButton) {
        pickerButton.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            input.click();
        });
    }

    // Drag over event
    zone.addEventListener('dragover', function(e) {
        e.preventDefault();
        zone.classList.add('dragover');
    });
    
    // Drag leave event
    zone.addEventListener('dragleave', function() {
        zone.classList.remove('dragover');
    });
    
    // Drop event
    zone.addEventListener('drop', function(e) {
        e.preventDefault();
        zone.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileSelection(files[0], fileType, allowedTypes);
        }
    });
    
    // Click to select
    zone.addEventListener('click', function() {
        input.click();
    });
}

/**
 * Handle file selection
 * @param {File} file - Selected file
 * @param {String} fileType - Type of file
 * @param {Array} allowedTypes - Allowed extensions
 */
function handleFileSelection(file, fileType, allowedTypes) {
    // Validate file type
    if (!isValidFileType(file, allowedTypes)) {
        showToast(`Only ${allowedTypes.join(', ').toUpperCase()} files are allowed`, 'danger');
        return;
    }
    
    // Validate file size
    if (!isValidFileSize(file, 10)) {
        showToast('File size must be less than 10MB', 'danger');
        return;
    }
    
    // Store file
    if (fileType === 'thumbnail') {
        storeThumbnailFile(file);
    } else if (fileType === 'pdf') {
        storePDFFile(file);
    }
}

/**
 * Store thumbnail file
 * @param {File} file - Thumbnail file
 */
function storeThumbnailFile(file) {
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const thumbnailZone = document.getElementById('thumbnailArea');
        const preview = document.createElement('img');
        preview.src = e.target.result;
        preview.style.cssText = 'max-width: 100%; max-height: 200px; border-radius: 8px;';
        
        thumbnailZone.innerHTML = `
            <div class="text-center">
                ${preview.outerHTML}
                <p class="mt-2 mb-0"><strong>${file.name}</strong></p>
                <small class="text-muted">${formatFileSize(file.size)}</small>
            </div>
        `;
        
        // Store in session
        sessionStorage.setItem('thumbnailFile', e.target.result);
        sessionStorage.setItem('thumbnailFileName', file.name);
    };
    
    reader.readAsDataURL(file);
}

/**
 * Store PDF file
 * @param {File} file - PDF file
 */
function storePDFFile(file) {
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const pdfZone = document.getElementById('pdfArea');
        
        pdfZone.innerHTML = `
            <div class="text-center">
                <i class="bi bi-file-earmark-pdf" style="font-size: 2rem; color: #dc3545;"></i>
                <p class="mt-2 mb-0"><strong>${file.name}</strong></p>
                <small class="text-muted">${formatFileSize(file.size)}</small>
            </div>
        `;
        
        // Store in session
        sessionStorage.setItem('pdfFile', e.target.result);
        sessionStorage.setItem('pdfFileName', file.name);
    };
    
    reader.readAsDataURL(file);
}

// ====================================================
// FORM INPUTS
// ====================================================

/**
 * Setup form input listeners
 */
function setupFormInputs() {
    const abstractField = document.getElementById('projectAbstract');
    
    if (abstractField) {
        abstractField.addEventListener('input', function() {
            const charCount = this.value.length;
            const maxChars = 500;
            const counter = document.getElementById('charCount');
            
            if (counter) {
                counter.textContent = `${charCount}/${maxChars} characters`;
            }
            
            if (charCount > maxChars) {
                this.value = this.value.substring(0, maxChars);
            }
        });
    }
}

/**
 * Populate user information
 */
function populateUserInfo() {
    const user = getUserData();
    
    if (!user) return;
    
    const userNameField = document.getElementById('authorName');
    const userDeptField = document.getElementById('authorDept');
    
    if (userNameField) {
        userNameField.textContent = user.name;
    }
    
    if (userDeptField) {
        userDeptField.textContent = user.department;
    }
    
    // Pre-select user's department
    const deptSelect = document.getElementById('projectDept') || document.getElementById('uploadDepartment');
    if (deptSelect) {
        deptSelect.value = user.department;
    }
}

// ====================================================
// FORM SUBMISSION
// ====================================================

/**
 * Setup form submission
 */
function setupFormSubmission() {
    const form = document.getElementById('uploadForm') || document.getElementById('uploadProjectForm');
    if (form) {
        form.addEventListener('submit', submitUploadForm);
    }
}

/**
 * Submit upload form
 */
function submitUploadForm(e) {
    e.preventDefault();
    
    // Validate all steps
    if (!validateStep1() || !validateStep2()) {
        showToast('Please complete all required fields', 'warning');
        return;
    }
    
    // Show loading state
    const submitBtn = document.getElementById('submitProjectBtn');
    const form = document.getElementById('uploadForm') || document.getElementById('uploadProjectForm');
    const originalText = submitBtn ? submitBtn.textContent : 'Upload Project';
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Processing...';
    }
    
    try {
        // Get form data
        const keywordsInput = document.getElementById('projectKeywords') || document.getElementById('keywords');
        const departmentInput = document.getElementById('projectDept') || document.getElementById('uploadDepartment');
        const supervisorInput = document.getElementById('projectSupervisor') || document.getElementById('supervisor');
        
        const projectData = {
            title: document.getElementById('projectTitle').value.trim(),
            abstract: document.getElementById('projectAbstract').value.trim(),
            keywords: keywordsInput ? keywordsInput.value.trim() : '',
            category: document.getElementById('projectCategory').value,
            department: departmentInput ? departmentInput.value : '',
            supervisor: supervisorInput ? supervisorInput.value.trim() : '',
            academicSession: document.getElementById('academicSession').value,
            technologies: document.getElementById('technologies').value.trim(),
            thumbnailFile: sessionStorage.getItem('thumbnailFile') || null,
            pdfFile: sessionStorage.getItem('pdfFile') || null
        };
        
        // Upload project
        const result = uploadProject(projectData);
        
        if (result) {
            // Success
            showToast('Project uploaded successfully! It will be reviewed shortly.', 'success');
            
            // Clear session storage
            sessionStorage.removeItem('thumbnailFile');
            sessionStorage.removeItem('thumbnailFileName');
            sessionStorage.removeItem('pdfFile');
            sessionStorage.removeItem('pdfFileName');
            
            // Reset form
            if (form) form.reset();
            uploadStep = 1;
            goToStep(1);
            
            // Redirect after delay
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 2000);
        }
    } catch (error) {
        showToast('Error uploading project: ' + error.message, 'danger');
    } finally {
        // Reset button
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    }
}

// ====================================================
// TIPS & HELP
// ====================================================

/**
 * Show upload tips
 */
function showUploadTips() {
    const tips = [
        'Use clear, descriptive project titles',
        'Abstract should be between 100-500 characters',
        'Include relevant keywords separated by commas',
        'PDF files should be less than 10MB',
        'Ensure your PDF is properly formatted',
        'Include all group members in the submission',
        'Double-check spelling and grammar',
        'Make sure your project category is accurate'
    ];
    
    const tipsList = document.getElementById('uploadTipsList');
    if (tipsList) {
        tipsList.innerHTML = tips.map(tip => `
            <li class="mb-2">
                <i class="bi bi-check-circle text-success me-2"></i>
                ${tip}
            </li>
        `).join('');
    }
}

// Initialize tips on page load
if (window.location.pathname.includes('upload.html')) {
    document.addEventListener('DOMContentLoaded', showUploadTips);
}

// ====================================================
// FILE REMOVAL
// ====================================================

/**
 * Remove thumbnail
 */
function removeThumbnail() {
    const zone = document.getElementById('thumbnailArea');
    zone.innerHTML = `
        <i class="bi bi-cloud-upload" style="font-size: 2.5rem; color: #0F4C81; opacity: 0.5;"></i>
        <p class="mt-2"><strong>Drag & drop your project thumbnail here</strong></p>
        <small>or click to select (JPG, PNG, GIF - Max 10MB)</small>
    `;
    sessionStorage.removeItem('thumbnailFile');
}

/**
 * Remove PDF
 */
function removePDF() {
    const zone = document.getElementById('pdfArea');
    zone.innerHTML = `
        <i class="bi bi-file-earmark-pdf" style="font-size: 2.5rem; color: #dc3545; opacity: 0.5;"></i>
        <p class="mt-2"><strong>Drag & drop your project PDF here</strong></p>
        <small>or click to select (PDF - Max 10MB)</small>
    `;
    sessionStorage.removeItem('pdfFile');
}

// ====================================================
// DRAFT SAVING
// ====================================================

/**
 * Save form draft locally
 */
function saveDraft() {
    const keywordsInput = document.getElementById('projectKeywords') || document.getElementById('keywords');
    const departmentInput = document.getElementById('projectDept') || document.getElementById('uploadDepartment');
    const supervisorInput = document.getElementById('projectSupervisor') || document.getElementById('supervisor');

    const formData = {
        title: document.getElementById('projectTitle').value,
        abstract: document.getElementById('projectAbstract').value,
        keywords: keywordsInput ? keywordsInput.value : '',
        category: document.getElementById('projectCategory').value,
        department: departmentInput ? departmentInput.value : '',
        supervisor: supervisorInput ? supervisorInput.value : '',
        academicSession: document.getElementById('academicSession').value,
        technologies: document.getElementById('technologies').value
    };
    
    localStorage.setItem('uploadDraft', JSON.stringify(formData));
    showToast('Draft saved successfully', 'success');
}

/**
 * Load draft from local storage
 */
function loadDraft() {
    const draft = localStorage.getItem('uploadDraft');
    
    if (!draft) {
        showToast('No draft found', 'info');
        return;
    }
    
    const formData = JSON.parse(draft);
    const keywordsInput = document.getElementById('projectKeywords') || document.getElementById('keywords');
    const departmentInput = document.getElementById('projectDept') || document.getElementById('uploadDepartment');
    const supervisorInput = document.getElementById('projectSupervisor') || document.getElementById('supervisor');
    
    document.getElementById('projectTitle').value = formData.title || '';
    document.getElementById('projectAbstract').value = formData.abstract || '';
    if (keywordsInput) keywordsInput.value = formData.keywords || '';
    document.getElementById('projectCategory').value = formData.category || '';
    if (departmentInput) departmentInput.value = formData.department || '';
    if (supervisorInput) supervisorInput.value = formData.supervisor || '';
    document.getElementById('academicSession').value = formData.academicSession || '';
    document.getElementById('technologies').value = formData.technologies || '';
    
    showToast('Draft loaded successfully', 'success');
}

/**
 * Clear draft
 */
function clearDraft() {
    if (confirm('Are you sure you want to clear your draft?')) {
        localStorage.removeItem('uploadDraft');
        showToast('Draft cleared', 'info');
    }
}
