const express = require('express');
const app = express();
const path = require('path');
const cookieParser = require('cookie-parser');
const userModel = require('./models/user');
const todoModel= require('./models/todos');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');    

app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname,"public")))
app.use(cookieParser())

app.get('/', (req, res) => {
    res.render('index');
});

app.get('/profile',Isloggedin,async (req, res) => {
    let user = await userModel.findOne({email: req.user.email}).populate('todos');
    console.log(user);
    res.render('profile',{user});
});
app.get('/login', (req, res) => {
    res.render('login');
});

app.get("/logout", (req,res)=>{ 
    res.cookie('token', '');
    res.redirect('/login');
})

app.get('/delete/:id', async (req, res) =>{
     let todo= await todoModel.findOneAndDelete({_id : req.params.id}); 
        res.redirect('/profile');
})
app.get("/edit/:id", async (req, res) =>{
    let todo = await todoModel.findOne({_id: req.params.id});
    res.render("edit",{todo});
})

app.post("/update/:id", async (req,res)=>{
    let {content}=req.body

let todo= await todoModel.findOneAndUpdate({_id : req.params.id}, {content:content});
    res.redirect('/profile');})

app.post("/post",Isloggedin,async (req,res)=>{
    let user = await userModel.findOne({email: req.user.email}).populate('todos');
    let {content}=req.body;
    let todo = await todoModel.create({
        userId: req.user.userid,
        content
    })
    user.todos.push(todo._id);
    await user.save();
    res.redirect('/profile');
})

app.post("/login", async (req,res)=>{
    let { email, password } = req.body;
    let user = await userModel.findOne({email})
    if(!user) return res.status(400).send("User not found");
    bcrypt.compare(password, user.password, (err, result) => {
        if(result){
            let token = jwt.sign({email, userid : user._id},"secretkey");
            res.cookie('token', token);   
            res.redirect('/profile');
        }
    })
})

app.post("/register", async (req,res)=>{
  let { name, email, password } = req.body;
  let user = await userModel.findOne({email})

  if(user) return res.status(400).send("User already exists");

  bcrypt.genSalt(10, (err, salt) => {   
     bcrypt.hash(password, salt, async (err, hash) => {
        let user = await userModel.create({name, email, password: hash});
        let token = jwt.sign({email, userid : user._id}, 'secretkey');
        res.cookie('token', token);   
        res.redirect('/profile');
     })
  })
})

function Isloggedin(req,res,next){
    if(req.cookies.token==""){ res.redirect("/login")}

    else {
        let data= jwt.verify(req.cookies.token, 'secretkey');
        req.user = data;
    }
    next();
}
app.listen(3000, () => {   
    console.log('Server is running on http://localhost:3000');
 })