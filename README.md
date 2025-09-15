# NutriHealth - Nutrition and Food Recommendations with AI

A web application to get food nutrition recommendations and ask questions about nutrition with the help of AI.

## ⚠️ Important Deployment Notice

This project requires a backend to be deployed separately as Vercel does not support custom servers like Express.js. Additionally, this project requires its own ML model for food recommendations.

For a more modern and integrated solution, check out the Next.js (monorepo) version of this project at: https://github.com/PanPanFR/NutriAI-Next

## Project Structure

```
nutri-ai/
├── backend/
│   ├── controllers/
│   ├── routes/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── js/
│   ├── styles/
│   ├── index.html
│   └── ...
├── package.json
└── README.md
```

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. For backend setup, navigate to the backend directory:
   ```
   cd backend
   ```

3. Create a `.env` file based on `.env.example` and fill in your API key:
   ```
   cp .env.example .env
   ```

4. To run both frontend and backend simultaneously:
   ```
   npm run dev
   ```

5. To run only the frontend:
   ```
   npm run start:frontend
   ```

6. To run only the backend:
   ```
   npm run start:backend
   ```

## Environment Variables Configuration

To run the backend, you need to set the following environment variables in the `.env` file:

- `OPENROUTER_API_KEY`: API key from [OpenRouter](https://openrouter.ai/)
- `PORT`: Server port (default: 8080)
- `NODE_ENV`: Environment (development/production)

## API Endpoints

- `POST /api/askai` - Ask the AI about nutrition

## Development

### Backend
- `server.js` - Application entry point
- `controllers/` - Business logic
- `routes/` - API route definitions

### Frontend
- `index.html` - Main page
- `styles/` - CSS files
- `js/` - JavaScript files

## Deployment

### Frontend Deployment
The frontend can be deployed to any static hosting service like Vercel, Netlify, or GitHub Pages.

### Backend Deployment
The backend needs to be deployed separately to a service that supports Node.js applications such as:
- Railway
- Render
- Heroku
- DigitalOcean App Platform

Note: Vercel does not support custom servers like the Express.js server used in this backend.