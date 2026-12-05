
import mongoose from 'mongoose';
import cors from 'cors';
import express from 'express';
import userRoutes from './route/user.route.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'Family Tree Backend is running!' });
});

app.use('/user', userRoutes);

const connectDb = async () => {
  try {
    await mongoose.connect('mongodb+srv://chmichiderdene_db_user:Michid_0728@cluster0.iuvyn8b.mongodb.net/');
    console.log('MongoDB connected successfully!');

    app.listen(8080, () => {
      console.log('Server is running on port 8080');
    });
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
  }
};

connectDb();
