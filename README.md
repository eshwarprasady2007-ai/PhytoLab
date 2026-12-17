# 🌿 PhytoLab – AI-Powered Plant Disease Detection System

**Detect Early. Protect Crops. Grow Better.**

PhytoLab is an AI-powered plant disease detection platform designed to help farmers, agricultural students, and researchers identify plant diseases through leaf image analysis.

By combining Machine Learning, Deep Learning, and Computer Vision, PhytoLab provides automated disease recognition, confidence-based predictions, and useful crop care recommendations.

## 🚀 Project Overview

Plant diseases are one of the major challenges affecting agricultural productivity. Early identification is essential to prevent crop damage, reduce losses, and improve farming efficiency.

PhytoLab aims to simplify plant disease identification through an intelligent web-based platform.

Users can upload plant leaf images and receive AI-generated disease predictions, confidence scores, and relevant treatment information.

## ✨ Key Features

- 🌱 **Plant Disease Detection** – Identify plant diseases using leaf images.
- 🤖 **AI-Powered Recognition** – Uses machine learning and deep learning models.
- 📸 **Image Upload** – Upload leaf images for disease diagnosis.
- 📊 **Confidence Scoring** – View prediction confidence levels.
- 🔬 **Disease Information** – Understand detected diseases and their causes.
- 💊 **Treatment Recommendations** – Explore suggested disease management and care.
- 📂 **Batch Image Processing** – Analyze multiple plant images.
- 👤 **User Authentication** – Secure user registration and login.
- 📜 **Diagnosis History** – Access previously analyzed plant images and results.
- 🌐 **Multilingual Support** – Supports multiple languages.
- 📱 **Responsive Interface** – Access the platform across different devices.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Python | Core programming language |
| Flask | Backend web framework |
| TensorFlow / Keras | Deep learning |
| NumPy | Numerical computation |
| Pillow | Image processing |
| HTML, CSS, JavaScript | Frontend development |
| Bootstrap | Responsive UI |
| SQLite / SQLAlchemy | Database management |
| Celery | Background task processing |
| Redis | Task queue and caching |
| Google Gemini AI | Optional AI-powered analysis |
| Docker | Application deployment |

## 🧠 How It Works

1. **Upload Image:** The user uploads a plant leaf image.
2. **Image Processing:** The system validates and preprocesses the image.
3. **AI Prediction:** The trained deep learning model analyzes the image.
4. **Disease Identification:** The system predicts the possible plant disease.
5. **Confidence Analysis:** A confidence score is generated.
6. **Recommendations:** Relevant disease information and care guidance are displayed.

## 🔄 System Workflow

```text
       User
        |
        ▼
  Upload Leaf Image
        |
        ▼
  Image Preprocessing
        |
        ▼
  Deep Learning Model
        |
        ▼
  Disease Classification
        |
        ▼
  Confidence Analysis
        |
        ▼
  Disease Information
        |
        ▼
  Treatment & Care Guidance
```

## 📂 Project Structure

```text
PhytoLab/
│
├── app/
│   ├── assets/
│   │   ├── models/
│   │   └── plant_disease.json
│   │
│   ├── controllers/
│   ├── services/
│   ├── static/
│   ├── templates/
│   ├── config.py
│   ├── models.py
│   └── utils.py
│
├── scripts/
├── tests/
│
├── .env.example
├── Dockerfile
├── requirements.txt
├── pyproject.toml
├── run.py
└── README.md
```

## ⚙️ Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/eshwarprasady2007-ai/PhytoLab.git
```

### 2. Navigate to the Project Directory

```bash
cd PhytoLab
```

### 3. Create a Virtual Environment

```bash
python -m venv .venv
```

Activate it on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Activate it on Linux/macOS:

```bash
source .venv/bin/activate
```

### 4. Install Dependencies

```bash
pip install -r requirements.txt
```

### 5. Configure Environment Variables

Create your environment file:

```powershell
Copy-Item .env.example .env
```

Configure the required values in `.env`.

Example:

```env
FLASK_SECRET_KEY=your_secret_key
GEMINI_API_KEY=your_gemini_api_key
```

Keep your API keys private. Never commit your actual `.env` file to GitHub.

### 6. Run the Application

```bash
python run.py
```

Open your browser and visit:

```text
http://127.0.0.1:5000
```

## 🐳 Docker Deployment

Build the Docker image:

```bash
docker build -t phytolab .
```

Run the container:

```bash
docker run --rm -p 7860:7860 phytolab
```

## 🧪 Testing

Run the test suite:

```bash
python -m pytest -q
```

Run tests with coverage:

```bash
python -m pytest --cov=app --cov-report=term-missing
```

## 🎯 Project Objectives

- Make plant disease identification easier and faster.
- Support farmers with AI-powered agricultural insights.
- Encourage early detection of crop diseases.
- Reduce potential agricultural losses through timely awareness.
- Apply Artificial Intelligence to real-world agricultural challenges.
- Explore practical applications of computer vision and deep learning.

## 🔮 Future Enhancements

- 📱 Android mobile application.
- 🌦️ Weather-based disease risk prediction.
- 🗺️ Location-based crop disease alerts.
- 🗣️ Voice-based agricultural assistant.
- 🇮🇳 Regional language support for Indian farmers.
- 📈 Crop health monitoring dashboard.
- 🧠 Improved disease detection using advanced deep learning models.
- 🌾 Personalized recommendations based on crop type and location.
- 📊 Agricultural analytics and disease outbreak monitoring.

## 👨‍💻 Developer

**Eshwar Prasad**

GitHub: [@eshwarprasady2007-ai](https://github.com/eshwarprasady2007-ai)

Project Repository: [PhytoLab](https://github.com/eshwarprasady2007-ai/PhytoLab)

## 📜 License

This project is developed for educational, research, and agricultural technology purposes. Refer to the repository's license for usage and distribution terms.

---

⭐ If you find PhytoLab useful, consider giving this repository a star!

**PhytoLab – Smart AI for Healthier Crops and Better Agriculture.**
