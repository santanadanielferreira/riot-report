import dotenv from 'dotenv';

// Load environment variables before any other imports
dotenv.config();

import App from './app';

const app = new App();
app.listen();