const mongoose=require('mongoose');
let userSchema=mongoose.Schema({
    name:{
        type:String,
        required:[true,"name is required"],
        minlength:[3,"atleast 3 character needed in name"]
    },
    Age:{
        type:Number,
        required:[true,"age is required"],
        min:[16,"age should be atleast 16"]
    },
    email:{
        type:String,
        unique:[true,"email already registered"],
        required:[true,"please pass email"]
    },
    password:{
        type:String,
        required:[true,"password is required"],
        minlength:[8,"min 8 character required"]
    },
    height:{
        type:Number,
        required:[true,"height field is mandatory"]
    },
    weight:{
        type:Number,
        required:[true,"weight field is manadatory"]
    },
    role:{
        type:String,
        required:[true,"role field is mandatory"],
        enum:["user","admin"]
    }


},{timestamps:true})

let userModel=mongoose.model("users",userSchema);

module.exports=userModel;