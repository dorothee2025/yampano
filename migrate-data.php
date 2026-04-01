<?php
// YAMPANO-MAIN Data Migration Script
// Migrates localStorage data to MySQL database

require_once 'config/database.php';

echo "Starting YAMPANO-MAIN data migration...\n\n";

// Function to get localStorage data (simulated - in real scenario this would be from browser)
function getLocalStorageData() {
    // This is a simulation - in real migration, you'd need to extract data from users' browsers
    // For now, we'll create sample data to demonstrate the migration process

    return [
        'cs_users' => [
            [
                'username' => 'admin',
                'email' => 'admin@yampano.com',
                'password_hash' => password_hash('admin123', PASSWORD_DEFAULT),
                'name' => 'Administrator',
                'profilePicture' => 'https://via.placeholder.com/150/0ea5a4/ffffff?text=A',
                'role' => 'admin'
            ],
            [
                'username' => 'demo',
                'email' => 'demo@yampano.com',
                'password_hash' => password_hash('demo123', PASSWORD_DEFAULT),
                'name' => 'Demo User',
                'profilePicture' => 'https://via.placeholder.com/150/0ea5a4/ffffff?text=D',
                'role' => 'user'
            ]
        ],
        'cs_dream_admin_data_v1' => [
            'videos' => [
                [
                    'id' => 'video-1735689600000-abc123',
                    'title' => 'Introduction to Hacking',
                    'description' => 'Learn the basics of ethical hacking and cybersecurity',
                    'page' => 'hack',
                    'category' => 'Hacking',
                    'videoUrl' => '/uploads/videos/sample-hack.mp4',
                    'thumbnailUrl' => '/uploads/images/sample-hack-thumb.jpg',
                    'uploadTimestamp' => 1735689600000,
                    'views' => 150,
                    'likes' => 25,
                    'shares' => 5,
                    'status' => 'Published',
                    'comments' => [
                        [
                            'id' => 'c-1735690000000-xyz789',
                            'user_id' => 2,
                            'text' => 'Great tutorial!',
                            'timestamp' => 1735690000000
                        ]
                    ]
                ],
                [
                    'id' => 'video-1735776000000-def456',
                    'title' => 'Python Programming Basics',
                    'description' => 'Start your journey into Python programming',
                    'page' => 'coding',
                    'category' => 'Programming',
                    'videoUrl' => '/uploads/videos/sample-python.mp4',
                    'thumbnailUrl' => '/uploads/images/sample-python-thumb.jpg',
                    'uploadTimestamp' => 1735776000000,
                    'views' => 200,
                    'likes' => 40,
                    'shares' => 10,
                    'status' => 'Published',
                    'comments' => []
                ]
            ],
            'news' => [
                [
                    'id' => 'news-1735689600000-ghi789',
                    'title' => 'New Cybersecurity Trends 2024',
                    'description' => 'Explore the latest trends in cybersecurity for 2024',
                    'category' => 'Security',
                    'page' => 'news',
                    'imageUrl' => '/uploads/images/sample-news.jpg',
                    'uploadTimestamp' => 1735689600000,
                    'status' => 'Published'
                ]
            ]
        ]
    ];
}

try {
    $db = db();
    $data = getLocalStorageData();

    echo "Migrating users...\n";

    // Migrate users
    foreach ($data['cs_users'] as $user) {
        $stmt = $db->prepare("
            INSERT INTO users (username, email, password_hash, name, profile_picture, role, created_at)
            VALUES (?, ?, ?, ?, ?, ?, NOW())
            ON DUPLICATE KEY UPDATE
            email = VALUES(email),
            name = VALUES(name),
            profile_picture = VALUES(profile_picture)
        ");

        $stmt->execute([
            $user['username'],
            $user['email'],
            $user['password_hash'],
            $user['name'] ?? '',
            $user['profile_picture'] ?? '',
            $user['role'] ?? 'user'
        ]);

        echo "✓ Migrated user: {$user['username']}\n";
    }

    echo "\nMigrating videos...\n";

    // Migrate videos
    foreach ($data['cs_dream_admin_data_v1']['videos'] as $video) {
        // Get category ID
        $categoryId = null;
        if (!empty($video['category'])) {
            $stmt = $db->prepare("SELECT id FROM categories WHERE name = ? AND type = 'video'");
            $stmt->execute([$video['category']]);
            $cat = $stmt->fetch();
            $categoryId = $cat ? $cat['id'] : null;
        }

        $stmt = $db->prepare("
            INSERT INTO videos (
                uuid, title, description, page, category_id, video_url, thumbnail_url,
                upload_timestamp, views, likes, shares, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, FROM_UNIXTIME(?), ?, ?, ?, ?, NOW())
            ON DUPLICATE KEY UPDATE
            title = VALUES(title),
            description = VALUES(description),
            views = VALUES(views),
            likes = VALUES(likes),
            shares = VALUES(shares)
        ");

        $stmt->execute([
            $video['id'],
            $video['title'],
            $video['description'],
            $video['page'],
            $categoryId,
            $video['videoUrl'],
            $video['thumbnailUrl'],
            $video['uploadTimestamp'] / 1000, // Convert from JS timestamp
            $video['views'],
            $video['likes'],
            $video['shares'],
            $video['status']
        ]);

        echo "✓ Migrated video: {$video['title']}\n";

        // Get the video ID for comments
        $stmt = $db->prepare("SELECT id FROM videos WHERE uuid = ?");
        $stmt->execute([$video['id']]);
        $videoRow = $stmt->fetch();
        $videoId = $videoRow['id'];

        // Migrate comments
        foreach ($video['comments'] as $comment) {
            $stmt = $db->prepare("
                INSERT INTO video_comments (uuid, video_id, user_id, comment_text, created_at)
                VALUES (?, ?, ?, ?, FROM_UNIXTIME(?))
                ON DUPLICATE KEY UPDATE
                comment_text = VALUES(comment_text)
            ");

            $stmt->execute([
                $comment['id'],
                $videoId,
                $comment['user_id'] ?? null,
                $comment['text'],
                ($comment['timestamp'] ?? time()) / 1000
            ]);
        }
    }

    echo "\nMigrating news...\n";

    // Migrate news
    foreach ($data['cs_dream_admin_data_v1']['news'] as $news) {
        // Get category ID
        $categoryId = null;
        if (!empty($news['category'])) {
            $stmt = $db->prepare("SELECT id FROM categories WHERE name = ? AND type = 'news'");
            $stmt->execute([$news['category']]);
            $cat = $stmt->fetch();
            $categoryId = $cat ? $cat['id'] : null;
        }

        $stmt = $db->prepare("
            INSERT INTO news (
                uuid, title, description, category_id, page, image_url,
                upload_timestamp, status, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, FROM_UNIXTIME(?), ?, NOW())
            ON DUPLICATE KEY UPDATE
            title = VALUES(title),
            description = VALUES(description)
        ");

        $stmt->execute([
            $news['id'],
            $news['title'],
            $news['description'],
            $categoryId,
            $news['page'],
            $news['imageUrl'],
            $news['uploadTimestamp'] / 1000,
            $news['status']
        ]);

        echo "✓ Migrated news: {$news['title']}\n";
    }

    // Create default admin session for testing
    echo "\nCreating test admin session...\n";
    $adminUser = $db->prepare("SELECT id FROM users WHERE role = 'admin' LIMIT 1");
    $adminUser->execute();
    $admin = $adminUser->fetch();

    if ($admin) {
        $token = generateToken();
        $expiresAt = date('Y-m-d H:i:s', strtotime('+30 days'));

        $stmt = $db->prepare("
            INSERT INTO sessions (user_id, token, expires_at, created_at)
            VALUES (?, ?, ?, NOW())
        ");
        $stmt->execute([$admin['id'], $token, $expiresAt]);

        echo "✓ Created admin session token: {$token}\n";
    }

    echo "\n🎉 Migration completed successfully!\n";
    echo "\nNext steps:\n";
    echo "1. Test the API endpoints with Postman\n";
    echo "2. Update your JavaScript files to use the new API calls\n";
    echo "3. Test user registration and login\n";
    echo "4. Verify content loading from database\n";

} catch (PDOException $e) {
    echo "❌ Migration failed: " . $e->getMessage() . "\n";
    exit(1);
} catch (Exception $e) {
    echo "❌ Migration failed: " . $e->getMessage() . "\n";
    exit(1);
}
?>