const RegisterUser = require("../models/userModel");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");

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
            email: createUser.email,
            user: createUser.id,
        }
    })

}catch(error){
        return res.status(404).json({
            success: false,
        message: "error registering successfully",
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
        const token = jwt.sign({ id: user.id, role: user.role, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
        return res.status(200).json({
            success: true,
            message: "login successful",
            token,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                role: user.role
            }
        })
    }else{
        return res.status(400).json({
            message:"email or password didn't match"
        })
    }
};

const getProfile = async (req, res) => {
    try {
        const user = await RegisterUser.findByPk(req.user.id, {
            attributes: [
                'id', 'username', 'email', 'role', 'isVerified',
                'firstName', 'lastName', 'phone', 'address', 'dateOfBirth',
                'kycStatus', 'bankName', 'accountNumber', 'ifscCode'
            ]
        });
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }
        return res.status(200).json({ success: true, data: user });
    } catch (err) {
        console.error('[getProfile]', err);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

const updateProfile = async (req, res) => {
    const {
        username, email, firstName, lastName, phone,
        address, dateOfBirth, bankName, accountNumber, ifscCode
    } = req.body;

    try {
        const user = await RegisterUser.findByPk(req.user.id);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        // Check if username or email is already taken
        if (username && username !== user.username) {
            const existingUser = await RegisterUser.findOne({ where: { username } });
            if (existingUser) {
                return res.status(400).json({ success: false, message: 'Username already taken' });
            }
            user.username = username;
        }

        if (email && email !== user.email) {
            const existingUser = await RegisterUser.findOne({ where: { email } });
            if (existingUser) {
                return res.status(400).json({ success: false, message: 'Email already taken' });
            }
            user.email = email;
        }

        // Update additional fields
        if (firstName !== undefined) user.firstName = firstName;
        if (lastName !== undefined) user.lastName = lastName;
        if (phone !== undefined) user.phone = phone;
        if (address !== undefined) user.address = address;
        if (dateOfBirth !== undefined) user.dateOfBirth = dateOfBirth;
        if (bankName !== undefined) user.bankName = bankName;
        if (accountNumber !== undefined) user.accountNumber = accountNumber;
        if (ifscCode !== undefined) user.ifscCode = ifscCode;

        await user.save();
        return res.status(200).json({ success: true, message: 'Profile updated', data: user });
    } catch (err) {
        console.error('[updateProfile]', err);
        return res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports = {registerUser, userLogin, getProfile, updateProfile};