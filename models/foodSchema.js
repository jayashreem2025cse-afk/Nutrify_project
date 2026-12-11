const mongoose=require('mongoose')
let foodSchema=mongoose.Schema({
    name:{
        type:String,
        required:[true,"name is required"],
        minlength:[3,"Atleast 3 char needed"]
    },
    category:{
        type:String,
        required:[true,"category is required"],
        enum:["Fruits","Vegetables","Indian Dishes","Grains","Nuts","Protein","Dairy"]
    },
    image:{
        type:String,
        required:[true,"image is required"]
    },
    servingSize:{
        type:Number,
        required:[true,"serving size is required"],
        default:100
    },
    servingUnit:{
        type:String,
        required:[true,"serving unit is required"],
        default:"g"
    },
    calories:{
       type:Number,
       required:[true,"calories is required"]
    },
    protein:{
       type:Number,
       required:[true,"protein is required"]
    },
    carbs:{
       type:Number,
       required:[true,"carbs is required"]
    },
    fats:{
       type:Number,
       required:[true,"fats is required"]
    },
    fiber:{
       type:Number,
       required:[true,"fiber is required"]
    },
    sugar:{
       type:Number,
       required:[true,"sugar is required"]
    },
    saturatedFat:{
       type:Number,
       required:[true,"saturated fats is required"]
    },
    cholesterol:{
       type:Number,
       required:[true,"cholestrol is required"]
    },
    sodium:{
       type:Number,
       required:[true,"sodium is required"]
    },
    potassium:{
       type:Number,
       required:[true,"potassium is required"]
    },
    vitaminC:{
       type:Number,
       required:[true,"vitaminC is required"]
    },
    calcium:{
       type:Number,
       required:[true,"calcium is required"]
    },
    iron:{
       type:Number,
       required:[true,"iron is required"]
    },
    foodType:{
        type:String,
        required:[true,"food type is required"],
        enum:["Vegetarian","Non-Vegetarian"]
    }
   

},{timestamps:true})

let foodModel=mongoose.model("foods",foodSchema);

module.exports=foodModel;