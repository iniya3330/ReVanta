const mongoose=require('mongoose')
let userschema=mongoose.Schema({
    name:{
        type:String,
        required:[true,"Name is Required"],
        minlength:[3,"Atleast 3 char must be entered"]
    },
    email:{
        type:String,
        unique:[true,"Email is Required"],
        minlength:[3,"Atleast 3 char must be entered"]
         },
    password:{
        type:String,
        required:[true,"Password is Required"],
        minlength:[8,"Atleast 8 char must be entered"]
    }  ,
    phone:{
          type:Number,
          required:[true,"PhoneNumber is Required"], 
          min:[10,"Min 10 number should be entered"]         
    }   ,
    address:{
        type:String,
        required:[true, "Address Is Required"]
    },
    role:{
         type:String,
        enum:["User","Admin"],
        required:[true,"Enter Your Role"]
    }

},{timeStamps:true})

let usermodel=mongoose.model("Users",userschema)

module.exports=usermodel;