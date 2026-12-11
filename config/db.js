const mongoose=require('mongoose');

const connectdb=async()=>{
    try{
        let  data=await mongoose.connect(process.env.MONGO_URI)
        console.log("connected to Database")
    }
    catch(err){
        console.log(err,"failed to connect with Mongodb")
    }
}

module.exports=connectdb; //exporting the variable