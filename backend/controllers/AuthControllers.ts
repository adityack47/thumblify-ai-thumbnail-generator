import { Request, Response } from "express";
import User from "../models/user.js";
import bcrypt from "bcrypt";
// User Registration
export const registerUser = async (req: Request, res: Response) => {
    try {
        const {name, email, password} = req.body;

        // find user
        const user = await User.findOne({email});
        if(user) {
            return res.status(400).json({message: "User already exists"});
        }
        // Password encryption
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const newUser = new User({
            name, email, password: hashedPassword});
            await newUser.save();

            // setting user data in session
            req.session.isLoggedIn = true;
            req.session.userId = newUser._id.toString();
            
            return res.json({
                message: "Account created successfully",
                user: {_id: newUser._id, name: newUser.name, email: newUser.email}
            })
        } catch (error: any) {
            console.log(error);
            res.status(500).json({message: error.message});
        
    }}

    // User Login

export const loginUser = async (req: Request, res: Response) => {
    try {
        const {email, password} = req.body;

        // find user
        const user = await User.findOne({email});
        if(!user) {
            return res.status(400).json({message: "Invalid email or password"});
        }
        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if(!isPasswordCorrect) {
            return res.status(400).json({message: "Invalid email or password"});
        }

            // setting user data in session
            req.session.isLoggedIn = true;
            req.session.userId = user._id.toString();
            
            return res.json({
                message: "Login successful",
                user: {_id: user._id, name: user.name, email: user.email}
            })

    } catch (error: any) {
        console.log(error);
        res.status(500).json({message: error.message});
    }
}

// User Logout

export const logoutUser = (req: Request, res: Response) => {
    req.session.destroy((error: any) => {
        if(error) {
            console.log(error);
            return res.status(500).json({message: error.message});
        }
    });
    return res.json({message: "Logout successful"});
}

// User Verify

export const verifyUser = async (req: Request, res: Response) => {
    try {
        const {userId} = req.session;
        const user = await User.findById(userId).select("-password");
        if (!user) {
            return res.status(404).json({message: "Invalid User"});
        }
        return res.json({user});
    }
    catch (error: any) {
        console.log(error);
        res.status(500).json({message: error.message});
    }
}