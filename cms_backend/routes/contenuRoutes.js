import express from 'express';
import { 
  getContenus, 
  createContenu, 
  updateServices,
  deleteContenu 
} from '../controllers/contenusController.js';

import { 
  getBoutonsByContenuId, 
  createBouton, 
  updateBouton, 
  deleteBouton 
} from '../controllers/contenuBoutonsController.js';

import { 
  getImagesByContenuId, 
  createImage, 
  updateImage, 
  deleteImage 
} from '../controllers/contenuImagesController.js';

import contenuService from '../services/contenuService.js'; // Service central pour les données liées

const router = express.Router();



// Route pour récupérer le contenu en fonction du type et de la langue
router.get('/contenu', async (req, res) => {
  const { type, langue } = req.query;

  if (!type || !langue) {
    return res.status(400).json({ message: "Les paramètres 'type' et 'langue' sont requis." });
  }

  try {
    const data = await contenuService.getContenuDetails(type, langue);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Erreur lors de la récupération du contenu." });
  }
});

// Créer un nouveau contenu
router.post('/:pageId', createContenu);
// router.put('/hero/:id', updateContenu);
// router.put('/services/:id', updateContenu);

// router.put('/:type/:id', updateContenu);
// Mise à jour en lot des services
router.put('/services', updateServices);



// Supprimer un contenu
router.delete('/:contenuId', deleteContenu);

// Routes pour les boutons associés à un contenu
router.get('/:contenuId/boutons', getBoutonsByContenuId); // Récupérer tous les boutons liés à un contenu
router.post('/:contenuId/boutons', createBouton); // Ajouter un bouton lié à un contenu
router.put('/boutons/:boutonId', updateBouton); // Mettre à jour un bouton
router.delete('/boutons/:boutonId', deleteBouton); // Supprimer un bouton

// Routes pour les images associées à un contenu
router.get('/:contenuId/images', getImagesByContenuId); // Récupérer toutes les images liées à un contenu
router.post('/:contenuId/images', createImage); // Ajouter une image liée à un contenu
router.put('/images/:imageId', updateImage); // Mettre à jour une image
router.delete('/images/:imageId', deleteImage); // Supprimer une image

export default router;