const express=require('express')
const router=express.Router()

const{Login,Register}=require('../controllers/userControllers');
const rateLimit=require('../middlewares/rateLimiter')
router.post("/login",rateLimit,Login) //whenever u acces url it will take u to Login function // adding rateLimit
router.post("/regsiter",rateLimit,Register)

module.exports=router;