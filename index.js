const express=require('express');
const mongoose=require('mongoose');
const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');
const userModel=require('./Schema/userSchema');
const foodModel=require('./Schema/foodSchema'); //accessing user defined module
const trackModel=require('./Schema/trackSchema');
require('dotenv').config(); //no need to save inside variable as it have onlu one function
const helmet=require('helmet')
const limiter=require('express-rate-limit')
const cors=require('cors')



//creating a server

const app=express(); //fn in express module to create a server
app.use(express.json());
app.use(helmet())
app.use(cors()) //cors layer will be removed..evry request is accepted
const rateLimit=limiter.rateLimit({  //limiter is required for login nd register mainly
    windowMs:5*60*1000, // 5 minutes
    limit:5,
    message:"please try after 5 min"
})

app.use("/login",rateLimit)
app.use("/register",rateLimit)



//middleware
function middleware(req,res,next){
      let auth=req.headers.authorization;  //is user giveing authorization header or not
      if(!auth){
        res.status(401).send({"message":"Unauthorized user"})  //status code 401 for unauthorized user
      }
      else{ //for sending token
         let token=auth.split(" ")[1]; //for getting only token
       if(!token){ //if token not passed
        res.status(401).send({"message":"Unauthorized user"})
       }
       else{
        jwt.verify(token,process.env.secret_key,(err,success)=>{
            if(success){
                req.user=success; //req.user give all info given in payload
                console.log(success)
                next()
            }
            else{
                res.status(401).send({"message":"invalid token"})
            }
        })
       }
      }
}

//auth middleware
function AuthMiddleware(req,res,next){
    if(req.user.role !="admin"){
        res.status(401).send("only admins are allowed")
    }
    else{
        next() //middleware goes to callback function
    }
}

//register endpoint
app.post('/register',(req,res)=>{
   let userCred=req.body;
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
   
})





//login end point
app.post("/login",async(req,res)=>{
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
})
//food endpoint
app.get("/foods",middleware,async(req,res)=>{  //alwasy place middleware bw route nd callback
    try{
        let data = await foodModel.find()
        res.send(data)
    }
    catch(err)
    {
        console.log(err)
    }
})
//searching a specific food item
app.get("/foods/:name",middleware,async(req,res)=>{
   let userFood=req.params.name
   try{
    let data= await foodModel.find({name:{$regex:userFood,$options:'i'}}) //shows matching results if chicken give all data with name chicken is displayed
    if(!data){
        res.send(404).send({"message":"food item not found"})
    }
    else{
        res.status(200).send(data)
    }
   }
   catch(err){  //catch handles server error
      res.status(500).send({"message":"server failed to load"}) //500-server failed to connect
      console.log(err)
   }
})

//user adding food data into track
app.post("/addfoodTrack",middleware,async(req,res)=>{
    let userData=req.body;
    try{
        let data=await trackModel.create(userData);
        res.status(201).send({"message":"food item added to your track"})
    }
    catch(err){
        res.status(500).send({"message":"server failed to load"})
        console.log(err)
    }
})

//tracking my food that i have eaten
app.get("/mytrack/:id",middleware,async(req,res)=>{  //id is from user collection..userId from track collection
   let id=req.params.id;
   try{
    let data=await trackModel.find({userId:id})
    res.status(200).send(data)
   }
   catch(err){
    res.status(500).send({"message":"server failed to load"})
    console.log(err)
   }
})
//tracking my food that i have eaten in a particular date
app.get("/mytrack/:id/:date",middleware,async(req,res)=>{
    let id=req.params.id;
    let userDate=new Date(req.params.date);
    let stringDate=userDate.getDate()+"/"+(userDate.getMonth()+1)+"/"+userDate.getFullYear()  //coverting date to string
  
     try{
        let data=await trackModel.find({userId:id,date:stringDate}).populate('userId').populate('foodId')
        res.send(data)
     }
     catch(err){
     res.status(500).send({"message":"server failed to load"})
     console.log(err)
    }
    
})
//users endpoint
app.get("/users",middleware,AuthMiddleware,async(req,res)=>{
    try{
        let data= await userModel.find()
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"server failed to load"})
        console.log(err)
    }
})
//addfood endpoint
app.post("/addnewfood",middleware,AuthMiddleware,async(req,res)=>{ //without middleware we cant use authmiddleware 
    let userData=req.body;
    try{
        let data=await foodModel.create(userData);
        res.status(201).send({"message":"new dish added"})
    }
    catch(err){
        res.status(500).send({"message":"server failed to load"})
        console.log(err)
    }
})

//connecting to db
mongoose.connect(process.env.MONGO_URI)
.then(()=>console.log("connected to database"))
.catch((err)=>console.log(err))


//assigning port number
app.listen(process.env.port,()=>{
    console.log("server is running on port 3001")
    
})

