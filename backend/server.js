const express = require('express'); //importing express, used to create server or app
const bodyParser = require('body-parser'); //importing body-parser, 
const cors = require('cors'); //importing cors library

const authRoutes = require('./routes/auth'); //importing authorization route
const plannerRoutes = require('./routes/planner');  //importing planner route
const progressRoutes = require('./routes/progress'); //importing progress route
const resourceRoutes = require('./routes/resources'); //importing resources route
const profileRoutes = require('./routes/profile'); //importing profile route

const app = express(); //creating app using express package

// Enable CORS with custom headers
app.use(cors());  //the app is using cors
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept");
    res.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    next();
});

// Middleware to parse JSON bodies
app.use(bodyParser.json());

// Using route files
app.use('/auth', authRoutes); 
app.use('/planner', plannerRoutes);
app.use('/progress', progressRoutes);
app.use('/resources', resourceRoutes);
app.use('/profile', profileRoutes);

const PORT = 5000; //port number
app.listen(PORT, () => console.log(`Server running on port ${PORT}`)); //when the server is turned on the server running message is shown
