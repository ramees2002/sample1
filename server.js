const express =require('express');
const app=express();
const mongoose=require("mongoose");
const student = require("./route/studentRoute")
const port=4000;
require("dotenv").config();

app.use(express.json());
mongoose.connect(process.env.CONNECTION)
.then(()=> console.log("connected to DB"))
.catch((error) => console.error("error connecting DB",error));
app.use("/student",student)

app.listen(port,()=>{
console.log(`server is running at http://localhost:${port}`);
});