import 'dotenv/config';
import app from './app.js'; import { connectDB } from './config/db.js';
if(!process.env.JWT_SECRET||process.env.JWT_SECRET==='replace_with_a_long_random_secret') { console.error('Set a unique JWT_SECRET in backend/.env before starting.'); process.exit(1); }
const port=Number(process.env.PORT)||5000;
try { await connectDB(); app.listen(port,()=>console.log(`WheelSpot API listening on http://localhost:${port}`)); } catch { console.error('Server not started because database connection failed. Check Atlas URI, IP access list, and database user.'); process.exit(1); }
