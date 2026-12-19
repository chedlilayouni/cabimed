// Connexion à MongoDB (local ou MongoDB Atlas) avec Mongoose
const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // mongoose.connect renvoie une promesse : on attend (await) qu'elle soit résolue
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB connecté : ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ Erreur de connexion MongoDB : ${error.message}`);
    process.exit(1); // on arrête le processus : l'API ne peut pas fonctionner sans BD
  }
};

module.exports = connectDB;
