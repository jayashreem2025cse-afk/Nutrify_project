const limiter=require('express-rate-limit')

const rateLimit=limiter.rateLimit({  //limiter is required for login nd register mainly
    windowMs:5*60*1000, // 5 minutes
    limit:5,
    message:"please try after 5 min"
})

module.exports=rateLimit;