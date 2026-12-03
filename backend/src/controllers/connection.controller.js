const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const CandidateProfile = require('../models/CandidateProfile');
const Connection = require('../models/Connection');
const Notification = require('../models/Notification');
const { success, failure } = require('../utils/apiResponse');

const discoverPeople = asyncHandler(async (req,res) => {
  const filter = { _id: { $ne: req.user._id }, isActive: true, role: { $in: ['candidate','recruiter'] } };
  if (req.query.role && ['candidate','recruiter'].includes(req.query.role)) filter.role = req.query.role;
  if (req.query.q) filter.$or = [{name:{$regex:req.query.q,$options:'i'}},{email:{$regex:req.query.q,$options:'i'}}];
  const people = await User.find(filter).select('name email role organization').limit(30);
  const profiles = await CandidateProfile.find({user:{$in:people.map(p=>p._id)}}).select('user fullName careerGoal skills yearsOfExperience');
  const map = new Map(profiles.map(p=>[String(p.user),p]));
  const ids=people.map(p=>p._id);
  const connections=await Connection.find({$or:[{requester:req.user._id,recipient:{$in:ids}},{recipient:req.user._id,requester:{$in:ids}}]});
  const statusMap=new Map(connections.map(c=>[String(c.requester)===String(req.user._id)?String(c.recipient):String(c.requester),{status:c.status, mine:String(c.requester)===String(req.user._id)}]));
  return success(res,200,'People discovered',people.map(p=>({id:p._id,name:p.name,email:p.email,role:p.role,profile:map.get(String(p._id))||null,connection:statusMap.get(String(p._id))||null})));
});
const sendRequest=asyncHandler(async(req,res)=>{
 const recipient=await User.findOne({_id:req.body.userId,isActive:true});
 if(!recipient||String(recipient._id)===String(req.user._id)) return failure(res,404,'User not found');
 const existing=await Connection.findOne({$or:[{requester:req.user._id,recipient:recipient._id},{requester:recipient._id,recipient:req.user._id}]});
 if(existing) return failure(res,409,'A connection request or connection already exists');
 const connection=await Connection.create({requester:req.user._id,recipient:recipient._id});
 await Notification.create({user:recipient._id,type:'connection_request',message:`${req.user.name} sent you a connection request`,link:'/network'});
 return success(res,201,'Connection request sent',connection);
});
const getMyConnections=asyncHandler(async(req,res)=>{
 const rows=await Connection.find({$or:[{requester:req.user._id},{recipient:req.user._id}]}).populate('requester','name email role').populate('recipient','name email role').sort({updatedAt:-1});
 return success(res,200,'Connections fetched',rows);
});
const respondRequest=asyncHandler(async(req,res)=>{
 const {action}=req.body; if(!['accept','decline'].includes(action)) return failure(res,400,'Action must be accept or decline');
 const c=await Connection.findOne({_id:req.params.id,recipient:req.user._id,status:'pending'});
 if(!c) return failure(res,404,'Pending request not found');
 c.status=action==='accept'?'accepted':'declined'; await c.save();
 if(action==='accept') await Notification.create({user:c.requester,type:'connection_accepted',message:`${req.user.name} accepted your connection request`,link:'/network'});
 return success(res,200,'Connection updated',c);
});
module.exports={discoverPeople,sendRequest,getMyConnections,respondRequest};
