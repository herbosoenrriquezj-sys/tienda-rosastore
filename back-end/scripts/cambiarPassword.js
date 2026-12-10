// Uso (desde la carpeta back-end):  node scripts/cambiarPassword.js "NuevaContraseña"
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import Usuario from '../models/Usuario.js';

const nueva = process.argv[2];
if (!nueva || nueva.length < 10) {
  console.error('Escribe una contraseña de al menos 10 caracteres');
  process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/rosastoreDB');
const resultado = await Usuario.updateOne(
  { username: 'admin.rosastore' },
  { password: await bcrypt.hash(nueva, 12) }
);
console.log(resultado.matchedCount ? '✅ Contraseña actualizada' : '❌ No se encontró el usuario admin.rosastore');
await mongoose.disconnect();
