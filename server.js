const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.json());

const filePath = path.join(__dirname, "users.json");

// Read users from JSON file
function readUsers() {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

// Save users to JSON file
function saveUsers(users) {
  fs.writeFileSync(filePath, JSON.stringify(users, null, 2));
}

// 1. Add User - POST /user
app.post("/user", (req, res) => {
  const { name, age, email } = req.body;
  const users = readUsers();

  const emailExists = users.some(user => user.email === email);

  if (emailExists) {
    return res.json({ message: "Email already exists." });
  }

  const newId = users.length > 0
    ? Math.max(...users.map(user => user.id)) + 1
    : 1;

  const newUser = { id: newId, name, age, email };

  users.push(newUser);
  saveUsers(users);

  return res.json({ message: "User added successfully." });
});

// 2. Update User - PATCH /user/:id
app.patch("/user/:id", (req, res) => {
  const userId = Number(req.params.id);
  const users = readUsers();

  const user = users.find(user => user.id === userId);

  if (!user) {
    return res.json({ message: "User ID not found." });
  }

  const { name, age, email } = req.body;

  if (email !== undefined) {
    const emailExists = users.some(
      item => item.email === email && item.id !== userId
    );

    if (emailExists) {
      return res.json({ message: "Email already exists." });
    }
  }

  if (name !== undefined) user.name = name;
  if (age !== undefined) user.age = age;
  if (email !== undefined) user.email = email;

  saveUsers(users);

  return res.json({ message: "User age updated successfully." });
});

// 3. Delete User - DELETE /user/:id
app.delete("/user/:id", (req, res) => {
  const userId = Number(req.params.id);
  const users = readUsers();

  const userIndex = users.findIndex(user => user.id === userId);

  if (userIndex === -1) {
    return res.json({ message: "User ID not found." });
  }

  users.splice(userIndex, 1);
  saveUsers(users);

  return res.json({ message: "User deleted successfully." });
});

// 4. Get User By Name
// GET /user/getByName?name=ali
app.get("/user/getByName", (req, res) => {
  const name = req.query.name;
  const users = readUsers();

  const user = users.find(
    user => user.name.toLowerCase() === (name || "").toLowerCase()
  );

  if (!user) {
    return res.json({ message: "User name not found." });
  }

  return res.json(user);
});

// 5. Get All Users - GET /user
app.get("/user", (req, res) => {
  const users = readUsers();
  return res.json(users);
});

// 6. Filter Users By Minimum Age
// GET /user/filter?minAge=25
app.get("/user/filter", (req, res) => {
  const minAge = Number(req.query.minAge);
  const users = readUsers();

  const filteredUsers = users.filter(user => user.age >= minAge);

  if (filteredUsers.length === 0) {
    return res.json({ message: "no user found" });
  }

  return res.json(filteredUsers);
});

// 7. Get User By ID - GET /user/:id
app.get("/user/:id", (req, res) => {
  const userId = Number(req.params.id);
  const users = readUsers();

  const user = users.find(user => user.id === userId);

  if (!user) {
    return res.json({ message: "User not found." });
  }

  return res.json(user);
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});