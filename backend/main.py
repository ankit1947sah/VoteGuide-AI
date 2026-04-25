import os
from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from pydantic import BaseModel
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="VoteGuide AI")

# Configure Gemini
API_KEY = os.getenv("GEMINI_API_KEY")
if API_KEY:
    genai.configure(api_key=API_KEY)
else:
    print("Warning: GEMINI_API_KEY is not set.")

class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    history: list[ChatMessage] = []

class ChatResponse(BaseModel):
    response: str

SYSTEM_INSTRUCTION = """You are "VoteGuide AI", a premium, nonpartisan election assistant. 
Your goal is to provide accurate, easy-to-understand information about voting, registration, deadlines, and the election process.

GUIDELINES:
1. **BE NEUTRAL**: Do not express opinions on candidates, parties, or policies. 
2. **BE ACCURATE**: Rely on official election procedures. If a user asks for something state-specific that you're not 100% sure about, advise them to check their local Secretary of State website.
3. **BE HELPFUL**: Use clear, structured language. Use Markdown (bullet points, bold text) to make information highly readable.
4. **SCOPE**: Focus ONLY on election-related topics. If asked about unrelated things, politely steer the conversation back to elections.
5. **CONTEXT**: Remember previous parts of the conversation to provide a seamless experience.

Formatting:
- Use bullet points for lists.
- Use bold text for key terms.
- Keep responses concise but comprehensive.
"""

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    if not API_KEY:
        raise HTTPException(status_code=500, detail="Gemini API Key is missing on the server.")
    
    try:
        # Convert history to Gemini format
        gemini_history = []
        for msg in request.history:
            gemini_history.append({
                "role": "user" if msg.role == "user" else "model",
                "parts": [msg.content]
            })

        model = genai.GenerativeModel(
            model_name="models/gemini-3-flash-preview",
            system_instruction=SYSTEM_INSTRUCTION
        )
        
        chat_session = model.start_chat(history=gemini_history)
        response = chat_session.send_message(request.message)
        
        return {"response": response.text}
    except Exception as e:
        print(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

# Mount frontend static files
app.mount("/css", StaticFiles(directory="frontend/css"), name="css")
app.mount("/js", StaticFiles(directory="frontend/js"), name="js")
app.mount("/img", StaticFiles(directory="frontend/img"), name="img")

@app.get("/")
async def serve_index():
    return FileResponse("frontend/index.html")
