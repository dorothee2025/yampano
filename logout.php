<?php
session_start();

// For token-based session in API, also hit API logout endpoint to invalidate token server-side
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // This file is designed for GET redirect, not API endpoint
    header('Location: home.php');
    exit;
}

// Clear admin verification flag if present
if (isset($_SESSION['admin_verified'])) {
    unset($_SESSION['admin_verified']);
}

// Destroy PHP session data
$_SESSION = [];
if (ini_get('session.use_cookies')) {
    $params = session_get_cookie_params();
    setcookie(session_name(), '', time() - 42000,
        $params['path'], $params['domain'], $params['secure'], $params['httponly']
    );
}
session_destroy();

// Clear auth token cookie set by API
setcookie('session_token', '', time() - 3600, '/', '', isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off', true);

header('Location: login.php');
exit;
