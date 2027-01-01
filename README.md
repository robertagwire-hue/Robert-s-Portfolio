# Crystal Sea Designs — portfolio

Six-page responsive designer portfolio built with HTML, CSS and JavaScript. Pages: Home, About, Services, Graphic Design, Web Design and Contact.

The site includes an FAQ fallback and a live AI chat endpoint at `api/chat.js`. The AI endpoint uses OpenAI’s Responses API; the browser never receives the API key.

## Connect the live assistant on Vercel

1. Deploy this project to Vercel.
2. In the Vercel project settings, add `OPENAI_API_KEY` as an environment variable. Add `OPENAI_MODEL` as `gpt-5-mini` or choose another model enabled for your API project.
3. Redeploy after saving the environment variable.

Until the secret is configured, the widget uses its built-in FAQ answers and still links visitors to WhatsApp. Do not put the real key in a committed file or browser JavaScript. API use is billed to the OpenAI API project associated with the key.

Replace “Crystal Sea Designs” and the starter copy in `script.js` and each HTML page with your information. Update the email/contact details and replace the abstract hero artwork with your portfolio imagery when ready. No build step is required; deploy the folder as a static site on Vercel.

