# ResumeAI

**"Understand your resume. Refine your story. Optimize with intelligence."**

ResumeAI is a premium, production-quality AI + ML resume optimization platform. It reconstructs the content and visual design of your resume, provides general professional improvements, and utilizes a genuine ML classifier to tailor optimizations specifically to targeted Job Descriptions.

## Core Flow & Architecture

The application operates as a 5-step intuitive wizard:

1. **Upload Resume**: Extracts structured content AND visual formatting (fonts, colors, margins) from PDFs and DOCX files.
2. **Intelligence Screen**: Displays the reconstructed resume model and generates general baseline improvements using a strict anti-hallucination engine.
3. **Optional JD Input**: Users can paste a targeted job description.
4. **JD Intelligence & ML Role Classification**: Uses a trained ML pipeline (TF-IDF + Logistic Regression) to predict the most relevant job role based on your resume, alongside strict JD parsing.
5. **JD-Aware Optimization**: Compares the resume against the JD, generating tailored bullet optimizations. The user explicitly controls every change (Original → Proposed → Accept) before the system synthesizes the final document.

### Tech Stack
* **Frontend**: React + TypeScript with a premium macOS-inspired Liquid Glass aesthetic (backdrop blurs, subtle gradients, editorial typography).
* **ML Backend**: Python 3, FastAPI, scikit-learn, pdfplumber (for visual extraction).
* **Data Backend**: Java 21, Spring Boot, PostgreSQL (Architecture designed for secure enterprise persistence).

### Hallucination Guardrails
The optimization engine actively blocks any generated content that introduces unverified skills, companies, or technologies. It enforces a "Grounding" validation step post-generation.

## Setup & Running

**Start the ML Backend**
```bash
cd ml
pip install -r requirements.txt
python -m uvicorn main:app --host 0.0.0.0 --port 8000
```

**Start the Frontend**
```bash
cd frontend
npm install
npm run build
npx serve -s build -l 3000
```
# Resume_Optimizer
# Resume_Optimizer
