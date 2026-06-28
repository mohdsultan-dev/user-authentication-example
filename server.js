/*let express=require('express');
let bcrypt=require('bcrypt');
let mongoose=require('mongoose');
let cookieParser=require('cookie-parser');
let jwt=require('jsonwebtoken');


let app=express()
    app.set('view engine','ejs')

    mongoose.connect('mongodb://localhost:27017/login_jwt')
    .then(()=>console.log('database connected'))
    .catch((err)=>console.log('database error:'+err))

    let loginSchema=mongoose.Schema({
        email:{type:String,unique:true,required:true},
        pass:String,
        role:{type:String,enum:["admin","student"],default:"student"}
    })
    const Login = new mongoose.model("Login", loginSchema);

    app.use(express.urlencoded({extended:true}));

    app.use(cookieParser());

    let isLoggedIn=(req,res,next)=>{
        try{
            let token=req.cookies.token;
            if(!token)
                return res.render('login',{message:'plz login first to continue'})
            let decoded=jwt.verify(token,"mySecretKey")
            if(!decoded)
                return res.render('login',{message:'invalid token'})

            req.user=decoded;
            next();
 }        catch(err){
            res.send(err)
            }
        }
    
    app.post('/signup',async(req,res)=>{
        try{
            let{email,pass}=req.body;
            pass=await bcrypt.hash(pass,10)
            let login=await Login.create({email,pass})

            if(login)
                res.send('user registered')

        }catch(err){
            if(err.code===11000)
                res.send('user already exists')
            console.log(err)

        }
    })

    app.get('/signin',(req,res)=>res.render('login',{message:''}))
    app.get('/signup',(req,res)=>res.render('signup',{message:''}))

    app.post('/signin',async(req,res)=>{
        let{email,pass}=req.body;
        let login=await Login.findOne({email})
        if(!login)
            return res.send('user not found')

        let match=await bcrypt.compare(pass,login.pass)
        if(!match)
            return res.send('incorrect credentials')
        let token=jwt.sign({id:login._id,role:login.role,email:login.email},"mySecretKey",{expiresIn:'1h'})
        res.cookie("token",token)
        res.redirect('/dashboard?message=Login Success')

        app.get('/logout',isLoggedIn,(req,res)=>{
            res.clearCookie("token")
        res.render('login',{message:'logout-success'})

        })


        res.render('dashboard',{message:'user login!'})
    })

    app.listen(4000,()=>{
        console.log('server is running on http://localhost:4000')
    })
        */
    const express = require('express');
const bcrypt = require('bcrypt');
const mongoose = require('mongoose');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');

const app = express();

// Middleware
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// MongoDB Connection
mongoose.connect('mongodb://localhost:27017/login_jwt')
    .then(() => console.log('Database Connected'))
    .catch((err) => console.log('Database Error:', err));

// Schema
const loginSchema = new mongoose.Schema({
    email: {
        type: String,
        unique: true,
        required: true
    },
    pass: {
        type: String,
        required: true
    },
    role: {
        type: String,
        enum: ['admin', 'student'],
        default: 'student'
    }
});

// Model
const Login = mongoose.model('Login', loginSchema);

// Authentication Middleware
const isLoggedIn = (req, res, next) => {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.render('login', {
                message: 'Please login first'
            });
        }

        const decoded = jwt.verify(token, 'mySecretKey');

        req.user = decoded;

        next();
    } catch (err) {
        return res.render('login', {
            message: 'Invalid or Expired Token'
        });
    }
};

// Routes

app.get('/', (req, res) => {
    res.redirect('/signin');
});

// Signup Page
app.get('/signup', (req, res) => {
    res.render('signup', { message: '' });
});

// Signin Page
app.get('/signin', (req, res) => {
    res.render('login', { message: '' });
});

// Signup
app.post('/signup', async (req, res) => {
    try {
        let { email, pass } = req.body;

        const existingUser = await Login.findOne({ email });

        if (existingUser) {
            return res.render('signup', {
                message: 'User already exists'
            });
        }

        const hashedPassword = await bcrypt.hash(pass, 10);

        await Login.create({
            email,
            pass: hashedPassword
        });

        res.render('login', {
            message: 'Registration Successful. Please Login.'
        });

    } catch (err) {
        console.log(err);
        res.send('Error while registering user');
    }
});

// Signin
app.post('/signin', async (req, res) => {
    try {
        const { email, pass } = req.body;

        const user = await Login.findOne({ email });

        if (!user) {
            return res.render('login', {
                message: 'User not found'
            });
        }

        const match = await bcrypt.compare(pass, user.pass);

        if (!match) {
            return res.render('login', {
                message: 'Incorrect Password'
            });
        }

        const token = jwt.sign(
            {
                id: user._id,
                email: user.email,
                role: user.role
            },
            'mySecretKey',
            {
                expiresIn: '1h'
            }
        );

        res.cookie('token', token, {
            httpOnly: true
        });

        res.redirect('/dashboard');

    } catch (err) {
        console.log(err);
        res.send('Login Error');
    }
});

// Dashboard
app.get('/dashboard', isLoggedIn, (req, res) => {
    res.render('dashboard', {
        message: 'congratutions !! you Login Successful',
        user: req.user
    });
});

// Logout
app.get('/logout', isLoggedIn, (req, res) => {
    res.clearCookie('token');

    res.render('login', {
        message: 'Logout Successful'
    });
});

// Server
app.listen(4000, () => {
    console.log('Server running at http://localhost:4000');
});
