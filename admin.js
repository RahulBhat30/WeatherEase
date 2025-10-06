// ✅ Admin Dashboard Script - Full Linked Version

function isAdminLoggedIn() {
    return localStorage.getItem("isAdmin") === "true";
  }
  
  function redirectIfNotAdmin() {
    if (!isAdminLoggedIn()) {
      alert("Access Denied!");
      window.location.href = "index.html";
    }
  }
  
  function getUsers() {
    return JSON.parse(localStorage.getItem("users")) || [];
  }
  
  function renderUsers() {
    const userList = document.getElementById("userList");
    const users = getUsers();
  
    userList.innerHTML = "";
    users.forEach((user, index) => {
      const li = document.createElement("li");
      li.innerHTML = `
        <div>
          <span><strong>Username:</strong> ${user.username}</span>
          <span><strong>Email:</strong> ${user.email}</span>
        </div>
        <button class="delete-btn" onclick="deleteUser(${index})">Delete</button>
      `;
      userList.appendChild(li);
    });
  }
  
  function deleteUser(index) {
    const users = getUsers();
    if (confirm("Are you sure you want to delete this user?")) {
      users.splice(index, 1);
      localStorage.setItem("users", JSON.stringify(users));
      renderUsers();
      displayAnalytics();
    }
  }
  
  function logoutAdmin() {
    localStorage.removeItem("isAdmin");
    window.location.href = "index.html";
  }
  
  function exportUsersToCSV() {
    const users = getUsers();
    if (users.length === 0) return alert("No users to export.");
  
    const csvRows = [
      ["Username", "Email"],
      ...users.map(u => [u.username, u.email])
    ];
  
    const csvContent = csvRows.map(row => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
  
    const link = document.createElement("a");
    link.href = url;
    link.download = "weather_users.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
  
  function displayAnalytics() {
    const statsDiv = document.getElementById("adminStats");
    const totalUsers = getUsers().length;
    const adminLoginCount = localStorage.getItem("adminLoginCount") || 0;
  
    statsDiv.innerHTML = `
      <h3>Analytics</h3>
      <p><strong>Total Users:</strong> ${totalUsers}</p>
      <p><strong>Admin Logins:</strong> ${adminLoginCount}</p>
    `;
  }
  
  // Initialization for admin dashboard
  if (window.location.pathname.includes("admin_dashboard")) {
    document.addEventListener("DOMContentLoaded", () => {
      redirectIfNotAdmin();
      renderUsers();
      displayAnalytics();
  
      const logoutBtn = document.querySelector(".admin-header button");
      if (logoutBtn) logoutBtn.addEventListener("click", logoutAdmin);
    });
  } 
  