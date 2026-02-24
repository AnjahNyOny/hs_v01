import express from "express";
import { getPages } from "../controllers/pagesController.js";

const router = express.Router();

// Route pour récupérer toutes les pages selon la langue
router.get("/pages", getPages);

export default router;