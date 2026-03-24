require('dotenv').config();

const express = require('express');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const cors = require('cors');

const User = require('./models/User');

const app = express();
app.use(bodyParser.json());
app.use(cors());
app.use(express.static('public',  { index: false }));

// ✅ Default route → open login page
app.get('/', (req, res) => {
    res.sendFile(__dirname + '/public/login.html');
});

mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log("MongoDB Connected"))
    .catch(err => console.log(err));

/* ================= AUTH ================= */

/* SIGNUP */
app.post('/signup', async (req, res) => {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.send({ message: "User already exists" });

    const user = new User({ name, email, password });
    await user.save();

    res.send({ message: "Signup successful" });
});

/* LOGIN */
app.post('/login', async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email, password });

    if (!user) return res.send({ message: "Invalid credentials" });

    res.send({ message: "Login successful" });
});

/* ================= CRUD ================= */

app.post('/users', async (req, res) => {
    const user = new User(req.body);
    await user.save();
    res.send(user);
});

app.get('/users', async (req, res) => {
    const users = await User.find();
    res.send(users);
});

app.put('/users/:id', async (req, res) => {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.send(user);
});

app.delete('/users/:id', async (req, res) => {
    await User.findByIdAndDelete(req.params.id);
    res.send({ message: "Deleted" });
});

app.listen(3000, () => console.log("Server running on port 3000"));