const mongoose = require('mongoose');

const dbConnection = async()=>{
    try {
        await mongoose.connect(process.env.DB_CNN,{
            dbName:process.env.DB_NAME,
        });
        console.log('DB Online')
    } catch (error) {
        console.log(error);
        throw new Error('Error in database - Contact an Admin');
    }
}

module.exports = {
    dbConnection
}