import contenuService from '../services/contenuService.js';

// Récupérer tous les contenus d'une page
export const getContenus = async (req, res) => {
  const { pageId } = req.params;
  try {
    const contenus = await contenuService.getContenu(pageId);
    res.status(200).json(contenus);
  } catch (error) {
    res.status(500).json({ message: 'Erreur lors de la récupération des contenus', error: error.message });
  }
};

// Créer un nouveau contenu pour une page
export const createContenu = (req, res) => {
  const { pageId } = req.params;
  const { type, content } = req.body;
  db.query(
    'INSERT INTO contenu (type, content, page_id) VALUES (?, ?, ?)',
    [type, content, pageId],
    (err, results) => {
      if (err) {
        return res.status(500).json({ message: 'Erreur lors de la création du contenu', error: err });
      }
      res.status(201).json({ message: 'Contenu créé avec succès', contenuId: results.insertId });
    }
  );
};
export const updateServices = async (req, res) => {
  const { serviceTitle, services } = req.body;

  if (!serviceTitle || !Array.isArray(services)) {
    return res.status(400).json({ message: "Les données 'serviceTitle' ou 'services' sont invalides." });
  }

  try {
    // Mise à jour du titre principal
    const updatedTitle = await contenuService.updateServiceTitle(serviceTitle.id, serviceTitle);

    // Mise à jour des services individuels
    const updatedServices = await contenuService.updateMultipleServices(services);

    res.status(200).json({
      message: "Services et titre principal mis à jour avec succès.",
      data: { updatedTitle, updatedServices },
    });
  } catch (error) {
    console.error("[ERROR] Erreur lors de la mise à jour :", error.message);
    res.status(500).json({
      message: "Erreur serveur lors de la mise à jour des services.",
      error: error.message,
    });
  }
};



// Mettre à jour un contenu
// export const updateContenu = async (req, res) => {
//   const { type } = req.params;
//   const id = parseInt(req.params.id, 10);
//   const updatedData = req.body;
//   // console.log(`[PUT] Mise à jour d'un contenu: Type: ${type}, ID: ${id}, Data:`, updatedData);
//   console.log("[PUT] Mise à jour d'un contenu: Type:", type, "ID:", id, "Data:", updatedData);

//   if (!id || isNaN(id)) {
//     console.warn(`[PUT] ID invalide ou manquant: ${id}`);
//     return res.status(400).json({ message: "ID invalide ou manquant." });
//   }

//   try {
//     const result = await contenuService.updateContenuDetails(type, id, updatedData);
//     if (!result) {
//       console.warn(`[PUT] Contenu introuvable pour ID: ${id}`);
//       return res.status(404).json({ message: "Contenu introuvable pour cet ID." });
//     }

//     console.log(`[PUT] Contenu mis à jour avec succès:`, result);
//     res.status(200).json({ message: 'Contenu mis à jour avec succès', data: result });
//   } catch (error) {
//     console.error(`[PUT] Erreur dans updateContenu:`, error.message);
//     res.status(500).json({ message: 'Erreur serveur.', error: error.message });
//   }
// };

// export const updateContenu = async (req, res) => {
//   const id = parseInt(req.params.id, 10);
//   const { titre, description, image_url } = req.body;

//   if (!id || isNaN(id)) {
//     return res.status(400).json({ message: "ID invalide ou manquant." });
//   }

//   try {
//     const updatedData = { titre, description, image_url };
//     const result = await contenuService.updateContenuById(id, updatedData);

//     if (!result) {
//       return res.status(404).json({ message: "Contenu introuvable pour cet ID." });
//     }

//     res.status(200).json({ message: 'Contenu mis à jour avec succès', data: result });
//   } catch (error) {
//     console.error('Erreur dans updateContenu :', error.message);
//     res.status(500).json({ message: 'Erreur serveur.', error: error.message });
//   }
// };



// Supprimer un contenu
export const deleteContenu = (req, res) => {
  const { contenuId } = req.params;
  db.query('DELETE FROM contenu WHERE id = ?', [contenuId], (err, results) => {
    if (err) {
      return res.status(500).json({ message: 'Erreur lors de la suppression du contenu', error: err });
    }
    res.status(200).json({ message: 'Contenu supprimé avec succès' });
  });
};