// Shared content storage and utilities for admin and front-end pages
// MIGRATED TO PHP + MYSQL BACKEND - API-BASED STORAGE

const CSDREAM_ADMIN_KEY = 'cs_dream_admin_data_v1';

// Compute API base for possible subfolder deployment (e.g., /Yampano-main/api)
const API_BASE = (() => {
  const pathParts = window.location.pathname.split('/').filter(Boolean);
  if (pathParts.length > 0) {
    return `/${pathParts[0]}/api`;
  }
  return '/api';
})();

// Cache for API responses to reduce network calls
const apiCache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

function invalidateApiCache() {
  apiCache.clear();
}

async function apiRequest(endpoint, options = {}) {
  const cacheKey = `${options.method || 'GET'}-${endpoint}-${JSON.stringify(options.body || {})}`;

  // Check cache for GET requests
  if (options.method !== 'POST' && apiCache.has(cacheKey)) {
    const cached = apiCache.get(cacheKey);
    if (Date.now() - cached.timestamp < CACHE_DURATION) {
      return cached.data;
    }
    apiCache.delete(cacheKey);
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      method: options.method || 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      body: options.body ? JSON.stringify(options.body) : undefined
    });

    const data = await response.json();

    // Cache successful GET responses
    if (options.method !== 'POST' && response.ok) {
      apiCache.set(cacheKey, { data, timestamp: Date.now() });
    }

    return data;
  } catch (error) {
    console.error(`API request failed: ${endpoint}`, error);
    throw error;
  }
}

async function getAdminDb() {
  try {
    // Fetch videos and news from API
    const [videosResponse, newsResponse] = await Promise.all([
      apiRequest('/content/video/read.php?status=Published&limit=100'),
      apiRequest('/content/news/read.php?status=Published&limit=100')
    ]);

    return {
      videos: videosResponse.success ? videosResponse.data : [],
      news: newsResponse.success ? (newsResponse.data.news || []) : []
    };
  } catch (error) {
    console.error('Failed to fetch admin database:', error);
    // Fallback to empty data
    return { videos: [], news: [] };
  }
}

async function saveAdminDb(db) {
  // This function is kept for backward compatibility
  // In the new API system, individual operations handle persistence
  console.log('saveAdminDb called - data persistence now handled by individual API calls');
  return true;
}

function ensureVideoDefaults(v) {
  return {
    id: v.id || `video-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: (v.title || '').trim() || 'Untitled Video',
    description: (v.description || '').trim() || 'No description available',
    page: v.page || 'home',
    section: v.section || 'latest',
    videoUrl: v.videoUrl || '',
    thumbnailUrl: v.thumbnailUrl || 'https://via.placeholder.com/640x360?text=No+Thumbnail',
    uploadTimestamp: v.uploadTimestamp || Date.now(),
    views: Number(v.views || 0),
    likes: Number(v.likes || 0),
    comments: Array.isArray(v.comments) ? v.comments : [],
    shares: Number(v.shares || 0),
    status: v.status || 'Published',
    category: v.category || 'general',
  };
}

function ensureNewsDefaults(n) {
  const id = n.id || `news-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    id: id,
    title: (n.title || '').trim() || 'Untitled News',
    description: (n.description || '').trim() || 'No description available',
    category: (n.category || 'other').trim(),
    page: (n.page || 'news').trim(),
    imageUrl: n.imageUrl || 'https://via.placeholder.com/640x360?text=No+Image',
    uploadTimestamp: n.uploadTimestamp || Date.now(),
    status: n.status || 'Published',
  };
}

async function addVideoEntry(video) {
  try {
    const entry = ensureVideoDefaults(video);

    const response = await apiRequest('/content/video/create.php', {
      method: 'POST',
      body: {
        title: entry.title,
        description: entry.description,
        page: entry.page,
        category: entry.category,
        videoUrl: entry.videoUrl,
        thumbnailUrl: entry.thumbnailUrl,
        status: entry.status
      }
    });

    if (response.success) {
      invalidateApiCache();
      notifyContentChange();
      return response.data;
    } else {
      throw new Error(response.message || 'Failed to create video');
    }
  } catch (error) {
    console.error('addVideoEntry error:', error);
    return null;
  }
}

async function updateVideoEntry(id, updates) {
  try {
    const response = await apiRequest('/content/video/update.php', {
      method: 'POST',
      body: { id, ...updates }
    });

    if (response.success) {
      invalidateApiCache();
      notifyContentChange();
      return response.data;
    } else {
      throw new Error(response.message || 'Failed to update video');
    }
  } catch (error) {
    console.error('updateVideoEntry error:', error);
    return null;
  }
}

async function deleteVideoEntry(id) {
  try {
    const response = await apiRequest('/content/video/delete.php', {
      method: 'POST',
      body: { id }
    });

    if (response.success) {
      invalidateApiCache();
      notifyContentChange();
      return true;
    } else {
      throw new Error(response.message || 'Failed to delete video');
    }
  } catch (error) {
    console.error('deleteVideoEntry error:', error);
    return false;
  }
}

async function addNewsEntry(news) {
  try {
    const entry = ensureNewsDefaults(news);

    const response = await apiRequest('/content/news/create.php', {
      method: 'POST',
      body: {
        title: entry.title,
        description: entry.description,
        category: entry.category,
        page: entry.page,
        imageUrl: entry.imageUrl,
        status: entry.status
      }
    });

    if (response.success) {
      invalidateApiCache();
      notifyContentChange();
      return response.data;
    } else {
      throw new Error(response.message || 'Failed to create news');
    }
  } catch (error) {
    console.error('addNewsEntry error:', error);
    return null;
  }
}

async function updateNewsEntry(id, updates) {
  try {
    const response = await apiRequest('/content/news/update.php', {
      method: 'POST',
      body: { id, ...updates }
    });

    if (response.success) {
      invalidateApiCache();
      notifyContentChange();
      return response.data;
    } else {
      throw new Error(response.message || 'Failed to update news');
    }
  } catch (error) {
    console.error('updateNewsEntry error:', error);
    return null;
  }
}

async function deleteNewsEntry(id) {
  try {
    const response = await apiRequest('/content/news/delete.php', {
      method: 'POST',
      body: { id }
    });

    if (response.success) {
      invalidateApiCache();
      notifyContentChange();
      return true;
    } else {
      throw new Error(response.message || 'Failed to delete news');
    }
  } catch (error) {
    console.error('deleteNewsEntry error:', error);
    return false;
  }
}

function formatUploadTime(ts) {
  const d = new Date(ts);
  const date = d.toLocaleDateString();
  const time = d.toLocaleTimeString();
  const day = d.toLocaleDateString(undefined, { weekday: 'long' });
  return `${date} • ${time} • ${day}`;
}

function getAgo(ts) {
  const distance = Date.now() - ts;
  const days = Math.floor(distance / (1000 * 60 * 60 * 24));
  const hours = Math.floor((distance / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((distance / (1000 * 60)) % 60);
  if (days > 0) return `${days} day${days === 1 ? '' : 's'} ago`;
  if (hours > 0) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  if (minutes > 0) return `${minutes} minute${minutes === 1 ? '' : 's'} ago`;
  return 'just now';
}

// File operations - migrated from IndexedDB to server-side storage
async function saveFileBlob(filename, fileBlob) {
  try {
    const formData = new FormData();
    formData.append('file', fileBlob, filename);
    formData.append('type', filename.includes('.mp4') || filename.includes('.webm') ? 'video' : 'image');

    const response = await fetch(`${API_BASE}/upload/file.php`, {
      method: 'POST',
      body: formData
    });

    const data = await response.json();

    if (data.success) {
      return data.data.fileUrl || filename;
    } else {
      throw new Error(data.message || 'File upload failed');
    }
  } catch (error) {
    console.error('saveFileBlob error:', error);
    return filename; // Return filename as fallback
  }
}

async function getFileUrl(filename) {
  try {
    // For now, assume files are served from /uploads/ directory
    // In production, this would call an API to get the file URL
    if (filename && filename.startsWith('/uploads/')) {
      return filename;
    }
    return `/uploads/${filename}`;
  } catch (error) {
    console.error('getFileUrl error:', error);
    return null;
  }
}

async function removeFile(filename) {
  try {
    const response = await apiRequest('/upload/file.php', {
      method: 'DELETE',
      body: { filename }
    });

    return response.success;
  } catch (error) {
    console.error('removeFile error:', error);
    return false;
  }
}

async function markVideoView(id) {
  try {
    const response = await apiRequest('/video/view.php', {
      method: 'POST',
      body: { videoId: id }
    });

    if (response.success) {
      notifyContentChange();
      return { id, views: response.data.views };
    }
  } catch (error) {
    console.error('markVideoView error:', error);
  }
  return null;
}

async function markVideoLike(id) {
  try {
    // Get session from API instead of localStorage
    const session = await readSession();
    if (!session || !session.userId) {
      throw new Error('User not logged in');
    }

    const response = await apiRequest('/video/like.php', {
      method: 'POST',
      body: { videoId: id, userId: session.userId }
    });

    if (response.success) {
      notifyContentChange();
      return { id, likes: response.data.likes, action: response.data.action };
    }
  } catch (error) {
    console.error('markVideoLike error:', error);
  }
  return null;
}

async function addVideoComment(id, commentText) {
  try {
    // Get session from API instead of localStorage
    const session = await readSession();
    if (!session || !session.userId) {
      throw new Error('User not logged in');
    }

    const response = await apiRequest('/video/comment.php', {
      method: 'POST',
      body: {
        videoId: id,
        userId: session.userId,
        comment: commentText
      }
    });

    if (response.success) {
      notifyContentChange();
      return response.data;
    }
  } catch (error) {
    console.error('addVideoComment error:', error);
  }
  return null;
}

async function markVideoShare(id) {
  try {
    const response = await apiRequest('/video/share.php', {
      method: 'POST',
      body: { videoId: id }
    });

    if (response.success) {
      notifyContentChange();
      return { id, shares: response.data.shares };
    }
  } catch (error) {
    console.error('markVideoShare error:', error);
  }
  return null;
}

/* ==================== CARD UPDATE SYSTEM ==================== */
const CSDREAM_CARD_SUBSCRIBERS = [];

function onContentChange(callback) {
  CSDREAM_CARD_SUBSCRIBERS.push(callback);
  return () => {
    const idx = CSDREAM_CARD_SUBSCRIBERS.indexOf(callback);
    if (idx > -1) CSDREAM_CARD_SUBSCRIBERS.splice(idx, 1);
  };
}

function notifyContentChange() {
  CSDREAM_CARD_SUBSCRIBERS.forEach(cb => {
    try { cb(); } catch (e) { console.error('Card update error:', e); }
  });
}

async function getLatestNews(limit = 1) {
  try {
    const response = await apiRequest(`/content/news/read.php?limit=${limit}&status=Published`);
    return response.success ? (response.data.news || []) : [];
  } catch (error) {
    console.error('getLatestNews error:', error);
    return [];
  }
}

async function getLatestHackVideos(limit = 4) {
  try {
    const response = await apiRequest(`/content/video/read.php?page=hack&limit=${limit}&status=Published`);
    return response.success ? response.data : [];
  } catch (error) {
    console.error('getLatestHackVideos error:', error);
    return [];
  }
}

async function getLatestCodingVideos(limit = 1) {
  try {
    const response = await apiRequest(`/content/video/read.php?page=coding&limit=${limit}&status=Published`);
    return response.success ? response.data : [];
  } catch (error) {
    console.error('getLatestCodingVideos error:', error);
    return [];
  }
}

async function getAllLatestContent() {
  try {
    const [news, hack, coding] = await Promise.all([
      getLatestNews(1),
      getLatestHackVideos(4),
      getLatestCodingVideos(1)
    ]);

    return {
      news,
      hack,
      coding
    };
  } catch (error) {
    console.error('getAllLatestContent error:', error);
    return { news: [], hack: [], coding: [] };
  }
}
