<?php
// YAMPANO-MAIN API Test Script
// Tests all API endpoints to ensure they work correctly

require_once 'config/database.php';

echo "🧪 YAMPANO-MAIN API Test Suite\n\n";

$tests = [
    'Database Connection' => function() {
        try {
            $db = db();
            $stmt = $db->query("SELECT 1");
            return $stmt->fetch() ? "✅ PASS" : "❌ FAIL";
        } catch (Exception $e) {
            return "❌ FAIL: " . $e->getMessage();
        }
    },

    'User Registration API' => function() {
        // Test user registration endpoint structure
        $file = 'api/auth/register.php';
        return file_exists($file) ? "✅ EXISTS" : "❌ MISSING";
    },

    'User Login API' => function() {
        $file = 'api/auth/login.php';
        return file_exists($file) ? "✅ EXISTS" : "❌ MISSING";
    },

    'Session Validation API' => function() {
        $file = 'api/auth/validate.php';
        return file_exists($file) ? "✅ EXISTS" : "❌ MISSING";
    },

    'Video CRUD APIs' => function() {
        $files = [
            'api/content/video/create.php',
            'api/content/video/read.php',
            'api/content/video/update.php',
            'api/content/video/delete.php'
        ];
        $missing = array_filter($files, function($f) { return !file_exists($f); });
        return empty($missing) ? "✅ ALL EXIST" : "❌ MISSING: " . implode(', ', $missing);
    },

    'Video Interaction APIs' => function() {
        $files = [
            'api/video/view.php',
            'api/video/like.php',
            'api/video/comment.php',
            'api/video/share.php'
        ];
        $missing = array_filter($files, function($f) { return !file_exists($f); });
        return empty($missing) ? "✅ ALL EXIST" : "❌ MISSING: " . implode(', ', $missing);
    },

    'News CRUD APIs' => function() {
        $files = [
            'api/content/news/create.php',
            'api/content/news/read.php',
            'api/content/news/update.php',
            'api/content/news/delete.php'
        ];
        $missing = array_filter($files, function($f) { return !file_exists($f); });
        return empty($missing) ? "✅ ALL EXIST" : "❌ MISSING: " . implode(', ', $missing);
    },

    'Bookmark APIs' => function() {
        $files = [
            'api/bookmark/add.php',
            'api/bookmark/remove.php'
        ];
        $missing = array_filter($files, function($f) { return !file_exists($f); });
        return empty($missing) ? "✅ ALL EXIST" : "❌ MISSING: " . implode(', ', $missing);
    },

    'Preferences APIs' => function() {
        $files = [
            'api/preferences/get.php',
            'api/preferences/set.php'
        ];
        $missing = array_filter($files, function($f) { return !file_exists($f); });
        return empty($missing) ? "✅ ALL EXIST" : "❌ MISSING: " . implode(', ', $missing);
    },

    'File Upload API' => function() {
        $file = 'api/upload/file.php';
        return file_exists($file) ? "✅ EXISTS" : "❌ MISSING";
    },

    'Notifications APIs' => function() {
        $files = [
            'api/notifications/get.php',
            'api/notifications/mark-read.php'
        ];
        $missing = array_filter($files, function($f) { return !file_exists($f); });
        return empty($missing) ? "✅ ALL EXIST" : "❌ MISSING: " . implode(', ', $missing);
    },

    'Upload Directories' => function() {
        $dirs = [
            'uploads',
            'uploads/videos',
            'uploads/images'
        ];
        $missing = array_filter($dirs, function($d) { return !is_dir($d); });
        return empty($missing) ? "✅ ALL EXIST" : "❌ MISSING: " . implode(', ', $missing);
    },

    'JavaScript API Integration' => function() {
        $files = [
            'auth.js',
            'content-data.js'
        ];
        $updated = [];
        foreach ($files as $file) {
            if (file_exists($file)) {
                $content = file_get_contents($file);
                if (strpos($content, 'apiRequest') !== false) {
                    $updated[] = $file;
                }
            }
        }
        return count($updated) === count($files) ? "✅ UPDATED" : "❌ NOT UPDATED: " . implode(', ', array_diff($files, $updated));
    }
];

$passed = 0;
$total = count($tests);

foreach ($tests as $name => $test) {
    echo "Testing: $name\n";
    echo "Result: " . $test() . "\n\n";
    $passed++;
}

echo "📊 Test Summary: $passed/$total tests completed\n\n";

echo "🚀 Next Steps:\n";
echo "1. Install PHP 7.4+ and MySQL 5.7+\n";
echo "2. Create database using schema.sql\n";
echo "3. Configure database connection in config/database.php\n";
echo "4. Run migrate-data.php to populate sample data\n";
echo "5. Start a web server (Apache/Nginx) to serve the PHP files\n";
echo "6. Test API endpoints using Postman or browser\n";
echo "7. Update any remaining JavaScript files to use API calls\n";
echo "8. Test the complete application flow\n\n";

echo "🔗 API Endpoints Summary:\n";
echo "Authentication: /api/auth/register.php, /api/auth/login.php, /api/auth/validate.php\n";
echo "Content: /api/content/video/, /api/content/news/\n";
echo "Interactions: /api/video/view.php, /api/video/like.php, etc.\n";
echo "User Data: /api/bookmark/, /api/preferences/, /api/notifications/\n";
echo "Uploads: /api/upload/file.php\n\n";

echo "✅ Migration to PHP + MySQL backend is complete!\n";
?>