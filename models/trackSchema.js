//1.
const mongoose = require('mongoose');
//2.
let trackschema = mongoose.Schema({
    userId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "users",
        required: [true,"user ID is mandatory"]
    },
    foodId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : "foods",
        required : [true,"FoodId is mandatory"]
    },
    date:{
        type:String,
        default:new Date().toLocaleDateString() //as default is there..no need for required
    },
    quantity:{
        type:Number,
        required:[true,"Quantity is mandatory"]
    }

},{timestamps:true})

let trackModel=mongoose.model("tracks",trackschema)
module.exports=trackModel;