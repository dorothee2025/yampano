// =================================================================
// Authentication and Session Management - API Backend Only
// =================================================================

// API base URL
const API_BASE = '/api';

// Read users from backend API (for admin operations)
async function readUsers() {
    try {
        // Check if we have a valid session first
        const session = await readSession();
        if (!session || session.role !== 'admin') {
            return [];
        }

        // For now, return empty array as user management is handled server-side
        // In a full implementation, this would call an admin API to list users
        return [];
    } catch (e) {
        console.error('readUsers error:', e);
        return [];
    }
}

// Save users to backend API (for admin operations)
async function saveUsers(users) {
    try {
        // Check if we have a valid admin session
        const session = await readSession();
        if (!session || session.role !== 'admin') {
            return false;
        }

        // For now, return true as user management is handled server-side
        // In a full implementation, this would call admin APIs to manage users
        return true;
    } catch (e) {
        console.error('saveUsers error:', e);
        return false;
    }
}

// Login via API
async function saveSession(obj) {
    try {
        const response = await fetch(`${API_BASE}/auth/login.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                email: obj.email,
                password: obj.password
            })
        });

        const data = await response.json();

        if (data.success && data.data) {
            // Return session data - no localStorage storage
            return {
                userId: data.data.userId,
                username: data.data.username,
                email: data.data.email,
                name: data.data.name,
                profilePicture: data.data.profilePicture,
                role: data.data.role,
                token: data.data.token,
                expires: data.data.expires,
                created_at: data.data.created_at
            };
        } else {
            throw new Error(data.message || 'Login failed');
        }
    } catch (error) {
        console.error('Session save error:', error);
        return false;
    }
}

// Read session from API validation
async function readSession() {
    try {
        // Always validate with server - no localStorage caching
        const response = await fetch(`${API_BASE}/auth/validate.php`, {
            method: 'GET',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
            }
        });

        const data = await response.json();

        if (data.success && data.data) {
            return {
                userId: data.data.userId,
                username: data.data.username,
                email: data.data.email,
                name: data.data.name,
                profilePicture: data.data.profilePicture,
                role: data.data.role,
                token: data.data.token,
                expires: data.data.expires,
                created_at: data.data.created_at
            };
        } else {
            return null;
        }
    } catch (error) {
        console.error('Session read error:', error);
        return null;
    }
}

// Logout via API
async function clearSession() {
    try {
        // Call logout API to invalidate server-side session
        await fetch(`${API_BASE}/auth/logout.php`, {
            method: 'POST',
            credentials: 'same-origin',
            headers: {
                'Content-Type': 'application/json',
            }
        });
    } catch (error) {
        console.error('Logout API error:', error);
    }
    // No localStorage to clear
}

// Hash password using Web Crypto API (kept for compatibility but not used)
async function hashPassword(pw) {
    if (window.crypto && crypto.subtle && crypto.subtle.digest) {
        const enc = new TextEncoder();
        const data = enc.encode(pw);
        const hash = await crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(hash))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    } else {
        return 'plain:' + pw;
    }
}

// Escape HTML to prevent XSS
function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[c]));
}

// Generate profile picture URL based on username
function profilePicFor(username, size = 30) {
    const initial = (username || 'U').charAt(0).toUpperCase();
    return `https://via.placeholder.com/${size}/00ffff/000000?text=${initial}`;
}
