const fs = require('fs');
const express = require('express');
const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname)); // serve HTML, CSS, JS

const USERS_PATH = './data/users.json';

app.post('/add-user', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ success: false, error: "Username and password are required." });
  }

  fs.readFile(USERS_PATH, 'utf8', (err, data) => {
    if (err) {
        console.error("Read error:", err);
        return res.status(500).json({ success: false, error: "Error reading users file." });
    }
    let parsed;
    try {
      parsed = JSON.parse(data);
    } catch (e) {
        console.error("JSON parse error:", e);
        return res.status(500).json({ success: false, error: "Invalid users.json format." });
    }

    const users = parsed.users || [];

    const exists = users.some(
      user => user.username.toLowerCase() === username.toLowerCase()
    );

    if (exists) {
      return res.status(409).json({ success: false, error: "User already exists." });
    }

    users.push({ username, password });

    fs.writeFile(USERS_PATH, JSON.stringify({ users }, null, 2), 'utf8', (err) => {
      if (err) {
        return res.status(500).json({ success: false, error: "Error writing users file." });
      }

      return res.json({ success: true, message: "User added successfully." });
    });
  });
});

app.listen(PORT, () => {
  console.log(`✅ Server is running at http://localhost:${PORT}`);
});
