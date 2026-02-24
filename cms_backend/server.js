import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import pagesRoutes from './routes/pagesRoutes.js'; // L'importation du routeur avec export par défaut
import contenuRoutes from './routes/contenuRoutes.js';
import globalContentRoutes from './routes/globalContentRoutes.js';
// import listEndpoints from 'express-list-endpoints';


const app = express();
const PORT = 5001;

// Middlewares
app.use(cors());
app.use(bodyParser.json());
// Routes pour les pages
app.use("/api", pagesRoutes);
app.use('/api', contenuRoutes); 

// Routes pour les contenus globaux
app.use('/api/GlobalContent', globalContentRoutes);


app.get('/api/pageAccueil', async (req, res) => {
    const langue = req.query.langue || 'fr'; // Langue par défaut 'fr' si non spécifiée
  
    try {
      // On cherche l'ID de la page d'accueil associée à la langue active
      const result = await db.query(`
        SELECT p.id
        FROM page p
        INNER JOIN site s ON p.site_id = s.id
        WHERE s.langue_active = ?  // Comparaison directe avec la langue active
        AND p.slug = 'accueil'`, [langue]);
  
      const page = result[0]; // Page d'accueil trouvée
  
      if (page) {
        res.json({ id: page.id });
      } else {
        res.status(404).json({ message: 'Page d\'accueil introuvable' });
      }
    } catch (error) {
      console.error('Erreur lors de la récupération de la page d\'accueil:', error);
      res.status(500).json({ message: 'Erreur serveur' });
    }
});

// Route de test
app.get("/", (req, res) => {
    res.send("Bienvenue sur l'API !");
});

// Lancer le serveur
app.listen(PORT, () => {
    console.log(`Serveur en cours d'exécution sur http://localhost:${PORT}`);
});