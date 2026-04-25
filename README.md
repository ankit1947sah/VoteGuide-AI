# VoteGuide AI

VoteGuide AI is an interactive and easy-to-follow web application that helps users understand the election process, timelines, and voting steps. It features an AI-powered assistant using Google's Gemini API to answer election-related questions.

## Features
- **Election Eligibility Checker**: Check if you are eligible to vote.
- **Step-by-Step Voting Guide**: Clear instructions for registration and voting day.
- **Election Timeline**: Important dates tracker.
- **AI Chat Assistant**: Ask questions about the election process.
- **Polling Booth Locator**: Integrated Google Maps.

## Tech Stack
- Frontend: HTML5, CSS3, Vanilla JavaScript
- Backend: FastAPI (Python)
- AI: Google GenAI SDK (Gemini API)
- Deployment: Docker ready for Google Cloud Run

## Local Setup

1. **Clone the repository** (if applicable) or navigate to the project directory.
2. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```
3. **Environment Variables**:
   Copy `.env.example` to `.env` and add your Gemini API Key.
   ```bash
   cp .env.example .env
   ```
4. **Run the server**:
   ```bash
   uvicorn backend.main:app --reload
   ```
   Access the app at `http://127.0.0.1:8000`.

## Deployment (Google Cloud Run)

The application includes a `Dockerfile` optimized for Google Cloud Run.

1. Build the image:
   ```bash
   docker build -t voteguide-ai .
   ```
2. Run locally (optional):
   ```bash
   docker run -p 8080:8080 -e GEMINI_API_KEY="your_api_key" voteguide-ai
   ```
3. Push to Google Artifact Registry and deploy using Cloud Run.

## Tests
Run tests using:
```bash
pytest backend/tests/
```



run the project:  python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000