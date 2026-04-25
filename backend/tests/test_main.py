from fastapi.testclient import TestClient
from backend.main import app
import pytest

client = TestClient(app)

def test_read_main():
    response = client.get("/")
    assert response.status_code == 200

def test_chat_basic():
    # This test might fail if GEMINI_API_KEY is not set, but we can test the request structure
    response = client.post("/api/chat", json={"message": "Hello"})
    # If API key is missing, it should return 500 with a specific message
    if response.status_code == 500:
        assert "Gemini API Key is missing" in response.json()["detail"] or "API_KEY_INVALID" in str(response.json()["detail"])
    else:
        assert response.status_code == 200
        assert "response" in response.json()

def test_chat_with_history():
    payload = {
        "message": "What is my name?",
        "history": [
            {"role": "user", "content": "Hi, my name is Ankit."},
            {"role": "bot", "content": "Hello Ankit! How can I help you today?"}
        ]
    }
    response = client.post("/api/chat", json=payload)
    if response.status_code == 200:
        assert "Ankit" in response.json()["response"]
    elif response.status_code == 500:
         assert "Gemini API Key is missing" in response.json()["detail"] or "API_KEY_INVALID" in str(response.json()["detail"])

def test_chat_missing_message():
    response = client.post("/api/chat", json={})
    assert response.status_code == 422 # Validation error
