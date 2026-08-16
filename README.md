# 🌌 AuraAI — Intelligent Assistant

> A functional AI assistant built with **Google Gemini 2.5 Flash** and deployed on **Google Cloud Run**.

---

## 🚀 Features

* 💬 **Multi-turn chat** with conversation history
* 🖼️ **Image analysis** — upload any image and ask about it
* 🎙️ **Voice input** — speak your message using Web Speech API
* 📝 **Markdown rendering** with syntax-highlighted code blocks
* 💾 **Local conversation history** (stored in browser)
* ☁️ **Deployed on Cloud Run** — serverless and scalable

---

## 🗂️ Project Structure

```text
aura-ai/
├── app.py                  # Flask backend — Gemini API integration
├── requirements.txt        # Python dependencies
├── Dockerfile              # Container config for Cloud Run
├── .gcloudignore           # Files excluded from Google Cloud deployment
├── .gitignore
├── README.md
├── templates/
│   └── index.html          # Full-page UI template
└── static/
    ├── css/
    │   └── style.css       # All styling
    └── js/
        └── app.js          # Frontend logic (chat, image, voice)
```

---

## 🔧 Local Setup

### Prerequisites

* Python 3.11+
* A **Gemini API key** from [Google AI Studio](https://aistudio.google.com/)

### Steps

```bash
# 1. Clone the repo
git clone https://github.com/pavithra77-r/Aura-ai.git
cd Aura-ai

# 2. Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Set your Gemini API key
export GEMINI_API_KEY="your_api_key_here"  # Linux/Mac
# set GEMINI_API_KEY=your_api_key_here     # Windows

# 5. Run locally
python app.py
```

Open `http://localhost:8080` in your browser.

---

## ☁️ Deploy to Google Cloud Run

### Step 1 — Get a Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/)
2. Click **"Get API Key"** → **"Create API Key"**
3. Copy the key

### Step 2 — Set Up Google Cloud

1. Go to [Google Cloud](https://cloud.google.com/)
2. Install the [Google Cloud SDK](https://cloud.google.com/sdk/docs/install)
3. Authenticate:

```bash
gcloud auth login
gcloud config set project YOUR_PROJECT_ID
```

### Step 3 — Enable Required APIs

```bash
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable containerregistry.googleapis.com
```

### Step 4 — Deploy

```bash
gcloud run deploy aura-ai \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY="your_api_key_here" \
  --memory 512Mi \
  --cpu 1 \
  --min-instances 0 \
  --max-instances 5 \
  --port 8080
```

After deployment, you'll get a URL similar to:

```text
https://aura-ai-xxxxxxxx-uc.a.run.app
```

---

## 🤖 Tech Stack

| Layer     | Technology                  |
| --------- | --------------------------- |
| AI Model  | Google Gemini 2.5 Flash     |
| Backend   | Python + Flask              |
| Container | Docker                      |
| Hosting   | Google Cloud Run            |
| Frontend  | Vanilla HTML/CSS/JavaScript |

---

## 📡 API Endpoints

| Endpoint         | Method | Description                      |
| ---------------- | ------ | -------------------------------- |
| `/`              | GET    | Main chat interface              |
| `/chat`          | POST   | Send message and get AI response |
| `/analyze-image` | POST   | Analyze an uploaded image        |
| `/health`        | GET    | Health check for Cloud Run       |

---

## 🔑 Environment Variables

| Variable         | Required | Description                   |
| ---------------- | -------- | ----------------------------- |
| `GEMINI_API_KEY` | ✅ Yes    | Your Google AI Studio API key |
| `PORT`           | Auto-set | Port used by the application  |

> **Security:** Never commit your API key or `.env` file to GitHub. Store sensitive credentials using environment variables.

---

## 👩‍💻 Author

**Pavithra R**

Computer Science Engineering Student | AI & Machine Learning Enthusiast

[GitHub](https://github.com/pavithra77-r)
