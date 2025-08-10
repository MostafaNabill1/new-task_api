
const API_BASE_URL = 'https://jsonplaceholder.typicode.com';
const USERS_ENDPOINT = `${API_BASE_URL}/users`;


const postsContainer = document.getElementById('postsContainer');
const savePostBtn = document.getElementById('savePostBtn');
const postTitleInput = document.getElementById('postTitle');
const postBodyInput = document.getElementById('postBody');
const editModal = document.getElementById('editModal');
const closeModal = document.querySelector('.close');
const editTitleInput = document.getElementById('editTitle');
const editBodyInput = document.getElementById('editBody');
const updatePostBtn = document.getElementById('updatePostBtn');


let users = [];
let currentEditId = null;


document.addEventListener('DOMContentLoaded', () => {
    loadUsers();
    setupEventListeners();
});


function setupEventListeners() {
    savePostBtn.addEventListener('click', createUser);
    closeModal.addEventListener('click', closeEditModal);
    updatePostBtn.addEventListener('click', updateUser);


    window.addEventListener('click', (event) => {
        if (event.target === editModal) {
            closeEditModal();
        }
    });
}


async function loadUsers() {
    try {
        showLoading();
        const response = await fetch(USERS_ENDPOINT);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        users = await response.json();
        renderUsers();
    } catch (error) {
        console.error('Error loading users:', error);
        showError('Failed to load users. Please try again.');
    }
}


function renderUsers() {
    if (users.length === 0) {
        postsContainer.innerHTML = '<div class="loading">No users found.</div>';
        return;
    }

    postsContainer.innerHTML = users.map(user => `
        <div class="post-card" data-id="${user.id}">
            <h3 class="post-title">${escapeHtml(user.name)}</h3>
            <p class="post-body">
                <strong>Email:</strong> ${escapeHtml(user.email)}<br>
                <strong>Phone:</strong> ${escapeHtml(user.phone)}<br>
                <strong>Website:</strong> ${escapeHtml(user.website)}<br>
                <strong>Company:</strong> ${escapeHtml(user.company.name)}
            </p>
            <div class="post-actions">
                <button class="btn btn-danger" onclick="deleteUser(${user.id})">Delete</button>
                <button class="btn btn-success" onclick="openEditModal(${user.id})">Edit</button>
            </div>
        </div>
    `).join('');
}


async function createUser() {
    const name = postTitleInput.value.trim();
    const email = postBodyInput.value.trim();

    if (!name || !email) {
        showError('Please fill in both name and email fields.');
        return;
    }

    try {
        savePostBtn.disabled = true;
        savePostBtn.textContent = 'Saving...';

        const response = await fetch(USERS_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                name: name,
                email: email,
                phone: '',
                website: '',
                company: { name: '' }
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const newUser = await response.json();


        users.unshift(newUser);
        renderUsers();


        postTitleInput.value = '';
        postBodyInput.value = '';

        showSuccess('User created successfully!');
    } catch (error) {
        console.error('Error creating user:', error);
        showError('Failed to create user. Please try again.');
    } finally {
        savePostBtn.disabled = false;
        savePostBtn.textContent = 'Save User';
    }
}


function openEditModal(userId) {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    currentEditId = userId;
    editTitleInput.value = user.name;
    editBodyInput.value = user.email;
    editModal.style.display = 'block';
}


function closeEditModal() {
    editModal.style.display = 'none';
    currentEditId = null;
    editTitleInput.value = '';
    editBodyInput.value = '';
}


async function updateUser() {
    const name = editTitleInput.value.trim();
    const email = editBodyInput.value.trim();

    if (!name || !email) {
        showError('Please fill in both name and email fields.');
        return;
    }

    if (!currentEditId) return;

    try {
        updatePostBtn.disabled = true;
        updatePostBtn.textContent = 'Updating...';

        const response = await fetch(`${USERS_ENDPOINT}/${currentEditId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                id: currentEditId,
                name: name,
                email: email,
                phone: '',
                website: '',
                company: { name: '' }
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const updatedUser = await response.json();


        const index = users.findIndex(u => u.id === currentEditId);
        if (index !== -1) {
            users[index] = updatedUser;
            renderUsers();
        }

        closeEditModal();
        showSuccess('User updated successfully!');
    } catch (error) {
        console.error('Error updating user:', error);
        showError('Failed to update user. Please try again.');
    } finally {
        updatePostBtn.disabled = false;
        updatePostBtn.textContent = 'Update User';
    }
}


async function deleteUser(userId) {
    if (!confirm('Are you sure you want to delete this user?')) {
        return;
    }

    try {
        const response = await fetch(`${USERS_ENDPOINT}/${userId}`, {
            method: 'DELETE'
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }


        users = users.filter(u => u.id !== userId);
        renderUsers();

        showSuccess('User deleted successfully!');
    } catch (error) {
        console.error('Error deleting user:', error);
        showError('Failed to delete user. Please try again.');
    }
}


function showLoading() {
    postsContainer.innerHTML = '<div class="loading">Loading users...</div>';
}

function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error';
    errorDiv.textContent = message;

    const container = document.querySelector('.container');
    container.insertBefore(errorDiv, container.firstChild);

    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success';
    successDiv.textContent = message;

    const container = document.querySelector('.container');
    container.insertBefore(successDiv, container.firstChild);

    setTimeout(() => {
        successDiv.remove();
    }, 3000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
} 