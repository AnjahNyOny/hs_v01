import { getPagesByLangue } from '../models/pageModel.js';

export const fetchPagesByLangue = async (langue) => {
  try {
    return await getPagesByLangue(langue);
  } catch (error) {
    console.error('Erreur dans fetchPagesByLangue :', error);
    throw new Error('Impossible de récupérer les pages'); // Message d'erreur plus clair
  }
};