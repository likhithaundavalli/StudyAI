
## Groq API key

The backend reads its key from the `GROQ_API_KEY` environment variable. Never paste the key into the code.

1. Create a key at https://console.groq.com/keys
2. Copy `Backend/.env.example` to `Backend/.env`
3. Put your key after `GROQ_API_KEY=` in `Backend/.env`
4. Optional: `pip install python-dotenv` so the backend loads `Backend/.env` by itself. Without it, set the variable in your terminal before starting the server (`export GROQ_API_KEY=...` on macOS/Linux, `set GROQ_API_KEY=...` on Windows).

`Backend/.env` is in `.gitignore`, so it is never committed.
