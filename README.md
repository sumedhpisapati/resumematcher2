# Resume Matcher 🎯

An end-to-end intelligent matching engine designed to evaluate candidate resumes against target Job Descriptions (JDs). Built using Python, natural language processing, and semantic analysis to provide actionable match scores and detailed skills gap breakdowns.

---

## 🌟 Key Features

* **Parser & Extractor:** Parses resumes and job descriptions (PDF, DOCX, TXT) into structured text format.
* **Semantic Vector Matching:** Employs embedding models to calculate semantic similarities beyond simple keyword matching.
* **Keyword & Skill Extraction:** Automatically identifies missing technical skills, domain tools, and relevant qualifications.
* **Match Score Dashboard:** Interactive web dashboard displaying fit percentage, matched skills, and recommendations.

---

## 🛠️ Tech Stack

* **Language:** Python 3.10+
* **NLP & ML:** PyTorch, Hugging Face Transformers, spaCy, Scikit-Learn
* **Data & Utilities:** Pandas, NumPy, PyPDF2 / pdfplumber
* **UI & Frontend:** Streamlit
* **Environment:** Virtualenv / Conda

---

## 🏗️ Architecture & Pipeline

```
[ Resume File ]  ---> [ PDF/Text Parser ] ---> [ Text Preprocessing & Tokenization ]
                                                             |
                                                             v
[ Job Description ] -> [ PDF/Text Parser ] ---> [ Vector Embedding & Similarity ]
                                                             |
                                                             v
                                                  [ Streamlit Dashboard ]

```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have Python 3.10 or higher installed.

```bash
python --version

```

### Installation

1. **Clone the repository:**
```bash
git clone https://github.com/your-username/resume-matcher.git
cd resume-matcher

```


2. **Create a virtual environment:**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

```


3. **Install dependencies:**
```bash
pip install -r requirements.txt
python -m spacy download en_core_web_sm

```



---

## 💻 Usage

1. **Launch the Streamlit app:**
```bash
streamlit run app.py

```


2. **Using the app:**
* Upload your resume file (`.pdf` or `.docx`).
* Paste the target Job Description or upload the job file.
* View your match score percentage, missing key skills, and tailored suggestions for optimization.



---

## 📊 Sample Output

* **Overall Match Score:** 84%
* **Matched Skills:** `Python`, `PyTorch`, `PostgreSQL`, `Docker`
* **Missing Keywords:** `Kubernetes`, `CI/CD`, `AWS`

---

## 🤝 Contributing

Contributions are welcome! Please feel free to open an Issue or submit a Pull Request.
