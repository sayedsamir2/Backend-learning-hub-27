import { Request, Response } from "express";
import { Treasure , ITreasure} from "../models/treasure.model"
import { FilterQuery } from "mongoose";

export const getAllTreasures = async (req: Request, res: Response): Promise<Response> => {
  // TODO: read optional req.query.category
  // TODO: build filter; Treasure.find(filter)
  // TODO: 200 { message, treasures }
  try {
    const { category } = req.query;

    const filter: FilterQuery<ITreasure> = {};

    if (typeof category === "string") {
      filter.category = category.trim();
    }

    const treasures = await Treasure.find(filter);

    return res.status(200).json({
      message: "Treasures retrieved successfully",
      treasures,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to get treasures",
    });
  }
};

export const createTreasure = async (req: Request, res: Response): Promise<Response> => {
  // TODO: read name, category, value, description from req.body
  // TODO: Treasure.create(...)
  // TODO: 201 { message, treasure }
  // TODO: wrap in try/catch -> 500
  try{

    const treasure = req.body ;
    Treasure.create( treasure );
    return res.status(201).json({
      message: "Treasures created successfully",
      treasure,
    });
  }catch(error){
    return res.status(500).json({
      message: "Failed create treasures",
    });
  }
};

// BONUS
export const getTreasureById = async (req: Request, res: Response): Promise<Response> => {
  // TODO: read req.params.id, Treasure.findById
  // TODO: not found -> 404
  // TODO: 200 { treasure }
  try{
    const id  = req.params.id;
    const treasure = await Treasure.findById(id);

    if(!treasure){
      return res.status(404).json({ message: "Treasure not found",});
    }
    return res.status(200).json({
      treasure
    })
  }catch(error){
    return res.status(500).json({
      message: "Failed create treasures",
    });
  }
};
