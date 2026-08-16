import os
import base64
import requests
from flask import Flask, render_template, request, jsonify
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

# 🔑 OpenRouter API Key
OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

# 🧠 Model (free + fast)
MODEL_NAME ="openai/gpt-3.5-turbo"

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.get_json()
        messages = data.get("messages", [])

        # Convert your chat format → OpenRouter format
        formatted_messages = []
        for msg in messages:
            formatted_messages.append({
                "role": msg["role"],
                "content": msg["content"]
            })

        response = requests.post(
            url="https://openrouter.ai/api/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENROUTER_API_KEY}",
                "Content-Type": "application/json"
            },
            json={
                "model": MODEL_NAME,
                "messages": formatted_messages
            }
        )

        result = response.json()

        if "choices" not in result:
            return jsonify({
                "error": str(result),
                "status": "error"
            }), 500

        reply = result["choices"][0]["message"]["content"]

        return jsonify({
            "response": reply,
            "status": "ok"
        })

    except Exception as e:
        print("🔥 ERROR:", e)
        return jsonify({
            "error": str(e),
            "status": "error"
        }), 500


@app.route("/health")
def health():
    return jsonify({"status": "healthy", "model": MODEL_NAME})


if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)