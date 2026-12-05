import mongoose from "mongoose";

export const connectDB = async (): Promise<void> => {
  // TODO: read process.env.MONGO_URI
  // TODO: connect with mongoose, log success
  // TODO: on failure log the error and exit the process (process.exit(1))
  try{
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
        throw new Error("MONGO_URI is not defined in your .env file!");
    }
    
    await mongoose.connect(mongoUri);
    console.log("Connected To Mongo Successfully");

  }catch(error){
    console.error(`Error: ${error}`);
    process.exit(1);
  }
  throw new Error("Not implemented");
};
