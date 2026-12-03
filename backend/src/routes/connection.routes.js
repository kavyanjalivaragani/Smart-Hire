const express=require('express'); const router=express.Router();
const {protect}=require('../middlewares/auth.middleware');
const {discoverPeople,sendRequest,getMyConnections,respondRequest}=require('../controllers/connection.controller');
router.use(protect);
router.get('/discover',discoverPeople);
router.get('/',getMyConnections);
router.post('/request',sendRequest);
router.put('/:id/respond',respondRequest);
module.exports=router;
