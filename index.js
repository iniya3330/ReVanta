const express=require('express')
const mongoose=require('mongoose')
const bcrypt=require('bcrypt')
const jwt=require('jsonwebtoken')
const usermodel=require('./Schemas/Userschema')
const repairmodel = require('./Schemas/repairSchema')
const quatationmodel=require('./Schemas/quatationSchema')
const feedbackmodel=require('./Schemas/feedbackSchema')
require('dotenv').config()
const helmet=require('helmet')
const range=require('express-rate-limit')


//server creation
const app=express();

//input from user
app.use(express.json()) 
app.use(helmet())

//ratelimit
const ratelimit=range.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"Please Try After 5 Minutes"
})
app.use("/login",ratelimit)
app.use("/register",ratelimit)

//middleware
function middleware(req,res,next){
    let auth=req.headers.authorization;
    if(!auth){
        res.status(401).send({"Mesaage":"Unauthorized"})
    }
    else{
        let token=auth.split(" ")[1];
        if(!token){
             res.status(401).send({"Mesaage":"Unauthorized"})
        }
        else{
            jwt.verify(token,process.env.secret_Key,(err,success)=>{
                if(success){
                    next()
                }
                else{
                    res.status(401).send({"Mesaage":"Invalid Token"})
                }
        })
    }

    }}

//Register Endpoint
app.post('/register',(req,res)=>{
    let usercred=req.body;
    try{
        bcrypt.hash(usercred.password,10,async(err,hpass)=>{
            if(!err){
                usercred.password=hpass;
                let data= await usermodel.create(usercred)
                res.status(201).send({"Message":"User created successfully"})
            }
        })

    }catch(err){
        console.log(err);
    }
})

//Login Endpoint
app.post('/login',async(req,res)=>{
    let usercred=req.body;
    try{
        let data=await usermodel.findOne({email:usercred.email})
        if(!data){
             res.send({"Message":"User not found"});
        }
        else{
            bcrypt.compare(usercred.password,data.password,(err,success)=>{
                if(success){
                    jwt.sign(usercred.email,process.env.secret_Key,(err,token)=>{
                        if(token){
                            res.send({"Message":"Login successfull","token":token})
                        }
                        
                    })
                }
                else{
                    res.send({"Message":"Invalid credentials"})
                }
            })
        }

    }
    catch(err){
        console.log(err);
    }
})
 
//get endpoint for repairs
//admin view all repair requests
app.get('/repairs',middleware,async(req,res)=>{
    try{
        let data=await repairmodel.find();

        if(!data){
            res.send({"Message":"No Repairs Found"})
        }
        else{
            res.send(data)
        }
    }
    catch(err){
        res.status(500).send({"Message":"Server Failed To Load"})
        console.log(err);
    }
})

//post endpoints for repairs
app.post('/repair',middleware,async(req,res)=>{
    let repaircred=req.body;
    try{
        let data= await repairmodel.create(repaircred)
        if(data){
        res.status(201).send({"Message":"Request Submitted"})
        }
        else{
            res.status(400).send({"Message":"Request Not Submitted"})
        }
    }
      catch(err){
                res.status(500).send({"Message":"Server Failed To load"})
                console.log(err);

    }
})

app.get('/repair/:id',middleware,async(req,res)=>{
    let repairid=req.params.id;
    try{
        let data= await repairmodel.find({_id:repairid})
        if(!data){
            res.send({"Message":"Item Not Found"})
        }
        else{
            res.send(data)
        }

    }
    catch(err){
        res.status(500).send({"Message":"Server Failed To load"})
    }
})

//admin update repair status 
//admin update repair status
app.put('/status/:id',middleware,async(req,res)=>{
    let repairid=req.params.id;
    let statusdata=req.body;

    try{
        let data=await repairmodel.findByIdAndUpdate(
     repairid,
            {status:statusdata.status},
            {new:true}
        );

        if(!data){
            res.send({"Message":"Repair Not Found"})
        }
        else{
            res.send({"Message":"Status Updated Successfully"})
        }
    }
    catch(err){
        res.status(500).send({"Message":"Server Failed To Load"})
        console.log(err);
    }
})

//

//profile 
app.get('/profile',middleware,async(req,res)=>{ 
    let usercred=req.body;
    try{
        let data=await usermodel.find()
        res.send(data);
    }
    catch(err){
                res.status(500).send({"Message":"Server Failed To load"})
                console.log(err);

    }
})

//profile with /id
app.get('/profile/:id',middleware,async(req,res)=>{
    let userid=req.params.id;
    try{
        let data= await usermodel.findOne({_id:userid})
        if(!data){
            res.send({"Message":"User Not Found"})
        }
        else{
            res.send(data);
        }
    }
    catch(err){
                res.status(500).send({"Message":"Server Failed To load"})
                console.log(err);

    }
})

//PUT method for profile
app.put('/profile', middleware,async (req, res) => {
    try {
        let userData = req.body;

        let data = await usermodel.findByIdAndUpdate(
            userData.id,
            {
                name: userData.name,
                email: userData.email,
                phone: userData.phone,
                address: userData.address,
            },
            { new: true }
        );
        if (!data) {
            return res.send({ "Message": "User not found" });
        }
        res.send({
            "Message": "Profile updated successfully",
            "User": data
        });
    }
    catch (err) {
        res.status(500).send({ "Message": "Server error" });
        console.log(err)
    }
});

//Quatation
//admin post quatation
app.post("/quotation/:id",middleware, async(req,res)=>{
    let repairid = req.params.id;
    let quotationdata = req.body;

    try{
        let data = await quotationmodel.create({
            repairId: repairid,
            customerId: quotationdata.customerId,
            estimatedCost: quotationdata.estimatedCost,
            partsCost: quotationdata.partsCost,
            laborCost: quotationdata.laborCost,
            description: quotationdata.description,
            estimatedDays: quotationdata.estimatedDays
        });

        res.status(201).send({"Message":"Quotation Created Successfully"});
    }
    catch(err){
        res.status(500).send({"Message":"Server Failed To Load"});
        console.log(err);
    }
})

//customer get it
app.get("/quotation/:id",middleware, async(req,res)=>{
    let repairid = req.params.id;

    try{
        let data = await quotationmodel.findOne({repairId:repairid});

        if(!data){
            res.status(404).send({"Message":"Quotation Not Found"});
        }
        else{
            res.send(data);
        }
    }
    catch(err){
        res.status(500).send({"Message":"Server Failed To Load"});
    }
})

//admin updates
app.put("/quotation/:id",middleware, async(req,res)=>{
    let repairid = req.params.id;
    let quotationdata = req.body;

    try{
        let data = await quotationmodel.findOneAndUpdate(
            {repairId:repairid},
            quotationdata,
            {new:true}
        );

        if(!data){
            res.status(404).send({"Message":"Quotation Not Found"});
        }
        else{
            res.send({"Message":"Quotation Updated Successfully"});
        }
    }
    catch(err){
        res.status(500).send({"Message":"Server Failed To Load"});
    }
})

//customer approve the quatation
app.put("/approve/:id", middleware,async(req,res)=>{
    let repairid = req.params.id;

    try{
        let data = await quotationmodel.findOneAndUpdate(
            {repairId:repairid},
            {approvalStatus:"Approved"},
            {new:true}
        );

        if(!data){
            res.status(404).send({"Message":"Quotation Not Found"});
        }
        else{
            res.send({"Message":"Quotation Approved Successfully"});
        }
    }
    catch(err){
        res.status(500).send({"Message":"Server Failed To Load"});
    }
})

//fedback
//customer post feedback
app.post("/feedback/:id", middleware,async(req,res)=>{
    let repairid = req.params.id;
    let feedbackdata = req.body;

    try{
        let data = await feedbackmodel.create({
            repairId: repairid,
            customerId: feedbackdata.customerId,
            rating: feedbackdata.rating,
            comments: feedbackdata.comments,
            serviceQuality: feedbackdata.serviceQuality
        });

        res.status(201).send({"Message":"Feedback Submitted Successfully"});
    }
    catch(err){
        res.status(500).send({"Message":"Server Failed To Load"});
        console.log(err);
    }
})

//admin get it
app.get("/feedback",middleware, async(req,res)=>{
    try{
        let data = await feedbackmodel.find();

        res.send(data);
    }
    catch(err){
        res.status(500).send({"Message":"Server Failed To Load"});
    }
})

//admin view all customers
app.get('/users', middleware,async(req,res)=>{
    try{
        let data = await usermodel.find({role:"User"});

        res.send(data);
    }
    catch(err){
        res.status(500).send({"Message":"Server Failed To Load"});
    }
})

//view specific customer
app.get('/users/:id',middleware, async(req,res)=>{
    let userid = req.params.id;

    try{
        let data = await usermodel.findOne({_id:userid});

        if(!data){
            res.send({"Message":"User Not Found"});
        }
        else{
            res.send(data);
        }
    }
    catch(err){
        res.status(500).send({"Message":"Server Failed To Load"});
    }
})
//connecting to the DB
mongoose.connect(process.env.MONGO_URL)
.then(()=>{console.log("DB is connected")})
.catch((err)=>{console.log(err)})

//Assining port
app.listen(process.env.port,()=>{
    console.log("server is runnning on the port 4000");
})
