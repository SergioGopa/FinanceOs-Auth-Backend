require('dotenv').config()
const express =  require('express');
const cors = require('cors');


//Db Config
const {dbConnection} = require('./database/config')

// Express app (web server)
const app = express();

//DB
dbConnection();


//Middlewares
app.use(cors());
app.use(express.json());

//Routes
app.use('/api/auth',require('./routes/auth.js'));

const PORT = process.env.PORT || 3000;

//Start Server
app.listen(PORT, ()=>{
  console.log(`Auth server running on port ${PORT}`)
})
