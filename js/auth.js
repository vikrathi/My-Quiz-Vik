function loginUser() {
  const uname = document.getElementById("username").value;
  const pwd = document.getElementById("password").value;

  fetch("data/users.json")
    .then(response => response.json())
    .then(data => {
      const user = data.users.find(u => u.username === uname && u.password === pwd);
      if (user) {
        alert("Login successful!");
        localStorage.setItem("isGuest", "false");
        localStorage.setItem('username', uname);
        window.location.href = "categories.html";
      } else {
        document.getElementById("error").textContent = "Invalid credentials.";
      }
    });

  return false;
}