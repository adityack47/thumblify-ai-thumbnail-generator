import { GoogleGenAI } from "@google/genai";
import e from "express";

const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY as string,
})

export default ai;