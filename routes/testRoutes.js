//  here we are creating routers for test purpose , we are working with respect to mvc pattern
const express = require('express')
const { testUserController } = require('../controllers/testController')
// router object

const router = express.Router()
// we can create numerous routers of the applicaton for eample GET,POST, DELETE, etc
 router.get('/test-User' , testUserController)




// export
module.exports = router