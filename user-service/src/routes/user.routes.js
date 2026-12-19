const { Router } = require('express');
const { getUserContext } = require('../middlewares/getUserContext.middleware');
const { getUserProfile, updateUserProfile, deleteUserProfile } = require('../controllers/user.controller');



const userRouter = Router();
userRouter.use(getUserContext)


userRouter.get('/profile', getUserProfile);
userRouter.put('/profile', updateUserProfile);
userRouter.delete('/profile', deleteUserProfile);


module.exports = userRouter