-- YAMPANO-MAIN Database Schema
-- Complete MySQL schema for PHP + MySQL backend migration
-- Generated for PHASE 1 implementation
-- UPGRADED TO PRODUCTION-READY VERSION

CREATE DATABASE IF NOT EXISTS yampano_main;
USE yampano_main;

-- Users table (migrated from cs_users in localStorage)
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100),
    profile_picture VARCHAR(500),
    bio TEXT,
    role ENUM('user', 'admin') DEFAULT 'user',
    language VARCHAR(10) DEFAULT 'en',
    timezone VARCHAR(50) DEFAULT 'UTC',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    last_login TIMESTAMP NULL,
    is_active BOOLEAN DEFAULT TRUE
);

-- Sessions table (migrated from cs_session in localStorage)
CREATE TABLE sessions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    ip_address VARCHAR(45),
    user_agent TEXT,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_token (token),
    INDEX idx_user_id (user_id),
    INDEX idx_expires_at (expires_at)
);

-- Categories table for organizing content
CREATE TABLE categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    type ENUM('video', 'news') NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_category_type (name, type)
);

-- Videos table (migrated from videos[] in cs_dream_admin_data_v1)
CREATE TABLE videos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    uuid VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    page ENUM('home','coding','ict') DEFAULT 'home',
    category_id INT,
    content_type ENUM('video', 'tutorial') DEFAULT 'video',
    video_url VARCHAR(500) NOT NULL,
    thumbnail_url VARCHAR(500),
    upload_timestamp BIGINT NOT NULL,
    views INT DEFAULT 0,
    likes INT DEFAULT 0,
    shares INT DEFAULT 0,
    comments INT DEFAULT 0,
    featured BOOLEAN DEFAULT FALSE,
    status ENUM('Draft', 'Published', 'Archived') DEFAULT 'Draft',
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_uuid (uuid),
    INDEX idx_page (page),
    INDEX idx_status (status),
    INDEX idx_upload_timestamp (upload_timestamp),
    INDEX idx_category_id (category_id),
    INDEX idx_featured (featured)
);

-- Video comments table
CREATE TABLE video_comments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    uuid VARCHAR(100) UNIQUE NOT NULL,
    video_id INT NOT NULL,
    user_id INT,
    parent_comment_id INT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    FOREIGN KEY (parent_comment_id) REFERENCES video_comments(id) ON DELETE CASCADE,
    INDEX idx_uuid (uuid),
    INDEX idx_video_id (video_id),
    INDEX idx_user_id (user_id),
    INDEX idx_parent_comment_id (parent_comment_id)
);

-- Video likes table
CREATE TABLE video_likes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    video_id INT NOT NULL,
    user_id INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_video_user_like (video_id, user_id),
    INDEX idx_video_id (video_id),
    INDEX idx_user_id (user_id)
);

-- Video shares table
CREATE TABLE video_shares (
    id INT PRIMARY KEY AUTO_INCREMENT,
    video_id INT NOT NULL,
    user_id INT,
    share_type ENUM('copy_link', 'whatsapp', 'facebook') DEFAULT 'copy_link',
    shared_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_video_id (video_id),
    INDEX idx_user_id (user_id),
    INDEX idx_share_type (share_type)
);

-- News table (migrated from news[] in cs_dream_admin_data_v1)
CREATE TABLE news (
    id INT PRIMARY KEY AUTO_INCREMENT,
    uuid VARCHAR(100) UNIQUE NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    category_id INT,
    page ENUM('news') DEFAULT 'news',
    image_url VARCHAR(500),
    upload_timestamp BIGINT NOT NULL,
    featured BOOLEAN DEFAULT FALSE,
    status ENUM('Draft', 'Published', 'Archived') DEFAULT 'Draft',
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_uuid (uuid),
    INDEX idx_page (page),
    INDEX idx_status (status),
    INDEX idx_upload_timestamp (upload_timestamp),
    INDEX idx_category_id (category_id),
    INDEX idx_featured (featured)
);

-- User bookmarks table
CREATE TABLE bookmarks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    video_id INT,
    news_id INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (video_id) REFERENCES videos(id) ON DELETE CASCADE,
    FOREIGN KEY (news_id) REFERENCES news(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_video_bookmark (user_id, video_id),
    UNIQUE KEY unique_user_news_bookmark (user_id, news_id),
    INDEX idx_user_id (user_id),
    INDEX idx_video_id (video_id),
    INDEX idx_news_id (news_id)
);

-- User preferences table
CREATE TABLE user_preferences (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    preference_key VARCHAR(100) NOT NULL,
    preference_value TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    UNIQUE KEY unique_user_preference (user_id, preference_key),
    INDEX idx_user_id (user_id),
    INDEX idx_preference_key (preference_key)
);

-- Uploaded files table (for tracking file uploads)
CREATE TABLE uploaded_files (
    id INT PRIMARY KEY AUTO_INCREMENT,
    filename VARCHAR(255) NOT NULL,
    original_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    web_path VARCHAR(500) NOT NULL,
    file_type ENUM('video', 'image') NOT NULL,
    file_size INT NOT NULL,
    mime_type VARCHAR(100),
    related_id INT NULL,
    uploaded_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_filename (filename),
    INDEX idx_file_type (file_type),
    INDEX idx_uploaded_by (uploaded_by),
    INDEX idx_related_id (related_id)
);

-- Notifications table
CREATE TABLE notifications (
    id INT PRIMARY KEY AUTO_INCREMENT,
    uuid VARCHAR(100) UNIQUE NOT NULL,
    user_id INT NOT NULL,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    data JSON,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP NULL,
    related_id INT,
    related_type VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_uuid (uuid),
    INDEX idx_user_id (user_id),
    INDEX idx_type (type),
    INDEX idx_is_read (is_read),
    INDEX idx_created_at (created_at)
);

-- Action logs table (required by logAction helper)
CREATE TABLE action_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    action VARCHAR(100) NOT NULL,
    resource_id INT,
    description TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_action (action), 
    INDEX idx_created_at (created_at)
);

-- Login logs table (for security monitoring)
CREATE TABLE login_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT,
    username VARCHAR(50),
    ip_address VARCHAR(45),
    user_agent TEXT,
    success BOOLEAN DEFAULT FALSE,
    attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_username (username),
    INDEX idx_attempted_at (attempted_at),
    INDEX idx_success (success)
);

-- Login attempts table (for rate limiting)
CREATE TABLE login_attempts (
    id INT PRIMARY KEY AUTO_INCREMENT,
    ip_address VARCHAR(45) NOT NULL,
    attempted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ip_address (ip_address),
    INDEX idx_attempted_at (attempted_at)
);

-- Insert default categories
INSERT INTO categories (name, type, description) VALUES
('Hacking', 'video', 'Ethical hacking and cybersecurity tutorials'),
('Programming', 'video', 'Programming language tutorials'),
('Python', 'video', 'Python programming tutorials'),
('Web Development', 'video', 'Web development tutorials'),
('Database', 'video', 'Database management tutorials'),
('Coding', 'video', 'General coding tutorials'),
('ICT', 'video', 'Information and Communication Technology tutorials'),
('Security', 'news', 'Cybersecurity news and updates'),
('Technology', 'news', 'General technology news'),
('Education', 'news', 'Educational content updates'),
('Tutorials', 'news', 'Tutorial announcements'),
('News', 'news', 'General news articles');

-- Insert default admin user (password: admin123)
INSERT INTO users (username, email, password_hash, name, role) VALUES

('admin', 'admin@yampano.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Administrator', 'admin');

-- Insert sample preferences for admin
INSERT INTO user_preferences (user_id, preference_key, preference_value) VALUES
(1, 'theme', '"light"'),
(1, 'language', '"en"'),
(1, 'notifications', 'true'),
(1, 'autoplay', 'false'),
(1, 'video_quality', '"auto"'),
(1, 'show_descriptions', 'true'),
(1, 'items_per_page', '20');