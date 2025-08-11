<?php  
header('Content-Type: application/json');  

// Database connection parameters  
$servername = "localhost";  
$username = "jeasunsc_arun";  
$password = "Arrunmozehi@123";  
$database = "jeasunsc_chat";  

// Create the connection  
$conn = new mysqli($servername, $username, $password, $database);  

// Check connection  
if ($conn->connect_error) {  
    die(json_encode(["error" => "Connection failed: " . $conn->connect_error]));  
}  

// Pagination variables  
$page = isset($_GET['page']) ? (int)$_GET['page'] : 1; // Current page, defaults to 1  
$pageSize = 50; // Number of records per page  
$offset = ($page - 1) * $pageSize; // Calculate OFFSET  
$userID = isset($_GET['userID']) ? $_GET['userID'] : 'Arun-9786970050'; // Get userID
$tableName = isset($_GET['tableName']) ? $_GET['tableName'] : 't_images'; // Table name



// Prepare the SQL query for pagination  
$whereCondition = "UserID = ".$userID;  
if ($tableName === 't_chat_images') {  // Fixed the quotes here  
    $whereCondition = "UserID IN ('$userID', 'Arun-9786970050')";  
}  

$sql = "SELECT FileID, FileName FROM $tableName WHERE $whereCondition ORDER BY CreatedDate DESC LIMIT ? OFFSET ?";  
$stmt = $conn->prepare($sql);  

// Check if the statement preparation was successful  
if (!$stmt) {  
    die("Error preparing statement: " . $conn->error);  
}  

// Bind parameters - Ensure $pageSize and $offset are integers  
$stmt->bind_param("ii", $pageSize, $offset);

// Execute the query  
$stmt->execute();  
$result = $stmt->get_result();  

$data = [];  
while ($row = $result->fetch_assoc()) {  
    $data[] = $row; // Store each row's data  
}  

// Get total number of records for pagination  
$totalSql = "SELECT COUNT(FileID) AS total FROM $tableName";  
$totalResult = $conn->query($totalSql);  
$totalRow = $totalResult->fetch_assoc();  
$totalRecords = $totalRow['total'];  

// Calculate total pages  
$totalPages = ceil($totalRecords / $pageSize);  

// Prepare response array  
$response = [  
    "data" => $data,  
    "totalPages" => $totalPages,  
    "currentPage" => $page  
];  

// Return the response as JSON  
echo json_encode($response);  

// Clean up  
$stmt->close();  
$conn->close();  
?>