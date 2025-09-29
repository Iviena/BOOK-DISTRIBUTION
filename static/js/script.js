
function app() {
    return {
        // Common Properties
        currentView: 'role-selection',
        loading: false,
        showToast: false,
        toastMessage: '',
        
        // Admin Authentication
        adminLogin: {
            username: '',
            password: ''
        },
        
        // Institution Authentication
        institutionAuthMode: 'login',
        institutionLogin: {
            email: '',
            password: ''
        },
        institutionRegister: {
            name: '',
            email: '',
            password: '',
            confirmPassword: ''
        },
        passwordMismatch: false,
        currentInstitution: null,
        
        // Admin Dashboard
        adminActiveTab: 'requests',
        books: [],
        bookRequests: [],
        
        // Book Modal
        showBookModal: false,
        bookModalMode: 'add', // 'add' or 'edit'
        bookForm: {
            id: null,
            title: '',
            author: '',
            category: '',
            coverImage: ''
        },
        showDeleteConfirmation: false,
        bookToDelete: null,
        
        // Request Rejection
        showRejectDialog: false,
        requestToReject: null,
        rejectionNote: '',
        
        // Institution Dashboard
        mobileMenuOpen: false,
        bookSearch: '',
        categoryFilter: '',
        selectedBooks: [],
        showRequestConfirmation: false,
        myRequests: [],
        
        // Initialize the application
        init() {
            this.loadBooksFromStorage();
            this.loadRequestsFromStorage();
            
            // Check if user is logged in
            const loggedInUser = JSON.parse(localStorage.getItem('currentUser'));
            if (loggedInUser) {
                if (loggedInUser.role === 'admin') {
                    this.currentView = 'admin-dashboard';
                } else if (loggedInUser.role === 'institution') {
                    this.currentInstitution = loggedInUser;
                    this.currentView = 'institution-dashboard';
                    this.filterMyRequests();
                }
            }
        },
        
        // Toast Notification
        showNotification(message) {
            this.toastMessage = message;
            this.showToast = true;
            setTimeout(() => {
                this.showToast = false;
            }, 3000);
        },
        
        // Authentication Methods
        loginAdmin() {
            this.loading = true;
            // Simulate API call
            setTimeout(() => {
                if (this.adminLogin.username === 'admin' && this.adminLogin.password === 'password') {
                    localStorage.setItem('currentUser', JSON.stringify({
                        role: 'admin',
                        username: this.adminLogin.username
                    }));
                    this.currentView = 'admin-dashboard';
                    this.showNotification('Welcome, Admin!');
                } else {
                    this.showNotification('Invalid credentials. Please try again.');
                }
                this.loading = false;
            }, 1000);
        },
        
        loginInstitution() {
            this.loading = true;
            // Simulate API call
            setTimeout(() => {
                const institutions = JSON.parse(localStorage.getItem('institutions')) || [];
                const institution = institutions.find(i => 
                    i.email === this.institutionLogin.email && 
                    i.password === this.institutionLogin.password
                );
                
                if (institution) {
                    this.currentInstitution = institution;
                    localStorage.setItem('currentUser', JSON.stringify({
                        ...institution,
                        role: 'institution'
                    }));
                    this.currentView = 'institution-dashboard';
                    this.filterMyRequests();
                    this.showNotification('Welcome back, ' + institution.name + '!');
                } else {
                    this.showNotification('Invalid credentials. Please try again.');
                }
                this.loading = false;
            }, 1000);
        },
        
        registerInstitution() {
            if (this.institutionRegister.password !== this.institutionRegister.confirmPassword) {
                this.passwordMismatch = true;
                return;
            }
            
            this.passwordMismatch = false;
            this.loading = true;
            
            // Simulate API call
            setTimeout(() => {
                const institutions = JSON.parse(localStorage.getItem('institutions')) || [];
                const existingInstitution = institutions.find(i => i.email === this.institutionRegister.email);
                
                if (existingInstitution) {
                    this.showNotification('An institution with this email already exists.');
                } else {
                    const newInstitution = {
                        id: 'inst_' + Date.now(),
                        name: this.institutionRegister.name,
                        email: this.institutionRegister.email,
                        password: this.institutionRegister.password // In a real app, this would be hashed
                    };
                    
                    institutions.push(newInstitution);
                    localStorage.setItem('institutions', JSON.stringify(institutions));
                    
                    this.currentInstitution = newInstitution;
                    localStorage.setItem('currentUser', JSON.stringify({
                        ...newInstitution,
                        role: 'institution'
                    }));
                    
                    this.currentView = 'institution-dashboard';
                    this.showNotification('Registration successful! Welcome, ' + newInstitution.name + '!');
                }
                
                this.loading = false;
            }, 1000);
        },
        
        logout() {
            this.loading = true;
            setTimeout(() => {
                localStorage.removeItem('currentUser');
                this.currentInstitution = null;
                this.currentView = 'role-selection';
                this.adminLogin = { username: '', password: '' };
                this.institutionLogin = { email: '', password: '' };
                this.selectedBooks = [];
                this.loading = false;
            }, 500);
        },
        
        // Book Management
        loadBooksFromStorage() {
            const storedBooks = localStorage.getItem('books');
            if (storedBooks) {
                this.books = JSON.parse(storedBooks);
            } else {
                // Initialize with sample books
                this.books = [
                    {
                        id: 'book_1',
                        title: 'To Kill a Mockingbird',
                        author: 'Harper Lee',
                        category: 'Fiction',
                        coverImage: 'https://cdn.pixabay.com/photo/2015/11/19/21/14/glasses-1052023_960_720.jpg'
                    },
                    {
                        id: 'book_2',
                        title: 'A Brief History of Time',
                        author: 'Stephen Hawking',
                        category: 'Science',
                        coverImage: 'https://cdn.pixabay.com/photo/2018/03/19/18/20/time-3240068_960_720.jpg'
                    },
                    {
                        id: 'book_3',
                        title: 'The Art of War',
                        author: 'Sun Tzu',
                        category: 'History',
                        coverImage: 'https://cdn.pixabay.com/photo/2018/05/08/08/50/artificial-intelligence-3382521_960_720.jpg'
                    },
                    {
                        id: 'book_4',
                        title: 'Clean Code',
                        author: 'Robert C. Martin',
                        category: 'Technology',
                        coverImage: 'https://cdn.pixabay.com/photo/2015/09/05/20/02/coding-924920_960_720.jpg'
                    }
                ];
                localStorage.setItem('books', JSON.stringify(this.books));
            }
        },
        
        openAddBookModal() {
            this.bookModalMode = 'add';
            this.bookForm = {
                id: null,
                title: '',
                author: '',
                category: '',
                coverImage: ''
            };
            this.showBookModal = true;
        },
        
        addBook() {
            this.loading = true;
            // Simulate API call
            setTimeout(() => {
                const newBook = {
                    ...this.bookForm,
                    id: 'book_' + Date.now()
                };
                
                this.books.push(newBook);
                localStorage.setItem('books', JSON.stringify(this.books));
                
                this.showBookModal = false;
                this.showNotification('Book added successfully!');
                this.loading = false;
            }, 1000);
        },
        
        editBook(bookId) {
            const book = this.books.find(b => b.id === bookId);
            if (book) {
                this.bookModalMode = 'edit';
                this.bookForm = { ...book };
                this.showBookModal = true;
            }
        },
        
        updateBook() {
            this.loading = true;
            // Simulate API call
            setTimeout(() => {
                const index = this.books.findIndex(b => b.id === this.bookForm.id);
                if (index !== -1) {
                    this.books[index] = { ...this.bookForm };
                    localStorage.setItem('books', JSON.stringify(this.books));
                    this.showNotification('Book updated successfully!');
                }
                
                this.showBookModal = false;
                this.loading = false;
            }, 1000);
        },
        
        confirmDeleteBook(bookId) {
            this.bookToDelete = bookId;
            this.showDeleteConfirmation = true;
        },
        
        deleteBook() {
            this.loading = true;
            // Simulate API call
            setTimeout(() => {
                this.books = this.books.filter(b => b.id !== this.bookToDelete);
                localStorage.setItem('books', JSON.stringify(this.books));
                
                this.showDeleteConfirmation = false;
                this.bookToDelete = null;
                this.showNotification('Book deleted successfully!');
                this.loading = false;
            }, 1000);
        },
        
        // Request Management
        loadRequestsFromStorage() {
            const storedRequests = localStorage.getItem('bookRequests');
            if (storedRequests) {
                this.bookRequests = JSON.parse(storedRequests);
            } else {
                // Initialize with sample request
                this.bookRequests = [
                    {
                        id: 'req_1',
                        institutionId: 'inst_sample',
                        institutionName: 'Sample University',
                        date: new Date().toISOString(),
                        books: ['book_1', 'book_2'],
                        bookCount: 2,
                        status: 'Pending',
                        notes: ''
                    }
                ];
                localStorage.setItem('bookRequests', JSON.stringify(this.bookRequests));
            }
        },
        
        openRejectDialog(requestId) {
            this.requestToReject = requestId;
            this.rejectionNote = '';
            this.showRejectDialog = true;
        },
        
        approveRequest(requestId) {
            this.loading = true;
            // Simulate API call
            setTimeout(() => {
                const index = this.bookRequests.findIndex(r => r.id === requestId);
                if (index !== -1) {
                    this.bookRequests[index].status = 'Approved';
                    localStorage.setItem('bookRequests', JSON.stringify(this.bookRequests));
                    this.showNotification('Request approved successfully!');
                }
                this.loading = false;
            }, 1000);
        },
        
        rejectRequest() {
            this.loading = true;
            // Simulate API call
            setTimeout(() => {
                const index = this.bookRequests.findIndex(r => r.id === this.requestToReject);
                if (index !== -1) {
                    this.bookRequests[index].status = 'Rejected';
                    this.bookRequests[index].notes = this.rejectionNote;
                    localStorage.setItem('bookRequests', JSON.stringify(this.bookRequests));
                    this.showNotification('Request rejected.');
                }
                
                this.showRejectDialog = false;
                this.requestToReject = null;
                this.loading = false;
            }, 1000);
        },
        
        // Institution Dashboard
        get filteredBooks() {
            return this.books.filter(book => {
                const matchesSearch = this.bookSearch === '' || 
                    book.title.toLowerCase().includes(this.bookSearch.toLowerCase()) || 
                    book.author.toLowerCase().includes(this.bookSearch.toLowerCase());
                    
                const matchesCategory = this.categoryFilter === '' || book.category === this.categoryFilter;
                
                return matchesSearch && matchesCategory;
            });
        },
        
        openRequestConfirmationModal() {
            if (this.selectedBooks.length === 0) {
                this.showNotification('Please select at least one book to request.');
                return;
            }
            this.showRequestConfirmation = true;
        },
        
        getBookById(bookId) {
            return this.books.find(book => book.id === bookId) || { title: 'Unknown Book', author: '', coverImage: '' };
        },
        
        submitBookRequest() {
            this.loading = true;
            // Simulate API call
            setTimeout(() => {
                const newRequest = {
                    id: 'req_' + Date.now(),
                    institutionId: this.currentInstitution.id,
                    institutionName: this.currentInstitution.name,
                    date: new Date().toISOString(),
                    books: [...this.selectedBooks],
                    bookCount: this.selectedBooks.length,
                    status: 'Pending',
                    notes: ''
                };
                
                this.bookRequests.push(newRequest);
                localStorage.setItem('bookRequests', JSON.stringify(this.bookRequests));
                
                this.selectedBooks = [];
                this.showRequestConfirmation = false;
                this.filterMyRequests();
                this.showNotification('Book request submitted successfully!');
                this.loading = false;
            }, 1000);
        },
        
        filterMyRequests() {
            if (this.currentInstitution) {
                this.myRequests = this.bookRequests.filter(request => 
                    request.institutionId === this.currentInstitution.id
                );
            } else {
                this.myRequests = [];
            }
        },
        
        // Utility Methods
        formatDate(dateString) {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric' 
            });
        }
    };
}
