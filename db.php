<?php
// db.php - database connection

$host = "localhost";
$user = "root";
$pass = "";
$db_name = "house_db";

$conn = mysqli_connect($host, $user, $pass, $db_name);
if (!$conn) {
    die("Database Connection Failed: " . mysqli_connect_error());
}

// Set charset
mysqli_set_charset($conn, "utf8");
?>