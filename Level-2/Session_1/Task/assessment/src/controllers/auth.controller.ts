import { Request, Response } from "express";
import { User , IUser} from "../models/user.model";
import bcrypt from "bcrypt";
import { generateToken } from "../utils/token";

export const register = async (req: Request, res: Response): Promise<Response> => {
  // TODO: read name, email, password from req.body
  // TODO: missing fields -> 400
  // TODO: email already exists -> 400
  // TODO: hash password with bcrypt (10 rounds)
  // TODO: User.create(...)
  // TODO: 201 { message: "User registered successfully" }
  // TODO: wrap in try/catch -> 500
  try{
    const { name , email , password } = req.body ;
    
    if( !name || !email || !password ){
      return res.status(400).json({message:"missing fields"});
    }
    
    const existingUser = await User.findOne({email});
    if(existingUser){
      return res.status(400).json({message:"Email already exists"});
    }
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const user = await User.create({
      name,
      email,
      password : hashedPassword
    });

    return res.status(201).json({
      message: "User registered successfully",
      user:{
        name: user.name,
        email: user.email 
      }
    });
  }catch(error){
    return res.status(500).json({
      message: "Failed to create user"
    });
  }
};

export const login = async (req: Request, res: Response): Promise<Response> => {
  // TODO: read email, password from req.body
  // TODO: find user by email; not found -> 401 "Invalid credentials"
  // TODO: bcrypt.compare; mismatch -> 401 "Invalid credentials"
  // TODO: generateToken({ id, email, role })
  // TODO: 200 { token }
  // TODO: wrap in try/catch -> 500
  try{
    const { name , email , password } = req.body ;
    
    if( !email || !password ){
      return res.status(400).json({message:"missing fields"});
    }
    
    const existingUser = await User.findOne({email});
    if(!existingUser){
      return res.status(401).json({message:"Invalid credentials"});
    }
    
    const match = await bcrypt.compare(password, existingUser.password);
    if(!match){
      return res.status(401).json({message:"Invalid credentials"})
    }

    const token = generateToken({
      id: existingUser._id.toString(),
      email: existingUser.email,
      role: existingUser.role
    });
    return res.status(200).json({ 
      message: "User logged in successfully",
      token 
    });
  }catch(error){
    return res.status(500).json({
      message: "Failed to login"
    });
  }
};
