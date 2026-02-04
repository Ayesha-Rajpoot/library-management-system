const defaultBooks = [
    {
        id: 1,
        title: "The Alchemist",
        author: "Paulo Coelho",
        isbn: "978-0062315007",
        status: "available",
        addedAt: new Date().toISOString()
    },
    {
        id: 2,
        title: "Atomic Habits",
        author: "James Clear",
        isbn: "978-0735211292",
        status: "available",
        addedAt: new Date().toISOString()
    },
    {
        id: 3,
        title: "Deep Work",
        author: "Cal Newport",
        isbn: "978-1455586691",
        status: "borrowed",
        addedAt: new Date().toISOString()
    }
];

const defaultMembers = [
    {
        id: 101,
        name: "Alice Johnson",
        email: "alice@example.com",
        borrowedCount: 1,
        joinedAt: new Date(Date.now() - 1000000000).toISOString()
    },
    {
        id: 102,
        name: "Bob Smith",
        email: "bob@example.com",
        borrowedCount: 0,
        joinedAt: new Date(Date.now() - 500000000).toISOString()
    }
];

const defaultTransactions = [
    {
        id: 1,
        bookTitle: "Deep Work",
        memberName: "Alice Johnson",
        type: "issue",
        date: new Date(Date.now() - 43200000).toISOString() // 12 hours ago
    },
    {
        id: 2,
        bookTitle: "The Alchemist",
        memberName: "Bob Smith",
        type: "return",
        date: new Date(Date.now() - 86400000).toISOString() // 1 day ago
    },
    {
        id: 3,
        bookTitle: "The Alchemist",
        memberName: "Bob Smith",
        type: "issue",
        date: new Date(Date.now() - 172800000).toISOString() // 2 days ago
    },
    {
        id: 4,
        bookTitle: "Atomic Habits",
        memberName: "Alice Johnson",
        type: "return",
        date: new Date(Date.now() - 259200000).toISOString() // 3 days ago
    }
];

const state = {
    books: JSON.parse(localStorage.getItem('lib_books')) || defaultBooks,
    members: JSON.parse(localStorage.getItem('lib_members')) || defaultMembers,
    transactions: JSON.parse(localStorage.getItem('lib_transactions')) || defaultTransactions,
    notifications: JSON.parse(localStorage.getItem('lib_notifications')) || [],
    currentView: 'dashboard'
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    renderView(state.currentView);
    setupEventListeners();
    updateStats();
    updateNotifications();
}

// --- View Rendering ---
function renderView(view) {
    const container = document.getElementById('view-container');
    state.currentView = view;

    // Update active nav item
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
        if (item.dataset.view === view) item.classList.add('active');
    });

    switch (view) {
        case 'dashboard':
            container.innerHTML = renderDashboard();
            break;
        case 'search':
            container.innerHTML = renderSearch();
            break;
        case 'books':
            container.innerHTML = renderBooks();
            break;
        case 'members':
            container.innerHTML = renderMembers();
            break;
        case 'borrowing':
            container.innerHTML = renderBorrowing();
            break;
        case 'reports':
            container.innerHTML = renderReports();
            break;
    }

    // Re-initialize icons for new content
    if (window.lucide) lucide.createIcons();
}

function renderDashboard() {
    return `
        <div class="dashboard-grid">
            <div class="stats-cards">
                <div class="stat-card glass">
                    <div class="stat-icon" style="background: rgba(99, 102, 241, 0.1); color: #6366f1;">
                        <i data-lucide="book"></i>
                    </div>
                    <div class="stat-details">
                        <h3>Total Books</h3>
                        <p id="stat-total-books">0</p>
                    </div>
                </div>
                <div class="stat-card glass">
                    <div class="stat-icon" style="background: rgba(16, 185, 129, 0.1); color: #10b981;">
                        <i data-lucide="user-check"></i>
                    </div>
                    <div class="stat-details">
                        <h3>Active Members</h3>
                        <p id="stat-active-members">0</p>
                    </div>
                </div>
                <div class="stat-card glass">
                    <div class="stat-icon" style="background: rgba(245, 158, 11, 0.1); color: #f59e0b;">
                        <i data-lucide="clock"></i>
                    </div>
                    <div class="stat-details">
                        <h3>Borrowed</h3>
                        <p id="stat-borrowed">0</p>
                    </div>
                </div>
                <div class="stat-card glass">
                    <div class="stat-icon" style="background: rgba(239, 68, 68, 0.1); color: #ef4444;">
                        <i data-lucide="alert-circle"></i>
                    </div>
                    <div class="stat-details">
                        <h3>Overdue</h3>
                        <p id="stat-overdue">0</p>
                    </div>
                </div>
            </div>
            
            <div class="dashboard-sections">
                <div class="section glass">
                    <div class="section-header">
                        <h2>Recent Activity</h2>
                        <button class="text-btn">View All</button>
                    </div>
                    <div class="activity-list" id="recent-activity">
                        <p class="empty-msg">No recent activity found.</p>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderBooks() {
    const bookList = state.books.map(book => `
        <div class="book-card glass">
            <div class="book-info">
                <h3>${book.title}</h3>
                <p class="author">by ${book.author}</p>
                <p class="isbn">ISBN: ${book.isbn}</p>
            </div>
            <div class="book-footer">
                <span class="status-badge ${book.status}">${book.status}</span>
                <div class="book-actions">
                    ${book.status === 'available' ?
            `<button class="action-icon" onclick="issueBook(${book.id})" title="Issue Book"><i data-lucide="book-up"></i></button>` :
            `<button class="action-icon" onclick="returnBook(${book.id})" title="Return Book"><i data-lucide="corner-up-left"></i></button>`
        }
                    <button class="action-icon danger" onclick="deleteBook(${book.id})" title="Delete"><i data-lucide="trash-2"></i></button>
                </div>
            </div>
        </div>
    `).join('');

    return `
        <div class="section-header">
            <h1>Book Inventory</h1>
            <div class="filters">
                <select class="glass-select" id="book-filter" onchange="filterBooks(this.value)">
                    <option value="all">All Books</option>
                    <option value="available">Available</option>
                    <option value="borrowed">Borrowed</option>
                </select>
            </div>
        </div>
        <div class="books-grid" id="books-list">
            ${bookList || '<div class="empty-state">No books available. Add your first book!</div>'}
        </div>
    `;
}

function renderMembers() {
    const memberList = state.members.map(member => `
        <div class="member-card glass">
            <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=${member.name}" alt="Member">
            <div class="member-info">
                <h3>${member.name}</h3>
                <p>${member.email}</p>
            </div>
            <div class="member-stats">
                <div class="m-stat">
                    <span>Borrowed</span>
                    <p>${member.borrowedCount || 0}</p>
                </div>
            </div>
            <button class="action-icon danger" onclick="deleteMember(${member.id})"><i data-lucide="trash-2"></i></button>
        </div>
    `).join('');

    return `
        <div class="section-header">
            <h1>Member Directory</h1>
            <button class="primary-btn" onclick="showModal('add-member')">
                <i data-lucide="user-plus"></i>
                <span>Add Member</span>
            </button>
        </div>
        <div class="members-grid">
            ${memberList || '<div class="empty-state">No members found. Add your first member!</div>'}
        </div>
    `;
}

// --- Helper Functions ---
function setupEventListeners() {
    document.querySelector('.nav-links').addEventListener('click', (e) => {
        const navItem = e.target.closest('.nav-item');
        if (navItem) {
            e.preventDefault();
            renderView(navItem.dataset.view);
        }
    });

    document.getElementById('add-book-btn').addEventListener('click', () => {
        showModal('add-book');
    });

    // Notification toggling
    const notifBtn = document.getElementById('notif-btn');
    const notifDropdown = document.getElementById('notif-dropdown');

    notifBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        notifDropdown.classList.toggle('hidden');
    });

    document.addEventListener('click', (e) => {
        if (!notifDropdown.contains(e.target) && !notifBtn.contains(e.target)) {
            notifDropdown.classList.add('hidden');
        }
    });

    // Global Search
    const searchInput = document.getElementById('global-search');
    searchInput.addEventListener('input', (e) => {
        const query = e.target.value.trim().toLowerCase();
        if (query.length > 0) {
            state.searchQuery = query;
            renderView('search');
        } else {
            state.searchQuery = '';
            renderView('dashboard');
        }
    });
}

function showModal(type, extraData = null) {
    const modal = document.getElementById('modal-container');
    const content = modal.querySelector('.modal-content');

    modal.classList.remove('hidden');

    if (type === 'add-book') {
        content.innerHTML = `
            <h2>Add New Book</h2>
            <form id="add-book-form">
                <div class="input-group">
                    <label>Book Title</label>
                    <input type="text" id="book-title" required placeholder="e.g. The Great Gatsby">
                </div>
                <div class="input-group">
                    <label>Author</label>
                    <input type="text" id="book-author" required placeholder="e.g. F. Scott Fitzgerald">
                </div>
                <div class="input-group">
                    <label>ISBN</label>
                    <input type="text" id="book-isbn" required placeholder="13-digit ISBN">
                </div>
                <div class="modal-actions">
                    <button type="button" class="text-btn" onclick="hideModal()">Cancel</button>
                    <button type="submit" class="primary-btn">Save Book</button>
                </div>
            </form>
        `;
        document.getElementById('add-book-form').onsubmit = handleAddBook;
    } else if (type === 'add-member') {
        content.innerHTML = `
            <h2>Add New Member</h2>
            <form id="add-member-form">
                <div class="input-group">
                    <label>Full Name</label>
                    <input type="text" id="member-name" required>
                </div>
                <div class="input-group">
                    <label>Email Address</label>
                    <input type="email" id="member-email" required>
                </div>
                <div class="modal-actions">
                    <button type="button" class="text-btn" onclick="hideModal()">Cancel</button>
                    <button type="submit" class="primary-btn">Register Member</button>
                </div>
            </form>
        `;
        document.getElementById('add-member-form').onsubmit = handleAddMember;
    } else if (type === 'issue-book') {
        const book = state.books.find(b => b.id === extraData);
        content.innerHTML = `
            <h2>Issue Book</h2>
            <p style="margin-bottom: 1rem; color: var(--text-muted)">Issuing: <strong>${book.title}</strong></p>
            <form id="issue-book-form">
                <div class="input-group">
                    <label>Select Member</label>
                    <select id="issue-member-id" required class="glass-select" style="width: 100%; height: 45px; background: rgba(15, 23, 42, 0.8); color: white; border: 1px solid var(--glass-border); border-radius: 10px; padding: 0 10px;">
                        ${state.members.map(m => `<option value="${m.id}">${m.name}</option>`).join('')}
                    </select>
                </div>
                <div class="modal-actions">
                    <button type="button" class="text-btn" onclick="hideModal()">Cancel</button>
                    <button type="submit" class="primary-btn">Confirm Issue</button>
                </div>
            </form>
        `;
        document.getElementById('issue-book-form').onsubmit = (e) => handleIssueSubmit(e, extraData);
    }
}

function hideModal() {
    document.getElementById('modal-container').classList.add('hidden');
}

function handleAddBook(e) {
    e.preventDefault();
    const newBook = {
        id: Date.now(),
        title: document.getElementById('book-title').value,
        author: document.getElementById('book-author').value,
        isbn: document.getElementById('book-isbn').value,
        status: 'available',
        addedAt: new Date().toISOString()
    };

    state.books.push(newBook);
    addNotification(`New book added: ${newBook.title}`);
    saveState();
    hideModal();
    renderView('books');
    updateStats();
}

function handleAddMember(e) {
    e.preventDefault();
    const newMember = {
        id: Date.now(),
        name: document.getElementById('member-name').value,
        email: document.getElementById('member-email').value,
        borrowedCount: 0,
        joinedAt: new Date().toISOString()
    };
    state.members.push(newMember);
    addNotification(`New member registered: ${newMember.name}`);
    saveState();
    hideModal();
    renderView('members');
}

window.issueBook = (bookId) => {
    if (state.members.length === 0) {
        alert("Please add a member first!");
        renderView('members');
        return;
    }
    showModal('issue-book', bookId);
};

function handleIssueSubmit(e, bookId) {
    e.preventDefault();
    const memberId = parseInt(document.getElementById('issue-member-id').value);
    const book = state.books.find(b => b.id === bookId);
    const member = state.members.find(m => m.id === memberId);

    book.status = 'borrowed';
    book.borrowedBy = memberId;
    book.borrowedCount = (book.borrowedCount || 0) + 1;
    member.borrowedCount = (member.borrowedCount || 0) + 1;

    state.transactions.unshift({
        id: Date.now(),
        bookTitle: book.title,
        memberName: member.name,
        type: 'issue',
        date: new Date().toISOString()
    });

    addNotification(`${member.name} borrowed ${book.title}`);

    saveState();
    hideModal();
    renderView('books');
    updateStats();
}

window.returnBook = (bookId) => {
    const book = state.books.find(b => b.id === bookId);
    const member = state.members.find(m => m.id === book.borrowedBy);

    book.status = 'available';
    if (member) member.borrowedCount = Math.max(0, member.borrowedCount - 1);

    state.transactions.unshift({
        id: Date.now(),
        bookTitle: book.title,
        memberName: member ? member.name : 'Unknown',
        type: 'return',
        date: new Date().toISOString()
    });

    addNotification(`${member ? member.name : 'Someone'} returned ${book.title}`);

    saveState();
    renderView('books');
    updateStats();
};

window.deleteBook = (id) => {
    if (confirm('Are you sure you want to delete this book?')) {
        state.books = state.books.filter(b => b.id !== id);
        saveState();
        renderView('books');
        updateStats();
    }
};

window.deleteMember = (id) => {
    if (confirm('Delete member? This will not return their borrowed books.')) {
        state.members = state.members.filter(m => m.id !== id);
        saveState();
        renderView('members');
        updateStats();
    }
};

function renderBorrowing() {
    const transactionList = state.transactions.map(t => `
        <div class="transaction-item glass">
            <div class="t-info">
                <span class="t-badge ${t.type}">${t.type}</span>
                <p><strong>${t.memberName}</strong> ${t.type === 'issue' ? 'borrowed' : 'returned'} <strong>${t.bookTitle}</strong></p>
            </div>
            <span class="t-date">${new Date(t.date).toLocaleDateString()}</span>
        </div>
    `).join('');

    return `
        <div class="section-header">
            <h1>Borrowing History</h1>
        </div>
        <div class="transactions-list">
            ${transactionList || '<div class="empty-state">No transactions recorded yet.</div>'}
        </div>
    `;
}

function renderReports() {
    const mostBorrowed = [...state.books].sort((a, b) => (b.borrowedCount || 0) - (a.borrowedCount || 0)).slice(0, 5);

    return `
        <div class="section-header">
            <h1>Library Reports</h1>
        </div>
        <div class="reports-grid">
            <div class="report-card glass">
                <h3>Most Borrowed Books</h3>
                <div class="chart-mock">
                    ${mostBorrowed.map(b => `
                        <div class="chart-row">
                            <span>${b.title}</span>
                            <div class="bar-container"><div class="bar" style="width: ${Math.min((b.borrowedCount || 0) * 20, 100)}%"></div></div>
                        </div>
                    `).join('')}
                </div>
            </div>
        </div>
    `;
}

function renderSearch() {
    const query = state.searchQuery || '';
    if (!query) return renderDashboard();

    const matchedBooks = state.books.filter(b =>
        b.title.toLowerCase().includes(query) ||
        b.author.toLowerCase().includes(query) ||
        b.isbn.includes(query)
    );

    const matchedMembers = state.members.filter(m =>
        m.name.toLowerCase().includes(query) ||
        m.email.toLowerCase().includes(query)
    );

    let html = `
        <div class="section-header">
            <h1>Search Results for "${query}"</h1>
        </div>
        <div class="search-results-container">
    `;

    if (matchedBooks.length > 0) {
        html += `
            <h3 style="margin: 1.5rem 0 1rem; color: var(--text-muted);">Books</h3>
            <div class="books-grid">
                ${matchedBooks.map(book => `
                    <div class="book-card glass">
                        <div class="book-info">
                            <h3>${book.title}</h3>
                            <p class="author">by ${book.author}</p>
                            <p class="isbn">ISBN: ${book.isbn}</p>
                        </div>
                        <div class="book-footer">
                            <span class="status-badge ${book.status}">${book.status}</span>
                            <div class="book-actions">
                                ${book.status === 'available' ?
                `<button class="action-icon" onclick="issueBook(${book.id})" title="Issue Book"><i data-lucide="book-up"></i></button>` :
                `<button class="action-icon" onclick="returnBook(${book.id})" title="Return Book"><i data-lucide="corner-up-left"></i></button>`
            }
                                <button class="action-icon danger" onclick="deleteBook(${book.id})" title="Delete"><i data-lucide="trash-2"></i></button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    if (matchedMembers.length > 0) {
        html += `
            <h3 style="margin: 1.5rem 0 1rem; color: var(--text-muted);">Members</h3>
            <div class="members-grid">
                ${matchedMembers.map(member => `
                    <div class="member-card glass">
                        <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=${member.name}" alt="Member">
                        <div class="member-info">
                            <h3>${member.name}</h3>
                            <p>${member.email}</p>
                        </div>
                        <div class="member-stats">
                            <div class="m-stat">
                                <span>Borrowed</span>
                                <p>${member.borrowedCount || 0}</p>
                            </div>
                        </div>
                        <button class="action-icon danger" onclick="deleteMember(${member.id})"><i data-lucide="trash-2"></i></button>
                    </div>
                `).join('')}
            </div>
        `;
    }

    if (matchedBooks.length === 0 && matchedMembers.length === 0) {
        html += `<div class="empty-state">No results found for "${query}"</div>`;
    }

    html += `</div>`;
    return html;
}

window.filterBooks = (val) => {
    const filtered = val === 'all' ? state.books : state.books.filter(b => b.status === val);
    const container = document.getElementById('books-list');

    const bookList = filtered.map(book => `
        <div class="book-card glass">
            <div class="book-info">
                <h3>${book.title}</h3>
                <p class="author">by ${book.author}</p>
                <p class="isbn">ISBN: ${book.isbn}</p>
            </div>
            <div class="book-footer">
                <span class="status-badge ${book.status}">${book.status}</span>
                <div class="book-actions">
                    ${book.status === 'available' ?
            `<button class="action-icon" onclick="issueBook(${book.id})" title="Issue Book"><i data-lucide="book-up"></i></button>` :
            `<button class="action-icon" onclick="returnBook(${book.id})" title="Return Book"><i data-lucide="corner-up-left"></i></button>`
        }
                    <button class="action-icon danger" onclick="deleteBook(${book.id})" title="Delete"><i data-lucide="trash-2"></i></button>
                </div>
            </div>
        </div>
    `).join('');

    container.innerHTML = bookList || '<div class="empty-state">No matching books found.</div>';
    if (window.lucide) lucide.createIcons();
};

function saveState() {
    localStorage.setItem('lib_books', JSON.stringify(state.books));
    localStorage.setItem('lib_members', JSON.stringify(state.members));
    localStorage.setItem('lib_transactions', JSON.stringify(state.transactions));
    localStorage.setItem('lib_notifications', JSON.stringify(state.notifications));
}

function addNotification(message) {
    state.notifications.unshift({
        id: Date.now(),
        message,
        time: new Date().toISOString(),
        read: false
    });
    // Keep only last 10 notifications
    if (state.notifications.length > 10) state.notifications.pop();
    saveState();
    updateNotifications();
}

function updateNotifications() {
    const list = document.getElementById('notif-list');
    const badge = document.getElementById('notif-badge');

    if (state.notifications.length === 0) {
        list.innerHTML = '<p class="empty-msg">No new notifications</p>';
        badge.style.display = 'none';
        return;
    }

    badge.style.display = 'block';
    list.innerHTML = state.notifications.map(n => `
        <div class="notif-item">
            <p>${n.message}</p>
            <span class="time">${formatTime(n.time)}</span>
        </div>
    `).join('');
}

window.clearNotifications = () => {
    state.notifications = [];
    saveState();
    updateNotifications();
};

function formatTime(isoString) {
    const date = new Date(isoString);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function updateStats() {
    const totalBooks = state.books.length;
    const activeMembers = state.members.length;
    const borrowed = state.books.filter(b => b.status === 'borrowed').length;

    if (document.getElementById('stat-total-books')) {
        document.getElementById('stat-total-books').textContent = totalBooks;
        document.getElementById('stat-active-members').textContent = activeMembers;
        document.getElementById('stat-borrowed').textContent = borrowed;
    }
}
