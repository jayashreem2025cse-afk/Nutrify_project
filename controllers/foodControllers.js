const foodModel=require('../models/foodSchema')

const Foods = async(req,res)=>{  
    try{
        let data = await foodModel.find()
        res.send(data)
    }
    catch(err)
    {
        console.log(err)
    }
}

const Search=async(req,res)=>{
   let userFood=req.params.name
   try{
    let data= await foodModel.find({name:{$regex:userFood,$options:'i'}}) //shows matching results if chicken give all data with name chicken is displayed
    if(!data){
        res.status(404).send({"message":"food item not found"})
    }
    else{
        res.status(200).send(data)
    }
   }
   catch(err){  //catch handles server error
      res.status(500).send({"message":"server failed to load"}) //500-server failed to connect
      console.log(err)
   }
}

let AddNewFood=async(req,res)=>{ //without middleware we cant use authmiddleware 
    let userData=req.body;
    try{
        let data=await foodModel.create(userData);
        res.status(201).send({"message":"new dish added"})
    }
    catch(err){
        res.status(500).send({"message":"server failed to load"})
        console.log(err)
    }
}


module.exports={Foods,Search,AddNewFood}