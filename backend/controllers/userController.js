const RegisterUser = require("../models/userModel");
const bcrypt = require("bcrypt");
const crypto = require("crypto");

const sendEmail = require("../helpers/sendEmail");

const registerUser = async(req, res) =>{
    try{

    const{username, email, password} = req.body;

    if(!username || !email || !password){
        return res.status(400).json({
            message: "please fill the fields"
        })
    }
    
    const user = await RegisterUser.findOne({where:{username:username}})
    if(user){
        return res.status(400).json({
            message: `${username} already exists`
        })
        
    }

    //generate verification token
    const verificationToken = await crypto.randomBytes(32).toString("hex")

    //verification token expire
    const veerificationTokenExpires = new Date(Date.now()+ 1 * 60 * 60 * 1000);
    
    // hashing password
    const hashedPassword = bcrypt.hashSync(password, 10)

    //passing data to model
    const createUser = await RegisterUser.create({
        username,
        email,
        password:  hashedPassword,
        verificationToken,
        veerificationTokenExpires
    });

    const verifyLink = `http://localhost:3000/api/user/verify-email?token=${verificationToken}`
    await sendEmail(
        email,
        "Verify your Email",
        `
        <P> CLick below to verify yourself</P>
        <a href = ${verifyLink}> click here to verify</a>
        `
    )

    return res.status(201).json({
        message: "user register successfully",
        user:{
            username: createUser.username,
            email: createUser.email
        }
    })

}catch(error){
        return res.status(201).json({
        message: "user register successfully",
        error:error.message
        });
}
}

const userLogin = async (req, res) =>{

    const{email, password} = req.body;

    if(!email || !password){
        return res.status(400).json({
            message: "email or passsword cannot be empty"
        })
    }
    const user = await RegisterUser.findOne({where: {email: email}})

    // if there is no user
    if(!user){
        return res.status(404).json({
            message:`no user with this email ${email} exists`
        })
    }

    const isMatch = await bcrypt.compare(password, user.password)

    if(isMatch){
        return res.status(201).json({
            message: "login successfull"
        })
    }else{
        return res.status(400).json({
            message:"email or password didn't match"
        })
    }
};

module.exports = {registerUser, userLogin};