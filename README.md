# ResearchHub - Research Project Repository Management System

A production-ready, fully responsive web application for managing and sharing research projects by graduating students in a university setting.

## 🎯 Overview

ResearchHub is a comprehensive platform that enables Computer Science students to:
- Upload and showcase their research projects
- Discover and explore projects from other students
- Bookmark favorite projects for later reference
- Track project statistics (views, downloads, likes)
- Manage user profiles and project submissions
- Receive administrative oversight through an admin dashboard

## 💡 Key Features

### For Students
- **User Authentication**: Secure login and registration system
- **Project Upload**: Multi-step upload process with file management
- **Project Discovery**: Advanced search, filtering, and sorting capabilities
- **Bookmarking**: Save favorite projects for quick access
- **Dashboard**: Personal dashboard with statistics and recent activities
- **Profile Management**: Update profile information and change passwords
- **Project Management**: View and manage uploaded projects

### For Administrators
- **Project Approval**: Review and approve pending project submissions
- **User Management**: View user statistics and information
- **Analytics & Reports**: Visual dashboard with charts and statistics
- **System Management**: Configure system settings and export data
- **Content Moderation**: Approve/reject projects with reason tracking

### General Features
- **Fully Responsive Design**: Works seamlessly on desktop, tablet, and mobile
- **Modern UI/UX**: Clean, professional interface with smooth animations
- **Dark Mode Support**: Toggle between light and dark themes
- **Search & Filtering**: Find projects by title, author, keywords, category, or department
- **Pagination**: Efficient browsing with page navigation
- **Local Storage**: All data persisted in browser's local storage
- **No Backend Required**: Complete client-side application, ready to deploy

## 🏗️ Project Structure

```
research-repository/
├── index.html              # Landing page with value proposition
├── login.html              # Student login page
├── register.html           # Student registration page
├── dashboard.html          # Student dashboard with statistics
├── repository.html         # Project repository with search/filter
├── upload.html             # Multi-step project upload page
├── profile.html            # User profile and settings
├── admin.html              # Admin dashboard and management
├── about.html              # About ResearchHub
├── contact.html            # Contact and support
│
├── css/
│   ├── style.css           # Main stylesheet (25 sections)
│   └── responsive.css      # Responsive design and media queries
│
├── js/
│   ├── storage.js          # LocalStorage management (50+ functions)
│   ├── utils.js            # Utility functions (100+ functions)
│   ├── auth.js             # Authentication and login/register logic
│   ├── app.js              # Main app initialization and common functions
│   ├── repository.js       # Repository page search/filter/pagination
│   ├── upload.js           # File upload and form handling
│   └── admin.js            # Admin dashboard functionality
│
└── assets/                 # Images, icons, and other assets
```

## 🛠️ Technology Stack

### Frontend
- **HTML5**: Semantic markup structure
- **CSS3**: Advanced styling with custom properties and animations
- **JavaScript ES6**: Vanilla JS (no frameworks) for full control
- **Bootstrap 5.3.0**: Responsive grid and components
- **Bootstrap Icons**: Comprehensive icon library
- **Chart.js 3.9.1**: Data visualization for analytics
- **Animate.css 4.1.1**: Pre-built animations
- **AOS 2.3.1**: Scroll-triggered animations

### Storage
- **LocalStorage API**: Client-side data persistence
- **No backend required**: Complete SPA functionality

## 📋 System Architecture

### Data Model

#### User Object
```javascript
{
  id: number,
  name: string,
  email: string,
  password: string,
  matricNumber: string,
  department: string,
  programme: string,
  level: string,
  phone: string,
  bio: string,
  avatar: string,
  role: 'student' | 'admin',
  createdAt: ISO8601
}
```

#### Project Object
```javascript
{
  id: number,
  title: string,
  abstract: string,
  keywords: string,
  category: string,
  department: string,
  supervisor: string,
  academicSession: string,
  technologies: string,
  authorId: number,
  authorEmail: string,
  author: string,
  uploadDate: ISO8601,
  status: 'pending' | 'approved' | 'rejected',
  views: number,
  downloads: number,
  likes: number,
  thumbnailFile: base64,
  pdfFile: base64
}
```

### Storage Namespaces
- `users`: All user accounts
- `projects`: All projects
- `currentSession`: Active user session
- `bookmarks_[email]`: User-specific bookmarks
- `likes_[email]`: User-specific likes
- `activities_[email]`: User activity log
- `recentlyViewed_[email]`: Recently viewed projects
- `views`: Global view records
- `downloads`: Global download records
- `systemSettings`: Admin system configuration

## 🎨 Design System

### Color Palette
- **Primary**: #0F4C81 (Deep Blue)
- **Secondary**: #1B9AAA (Teal)
- **Accent**: #FFC857 (Golden)
- **Background**: #F8F9FA (Light Gray)
- **Card Background**: #FFFFFF (White)
- **Text**: #333333 (Dark Gray)

### Typography
- **Font Family**: Poppins (Google Fonts)
- **Weights**: 300 (Light), 400 (Regular), 500 (Medium), 600 (Semi-Bold), 700 (Bold), 800 (Extra Bold)
- **Base Size**: 16px

### Components
- **Buttons**: Rounded (8-12px), gradient backgrounds, hover effects
- **Cards**: Rounded corners, subtle shadows
- **Forms**: Clean input styling, focus indicators
- **Navigation**: Sticky header, responsive mobile menu
- **Modals**: Centered, overlay backdrop

## 🚀 Getting Started

### Prerequisites
- Modern web browser (Chrome, Firefox, Safari, Edge)
- No server or backend required

### Installation

1. **Clone or download the project**
   ```bash
   git clone https://github.com/yourusername/research-repository.git
   cd research-repository
   ```

2. **Open in browser**
   - Simply open `index.html` in your web browser
   - Or use a local server (recommended for better experience)

3. **Using a local server (optional but recommended)**
   ```bash
   # Using Python
   python -m http.server 8000
   
   # Using Node.js (http-server)
   npx http-server
   ```

### Demo Credentials
- **Email**: demo@test.com
- **Password**: demo123

## 📚 Usage Guide

### For Students

#### Registration
1. Navigate to `register.html`
2. Fill in all required information
3. Submit to create your account
4. Login with your credentials

#### Uploading a Project
1. Go to Dashboard → Upload Project
2. **Step 1**: Enter project title, abstract, and keywords
3. **Step 2**: Select category, department, supervisor, and technologies
4. **Step 3**: Upload thumbnail and PDF file
5. Submit for review

#### Exploring Projects
1. Go to Repository
2. Use search bar to find projects by title or author
3. Apply filters by category or department
4. Sort by recent, popular, or downloaded
5. Click on project to view details
6. Bookmark projects for later access

#### Profile Management
1. Go to Profile
2. **Tab 1**: Update personal information
3. **Tab 2**: Change password
4. **Tab 3**: View your statistics

### For Administrators

#### Approving Projects
1. Go to Admin Dashboard
2. Click "Pending Projects" tab
3. Review project details
4. Click Approve or Reject
5. Rejected projects can include a reason

#### Managing Users
1. Go to Admin Dashboard
2. Click "Users" tab
3. View user information and statistics
4. Click "View" to see detailed user profile

#### Viewing Reports
1. Go to Admin Dashboard
2. Click "Reports" tab
3. View system statistics and charts
4. Charts show:
   - Monthly upload trends
   - Category distribution
   - Department distribution

#### System Settings
1. Go to Admin Dashboard
2. Click "Settings" tab
3. Configure maintenance mode
4. Enable/disable uploads
5. Export or clear system data

## 🔐 Security Considerations

### Current Implementation
- Local storage for data persistence
- Session-based authentication
- Auto-logout after 30 minutes of inactivity
- Password stored in local storage (for demo purposes)

### Production Recommendations
1. **Implement Backend Authentication**
   - Use JWT tokens instead of local storage
   - Hash passwords with bcrypt or similar
   - Implement HTTPS/SSL

2. **Add Backend API**
   - Move data to secure database
   - Implement server-side validation
   - Add API authentication and authorization

3. **Security Headers**
   - Add CSP (Content Security Policy)
   - Implement CSRF protection
   - Add security headers

4. **Data Protection**
   - Encrypt sensitive data
   - Implement GDPR compliance
   - Add audit logging

## 📱 Responsive Breakpoints

- **Large Desktop**: 1200px+
- **Medium Screen**: 992px - 1199px
- **Tablet**: 768px - 991px
- **Large Phone**: 576px - 767px
- **Phone**: 480px - 575px
- **Small Phone**: < 480px

## ⚡ JavaScript Functions Reference

### Storage Functions (storage.js)
- User: `registerUser()`, `loginUser()`, `getUserData()`, `updateUserProfile()`, `changePassword()`, `logout()`
- Projects: `uploadProject()`, `getAllProjects()`, `getProjectById()`, `updateProjectStatus()`, `deleteProject()`
- Search: `searchProjects()`, `filterByCategory()`, `filterByDepartment()`, `getRecentProjects()`, `getPopularProjects()`
- Bookmarks: `bookmarkProject()`, `removeBookmark()`, `getBookmarkedProjects()`, `isProjectBookmarked()`
- Analytics: `incrementProjectViews()`, `incrementProjectDownloads()`, `addActivity()`, `getUserActivity()`

### Utility Functions (utils.js)
- Validation: `isValidEmail()`, `validatePassword()`, `isValidPhone()`, `isValidMatric()`, `isValidFileSize()`, `isValidFileType()`
- String: `capitalize()`, `toTitleCase()`, `truncateText()`, `slugify()`, `highlightText()`
- Date: `formatDate()`, `getRelativeTime()`, `getCurrentDate()`, `isToday()`
- Number: `formatNumber()`, `formatFileSize()`, `formatPercentage()`
- DOM: `showElement()`, `hideElement()`, `toggleElement()`, `addClass()`, `removeClass()`
- Notification: `showToast()`, `showAlert()`, `hideAlert()`
- Form: `getFormData()`, `populateForm()`, `clearForm()`, `setFormDisabled()`

### Authentication Functions (auth.js)
- `handleLogin()`: Process login form
- `handleRegister()`: Process registration form
- `validateRegistrationForm()`: Validate all fields
- `togglePasswordVisibility()`: Show/hide password
- `isLoggedIn()`: Check user session
- `requireLogin()`: Enforce login requirement
- `setupAutoLogout()`: Setup session timeout

### App Functions (app.js)
- `loadDashboardStatistics()`: Load dashboard stats
- `loadRecentUploads()`: Display recent projects
- `loadBookmarkedProjects()`: Show bookmarks
- `viewProject()`: Open project modal
- `downloadProject()`: Handle downloads
- `logout()`: Logout user
- `populateProfilePage()`: Load profile data

### Repository Functions (repository.js)
- `loadRepositoryProjects()`: Load all projects
- `displayProjects()`: Render project grid
- `setupSearch()`: Initialize search
- `setupFilters()`: Initialize filters
- `sortProjects()`: Sort by different criteria
- `toggleBookmark()`: Bookmark/unbookmark
- `goToPage()`: Pagination control

### Upload Functions (upload.js)
- `setupFileDropZones()`: Initialize drag-drop
- `handleFileSelection()`: Process selected files
- `submitUploadForm()`: Submit project
- `goToStep()`: Navigate form steps
- `validateCurrentStep()`: Validate step data
- `saveDraft()`: Save form draft
- `loadDraft()`: Load saved draft

### Admin Functions (admin.js)
- `loadPendingProjectsTable()`: Show pending projects
- `approveProject()`: Approve project
- `rejectProject()`: Reject project
- `loadUsersTable()`: Show users
- `loadReports()`: Generate analytics
- `loadUploadTrendChart()`: Show upload trends
- `exportSystemData()`: Export all data

## 🐛 Troubleshooting

### Issue: Data not persisting
- **Solution**: Check if LocalStorage is enabled in browser
- Clear browser cache and try again
- Ensure private/incognito mode is not active

### Issue: Login not working
- **Solution**: Use demo credentials (demo@test.com / demo123)
- Check browser console for errors
- Ensure JavaScript is enabled

### Issue: File upload fails
- **Solution**: Check file size (max 10MB)
- Ensure file format is correct (JPG, PNG for images; PDF for documents)
- Try uploading from different browser

### Issue: Charts not showing
- **Solution**: Wait for Chart.js to load from CDN
- Check browser console for errors
- Clear cache and reload

## 📈 Performance Optimization

### Current Performance
- Lightweight: ~200KB total assets
- Fast load time: <2 seconds on average connection
- No external API calls
- Optimized animations with CSS3

### Future Optimizations
1. Implement code splitting
2. Add service workers for offline support
3. Optimize image compression
4. Implement lazy loading for images
5. Cache static assets

## 🤝 Contributing

To contribute to this project:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is provided as-is for educational purposes. Modify and use as needed for your university or organization.

## 👥 Support & Contact

For questions, suggestions, or bug reports:
- **Email**: support@researchhub.edu
- **Phone**: +234 (0) 800 000 0000
- **Website**: [Coming Soon]

## 🎓 Educational Value

This project demonstrates:
- Responsive web design principles
- Client-side application architecture
- LocalStorage API usage
- Form validation and handling
- Search and filter implementation
- Data visualization with Chart.js
- Modern JavaScript ES6+ features
- Bootstrap framework usage
- Professional code organization

## 📝 Changelog

### Version 1.0 (Initial Release)
- Complete user authentication system
- Project upload and management
- Repository search and filtering
- Admin dashboard with analytics
- Responsive design across all devices
- Dark mode support
- Comprehensive documentation

## 🎯 Future Enhancements

- [ ] Backend API integration
- [ ] Email notifications
- [ ] Advanced search with full-text search
- [ ] Project versioning
- [ ] Collaboration features
- [ ] Comments and reviews
- [ ] Integration with GitHub repositories
- [ ] Export to PDF functionality
- [ ] Mobile app version
- [ ] Multi-language support

---

**ResearchHub v1.0** | Built with ❤️ for students and educators
