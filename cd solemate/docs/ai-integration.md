# AI integration

AI shoe recommendations are handled by `frontend/src/api/aiRecommendations.js` and shown on the AI assistant page. The current experience uses the app's product data and recommendation logic; it does not require a private AI API key.

If a hosted AI provider is added, call it through a backend service, keep its credentials in backend environment variables, validate prompts and responses, and document provider limits and fallback behavior here.
