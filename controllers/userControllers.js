const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');
const userModel=require('../models/userSchema');


const Register=(req,res)=>{
   let userCred=req.body;
   userCred.role = "user";
   try{
      bcrypt.hash(userCred.password,10,async(err,hpass)=>{
        if(hpass){
            userCred.password=hpass;
             let data= await userModel.create(userCred)  //make task async
             res.status(201).send({"message":"user created successfully"})
        }
      })
   }
   catch(err){
      console.log(err)
   }
   
}

//
const Login=async(req,res)=>{
     let userCred=req.body;
     try{
        let data=await userModel.findOne({email:userCred.email})
        if(!data){
            res.send({"message":"user not found"})
        }
        else{
            bcrypt.compare(userCred.password,data.password,(err,success)=>{
                if(success){
                    jwt.sign({id:data._id,role:data.role,email:data.email},process.env.secret_key,(err,token)=>{
                        if(token){
                            res.send({"message":"user login success","Token":token})
                        }
                        else{
                            res.send({"message":"Token not genrated"})
                        }
                        
                    })
                }
            })
        }
     }
    catch(err){
        console.log(err)
    }
}

module.exports={Login,Register}