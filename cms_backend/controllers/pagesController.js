import { fetchPagesByLangue } from '../services/pageService.js';

export const getPages = async (req, res) => {
  const langue = req.query.langue || 'fr';

  try {
    const pages = await fetchPagesByLangue(langue);
    res.status(200).json(pages);
  } catch (error) {
    console.error('Erreur dans getPages :', error);
    res.status(500).json({ message: 'Erreur serveur lors de la récupération des pages' });
  }
};