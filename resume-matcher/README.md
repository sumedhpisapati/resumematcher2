# Resume Matcher

## Overview
The Resume Matcher is an AI-powered web application that matches resumes with job descriptions using semantic similarity. It leverages Flask for the backend and HTML/CSS/JavaScript for the frontend, utilizing Sentence Transformers for the AI model.

## Features
- Upload resumes and job descriptions
- AI-powered matching based on semantic similarity
- User-friendly interface

## Installation

1. Clone the repository:
   ```
   git clone <repository-url>
   cd resume-matcher
   ```

2. Create a virtual environment:
   ```
   python -m venv venv
   source venv/bin/activate  # On Windows use `venv\Scripts\activate`
   ```

3. Install the required packages:
   ```
   pip install -r requirements.txt
   ```

4. Set up environment variables in the `.env` file.

## Usage

1. Run the application:
   ```
   python src/app.py
   ```

2. Open your browser and go to `http://127.0.0.1:5000`.

## Directory Structure
- `src/`: Contains the main application code.
- `tests/`: Contains unit tests for the application.
- `requirements.txt`: Lists the required Python libraries.
- `.env`: Contains environment variables.
- `.gitignore`: Specifies files to be ignored by Git.

## License
This project is licensed under the MIT License.