const trackModel=require('../models/trackSchema')

const addFoodTrack=async(req,res)=>{
    let userData=req.body;
    try{
        let data=await trackModel.create(userData);
        res.status(201).send({"message":"food item added to your track"})
    }
    catch(err){
        res.status(500).send({"message":"server failed to load"})
        console.log(err)
    }
}

const myTrack=async(req,res)=>{  //id is from user collection..userId from track collection
   let id=req.params.id;
   try{
    let data=await trackModel.find({userId:id})
    res.status(200).send(data)
   }
   catch(err){
    res.status(500).send({"message":"server failed to load"})
    console.log(err)
   }
}

const myTrackDate=async(req,res)=>{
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
    
}

module.exports={addFoodTrack,myTrack,myTrackDate}
