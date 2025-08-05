const cookieParser = require('cookie-parser');
const express = require('express');
const app = express();
const userModel = require('./models/user');
const bcrypt = require('bcrypt');
const Path = require('path');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');

mongoose.connect(process.env.MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
})
.then(() => console.log("MongoDB connected"))
.catch(err => console.error("MongoDB connection error:", err));

app.set('view engine', 'ejs');
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(Path.join(__dirname, 'public')));
app.use(cookieParser());


// Main navigation routes
app.get('/', (req, res) => {
    res.render('index', { error: undefined });  // index.ejs should contain your form
});

// POST route to create account
app.post('/create', async (req, res) => {
    try {
        const { username, email, password, age } = req.body;

        // Check if user already exists
        const existingUser = await userModel.findOne({ email });
        if (existingUser) {
            return res.render('index', { error: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hash = await bcrypt.hash(password, salt);

        // Create user
        const createdUser = await userModel.create({
            username,
            email,
            password: hash,
            age
        });

        // Create JWT token
        const token = jwt.sign({ email }, "shhhhhhhhhhhh", { expiresIn: '1h' });
        res.cookie('token', token, { httpOnly: true });

        // Render success page
        res.render('first', { user: createdUser }); // `first.ejs` will show success
    } catch (err) {
        console.error(err);
        res.status(500).render('index', { error: 'Error creating user' });
    }
});


app.get('/login', (req, res) => res.render('login'));

app.post("/login", async function (req, res) {
    try {
        const { email, password } = req.body;
        if (!email || !password) return res.status(400).send("Email and password required");

        const user = await userModel.findOne({ email });
        if (!user) return res.status(401).send("User not found");

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).send("Invalid password");

        // Optional: Set a token cookie
        const token = jwt.sign({ email }, "shhhhhhhhhhhhh");
        res.cookie('token', token);

        res.render('first');
    } catch (err) {
        res.status(500).send("Server error during login");
    }
});

app.get('/home', (req, res) => res.render('first'));
app.get('/cart', (req, res) => res.render('cart'));
app.get('/admin', (req, res) => res.render('admin'));
app.get('/edit', (req, res) => res.render('edit'));
app.get('/products', (req, res) => res.render('product'))



app.listen(3000)