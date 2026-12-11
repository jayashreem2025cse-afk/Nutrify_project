const express=require('express')
const router=express.Router()

const {Foods,Search,AddNewFood}=require('../controllers/foodControllers')

const{middleware,adminMiddleware}=require('../middlewares/Authmiddleware')

//apply routes
router.get("/foods",middleware,Foods) //when user go to that endpoint do the Foods fn..later add middleware in center
router.get("/foods/:name",middleware,Search)
router.post("/addNewfood",middleware,adminMiddleware,AddNewFood)

module.exports=router;