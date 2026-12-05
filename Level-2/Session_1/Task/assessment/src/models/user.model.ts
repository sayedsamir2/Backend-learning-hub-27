import mongoose, { Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password: string;
  role: "user" | "admin";
}

// TODO: userSchema
//   name:     String, required
//   email:    String, required, unique
//   password: String, required
//   role:     String, enum ["user","admin"], default "user"

export const User = mongoose.model<IUser>("User", /* userSchema */ new mongoose.Schema({
  name: {
    type:"string",
    required: true
  },
  email: {
    type:"string",
    required: true,
    unique: true
  },
  password: {
    type:"string",
    required: true
  },
  role: {
    type:"string",
    enum: ["user", "admin"],
    default: "user"
  }
}));
