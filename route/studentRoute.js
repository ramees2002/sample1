const express = require("express");
const router = express.Router();
const Student = require("../Models/studentSchema");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken")


router.post('/register', async (req, res) => {

  try {
    
  
    const { userName, age, email, password } = req.body;
console.log(userName,age,email,password)

    if (!userName || !age || !email || !password) {
      return res.status(400).json({
        message: 'Validation error',
        error: 'All fields (userName age, email, password) are required.'
      });
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

   
   
    const student = new Student({ userName, age, email, password: hashedPassword });

    await student.save();

    res.status(200).json({ message: 'Student registered successfully', student });
  } catch (error) {
    res.status(400).json({ message: 'Error registering student', error: error.message });
  }
});
router.post('/login', async (req,res) =>{
  try{
    const {userName,password} = req.body;

    if(!userName  || !password){
      return res.status(400).json({
        message:'validation error',
         error:'username and password are required'
      });
    }
    const student =await Student.findOne({userName});
    if(!student){
      return res.status(400).json({message:'invalid username or password'});
    }
    const ismatch=await bcrypt.compare(password,student.password);
    if(!ismatch){
      return res.status(400).json({message:'invalid username or password;'})
    }
    const token= jwt.sign({id: student._id}, "confidential", {expiresIn:'12h'});

    res.status(200).json({message:'login successful', token});
  } catch (error) {
    res.status(500).json({message:'error logging in', error:error.message});
  }
});

router.put('/update/:userName',async(req, res)=>{
  try{
    const{userName}=req.params;
    const{email,age,password}=req.body;

    if(!userName){
      return res.status(400).json({
       message:'validation error',
       error:'username parameter is required'

      });
   }
 
 const updatedFields={};
 if(email) updatedFields.email=email;
 if(age) updatedFields.age=age;
 if(password){
  const saltrounds =10;
  const hashedPassword=await bcrypt.hash(password,saltrounds);
  updatedFields.password=hashedPassword;
 }
 const updatedstudent=await Student.findOneAndUpdate(
  {userName},
  updatedFields,
 );
 if(!updatedstudent){
  return req.status(404).json({message:'student not found'});

 }
 res.status(200).json({message:'student updated succesfully',student:updatedstudent});
}catch(error){
  res.status(400).json({message:'error updating student',error:error.message});
}


});

router.get('/details/:userName',async (req,res)=>{
  try{
    const{userName} =req.params;

    const student = await Student.findOne({userName});
    if(!student){
      return res.status(404).json({message:'student not found'});
    }
    res.status(200).json({message:'student details retrived successfully',student});
  }catch(error){
     res.status(400).json({message:'error retriving student details',error:error.message});
  }
});


router.get('/all',async (req,res)=>{
  try{
    const students= await Student.find({});

    res.status(200).json({message:'all students retrived successsfully',students});
  } catch (error){
    res.status(500).json({message:'Error retriving students', error: error.message});
  }
});

router.delete('/delete/:userName', async(req,res)=>{
  try{
    const{userName} = req.params;

    const deletedstudent = await Student.findOneAndDelete({userName});

    if(!deletedstudent){
      return res.status(404).json({message:"student not found"});
    }

    res.status(200).json({message:'student deleted successfully'});

  } catch(error){
    res.status(400).json({message:'error deleting student',error:error.message});
  }
});


router.delete('/delete-all',async(req,res)=>{
  try{
    await Student.deleteMany({});

    res.status(200).json({message:'all students deleted successfully'});
  }
  catch(error){
res.status(500).json({message: 'error deleting students',error:error.message});
  }
});





module.exports = router;