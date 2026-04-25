import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()
API_KEY = os.getenv("AIzaSyDoC6y2HdaIERQsOVVNVpxmu0XLzJnYE8M")
genai.configure(api_key=API_KEY)

try:
    model = genai.GenerativeModel('gemini-1.5-flash')
    response = model.generate_content("Hi")
    print("SUCCESS:", response.text)
except Exception as e:
    print("FAILURE:", str(e))
