from flask import Flask, request, jsonify
from flask_cors import CORS
import os
from groq import Groq

app = Flask(__name__)
CORS(app)

# Initialize Groq client
client = None

def initialize_groq():
    global client
    try:
        # Replace 'your_api_key_here' with your actual Groq API key
        api_key = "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"  # PASTE YOUR API KEY HERE
        client = Groq(api_key=api_key)
        return True
    except Exception as e:
        print(f"Error initializing Groq: {e}")
        return False

@app.route('/health', methods=['GET'])
def health_check():
    return jsonify({
        "status": "healthy",
        "service": "StudyAI Backend",
        "ai_service": "Groq Llama3-8B"
    })

@app.route('/model-status', methods=['GET'])
def model_status():
    global client
    if client:
        return jsonify({
            "model_loaded": True,
            "model_name": "Llama3-8B-Instruct",
            "provider": "Groq",
            "status": "ready"
        })
    else:
        return jsonify({
            "model_loaded": False,
            "status": "error"
        })

@app.route('/chat', methods=['POST'])
def chat():
    global client
    
    try:
        data = request.json
        user_message = data.get('message', '')
        
        if not user_message:
            return jsonify({"error": "No message provided"}), 400
        
        if not client:
            return jsonify({"error": "AI service not available"}), 500
        
        # Create study-focused system prompt
        system_prompt = """You are StudyAI, an intelligent tutoring assistant designed to help students learn effectively. 

Your role:
- Help students understand concepts clearly
- Break down complex topics into simple explanations  
- Provide step-by-step solutions
- Ask clarifying questions when needed
- Encourage learning and critical thinking
- Support various subjects: Math, Science, Programming, Literature, History, etc.

Keep responses:
- Clear and educational
- Encouraging and supportive
- Appropriately detailed for the question
- Focused on helping students learn, not just giving answers"""

        # Make API call to Groq
        chat_completion = client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_message}
            ],
            model="llama3-8b-8192",  # Active working model
            temperature=0.7,
            max_tokens=1000
        )
        
        response = chat_completion.choices[0].message.content
        
        return jsonify({
            "response": response,
            "model": "Llama3-8B",
            "provider": "Groq"
        })
        
    except Exception as e:
        print(f"Chat error: {e}")
        return jsonify({
            "response": f"I'm having trouble processing your request right now. Could you please try asking your question again? I'm here to help you study!",
            "error": str(e)
        }), 500

@app.route('/', methods=['GET'])
def home():
    return jsonify({
        "message": "StudyAI Backend is running with Groq AI!",
        "endpoints": {
            "health": "/health",
            "chat": "/chat (POST)",
            "model-status": "/model-status"
        },
        "ai_provider": "Groq",
        "model": "Llama3-8B"
    })

if __name__ == '__main__':
    print("🚀 Starting StudyAI Backend with Groq AI...")
    
    if initialize_groq():
        print("✅ Groq AI initialized successfully!")
        print("🤖 Using Llama3-8B model")
    else:
        print("❌ Failed to initialize Groq AI - check your API key!")
    
    print("🌐 Server starting on http://127.0.0.1:5001")
    print("📚 StudyAI is ready to help students learn!")
    
    app.run(host='127.0.0.1', port=5001, debug=True)