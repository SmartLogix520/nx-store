import 'dotenv/config';
import express from 'express';
import products from './api/products.js';
import orders from './api/orders.js';
import reviews from './api/reviews.js';
import messages from './api/messages.js';

const app = express();
app.use(express.json({ limit: '5mb' }));
app.all('/api/products', products);
app.all('/api/orders', orders);
app.all('/api/reviews', reviews);
app.all('/api/messages', messages);
app.listen(3000, () => console.log('API locale : http://localhost:3000'));
