import app from '../src/app.js';
import { connectDB } from '../src/config/database.js';
import serverless from 'serverless-http';

let handler;

export default async function (req, res) {
  await connectDB();
  if (!handler) {
    handler = serverless(app);
  }
  return handler(req, res);
}
