const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const mongoose = require('mongoose');
const app = express();
const PORT = 3000;

app.use(cors());
app.use(bodyParser.json());

// MongoDB connection
mongoose.connect('mongodb://127.0.0.1:27017/expenseTracker')
    .then(() => console.log("MongoDB connected"))
    .catch(err => console.log(err));


// Schemas
const userSchema = new mongoose.Schema({ username: String, password: String });
const expenseSchema = new mongoose.Schema({
    username: String,
    category: String,
    amount: Number,
    comments: String,
    createdAt: { type: Date, default: Date.now },
    updatedAt: { type: Date, default: Date.now }
});

const User = mongoose.model('User', userSchema);
const Expense = mongoose.model('Expense', expenseSchema);

// Routes
app.post('/signup', async (req, res) => {
    const { username, password } = req.body;
    const existingUser = await User.findOne({ username });
    if (existingUser) return res.status(400).json({ message: 'Username exists' });
    await new User({ username, password }).save();
    res.json({ message: 'User registered successfully' });
});

app.post('/login', async (req, res) => {
    const { username, password } = req.body;
    const user = await User.findOne({ username, password });
    if (!user) return res.status(400).json({ message: 'Invalid credentials' });
    res.json({ message: 'Login successful', username });
});

app.get('/expenses/:username', async (req, res) => {
    const expenses = await Expense.find({ username: req.params.username }).sort({ createdAt: -1 });
    res.json(expenses);
});

app.post('/expenses', async (req, res) => {
    const { username, category, amount, comments } = req.body;
    const newExpense = new Expense({ username, category, amount, comments });
    await newExpense.save();
    res.json({ message: 'Expense added', expense: newExpense });
});

app.put('/expenses/:id', async (req, res) => {
    const { category, amount, comments } = req.body;
    const expense = await Expense.findByIdAndUpdate(req.params.id, { category, amount, comments, updatedAt: new Date() }, { new: true });
    if (!expense) return res.status(404).json({ message: 'Expense not found' });
    res.json({ message: 'Expense updated', expense });
});

app.delete('/expenses/:id', async (req, res) => {
    await Expense.findByIdAndDelete(req.params.id);
    res.json({ message: 'Expense deleted' });
});

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));