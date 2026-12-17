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
