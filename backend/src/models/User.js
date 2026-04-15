import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

  name:{
    type:String,
    required:true
  },

  email:{
    type:String,
    required:true,
    unique:true
  },

  password:{
    type:String,
    required:true
  },

  mobile:{
    type:String,
    unique:true
  },

  role:{
    type:String,
    enum:["student","assistant","admin"],
    default:"student"
  },

  branch:{
    type:String
  },

  approved:{
    type:Boolean,
    default:false
  }

},{timestamps:true});

const User = mongoose.model("User",userSchema);

export default User;