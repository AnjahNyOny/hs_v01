import db from '../config/db.js';

const formatDateForMySQL = (isoDate) => {
  const date = new Date(isoDate);
  return date.toISOString().slice(0, 19).replace('T', ' ');
};

const contenuService = {
  getContenuDetails: async (type, langue) => {
    try {
      const query = `
        SELECT c.id AS contenu_id, c.titre, c.description, c.type, c.date_publication, c.page_id,
               cb.id AS bouton_id, cb.label, cb.action,
               ci.id AS image_id, ci.image_url, ci.alt
        FROM contenu c
        LEFT JOIN ContenuBouton cb ON c.id = cb.contenu_id
        LEFT JOIN ContenuImage ci ON c.id = ci.contenu_id
        LEFT JOIN page p ON c.page_id = p.id
        LEFT JOIN site s ON p.site_id = s.id
        WHERE c.type = ? AND s.langue_active = ?;
      `;

      const [rows] = await db.query(query, [type, langue]);

      if (rows.length === 0) {
        console.warn(`Aucun contenu trouvé pour le type ${type} et la langue ${langue}`);
        throw new Error(`Aucun contenu trouvé pour le type ${type} et la langue ${langue}`);
      }

      const singleContenu = {
        id: rows[0].contenu_id,
        titre: rows[0].titre,
        description: rows[0].description,
        type: rows[0].type,
        date_publication: rows[0].date_publication,
        page_id: rows[0].page_id,
      };

      const contenu = rows.map(row => ({
        id: row.contenu_id,
        titre: row.titre,
        description: row.description,
        type: row.type,
        date_publication: row.date_publication,
        page_id: row.page_id,
      }));

      const boutons = rows
        .filter(row => row.bouton_id)
        .map(row => ({
          id: row.bouton_id,
          label: row.label,
          action: row.action,
        }))
        .filter((bouton, index, self) =>
          index === self.findIndex(b => b.id === bouton.id)
        );

      const images = rows
        .filter(row => row.image_id)
        .map(row => ({
          id: row.image_id,
          contenu_id: row.contenu_id,
          image_url: row.image_url,
          alt: row.alt,
        }))
        .filter((image, index, self) =>
          index === self.findIndex(img => img.id === image.id)
        );

      return { singleContenu, contenu, boutons, images };
    } catch (error) {
      console.error('Erreur lors de la récupération des détails du contenu:', error.message);
      throw error;
    }
  },
  updateServiceTitle: async (id, updatedData) => {
    try {
      console.log(`[INFO] Mise à jour du titre du service ID: ${id}`);
  
      // Vérifie et formate la date de publication
      let formattedDate = updatedData.date_publication;
      if (formattedDate) {
        const dateObject = new Date(formattedDate);
        if (!isNaN(dateObject)) {
          formattedDate = dateObject.toISOString().slice(0, 19).replace('T', ' '); // Format MySQL: YYYY-MM-DD HH:MM:SS
        } else {
          throw new Error(`Format de date invalide pour date_publication: ${updatedData.date_publication}`);
        }
      }
  
      const query = `
        UPDATE contenu
        SET titre = ?, description = ?, date_publication = ?
        WHERE id = ?;
      `;
      const values = [updatedData.titre, updatedData.description, formattedDate, id];
  
      const [result] = await db.query(query, values);
  
      if (result.affectedRows === 0) {
        console.warn(`[WARN] Aucun titre mis à jour pour ID: ${id}`);
        throw new Error(`Aucun titre trouvé pour l'ID ${id}`);
      }
  
      // console.log(`[INFO] Titre du service ID: ${id} mis à jour avec succès.`);
      return { id, ...updatedData };
    } catch (error) {
      console.error(`[ERROR] Erreur lors de la mise à jour du titre: ${error.message}`);
      throw error;
    }
  },
  
  // updateContenuDetails: async (type, id, updatedData) => {
  //   try {
  //     // Définitions des tables et des champs pouvant être mis à jour
  //     const tables = {
  //       contenu: ['titre', 'description', 'date_publication'],
  //       ContenuBouton: ['label', 'action'],
  //       ContenuImage: ['image_url', 'alt'],
  //     };

  //     // Parcours des tables pour déterminer les mises à jour
  //     for (const [table, fields] of Object.entries(tables)) {
  //       const updates = [];
  //       const values = [];

  //       fields.forEach(field => {
  //         if (updatedData[field]) {
  //           updates.push(`${field} = ?`);
  //           values.push(updatedData[field]);
  //         }
  //       });

  //       if (updates.length > 0) {
  //         const query = `
  //           UPDATE ${table}
  //           SET ${updates.join(', ')}
  //           WHERE ${table === 'contenu' ? 'id' : 'contenu_id'} = ?;
  //         `;
  //         values.push(id);
  //         const [result] = await db.query(query, values);
  //         if (result.affectedRows === 0) {
  //           console.warn(`Aucune ligne mise à jour dans la table ${table} pour ID ${id}`);
  //         }
  //       }
  //     }

  //     return { type, id, ...updatedData };
  //   } catch (error) {
  //     console.error('Erreur dans updateContenuDetails :', error.message);
  //     throw error;
  //   }
  // },
  updateMultipleServices: async (services) => {
    try {
      console.log(`[INFO] Début de la mise à jour pour ${services.length} services.`);
      
      const queries = services.map(service => {
        const { id, titre, description, type, date_publication, image_url, alt } = service;
        const formattedDate = date_publication ? formatDateForMySQL(date_publication) : null;
  
        console.log(`[INFO] Mise à jour du service ID: ${id} - Titre: ${titre}`);
        
        return db.query(
          `UPDATE contenu
           SET titre = ?, description = ?, type = ?, date_publication = ?
           WHERE id = ?`,
          [titre, description, type, formattedDate, id]
        ).then(() => {
          if (image_url || alt) {
            console.log(`[INFO] Mise à jour de l'image pour le service ID: ${id}`);
            return db.query(
              `UPDATE ContenuImage
               SET image_url = ?, alt = ?
               WHERE contenu_id = ?`,
              [image_url, alt, id]
            );
          }
          return Promise.resolve(); // Pas d'image à mettre à jour
        });
      });
  
      // Exécute toutes les requêtes en parallèle
      await Promise.all(queries);
      console.log(`[INFO] Mise à jour des services terminée avec succès.`);
      
      return services.map(service => ({ id: service.id, status: 'updated' }));
    } catch (error) {
      console.error(`[ERROR] Erreur lors de la mise à jour des services: ${error.message}`);
      throw error;
    }
  },
  

};

export default contenuService;
