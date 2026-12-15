Omnitrix
Dark, modern AI chat app with a secure Node backend. Your API key stays on the server.
Run locally
npm install
Copy .env.example to .env and set GEMINI_API_KEY (get one at https://aistudio.google.com/apikey)
npm start then open http://localhost:3000
Deploy
Host on Render, Railway, Fly.io, etc. Add GEMINI_API_KEY as an environment variable in the host's settings. Never commit .env.
