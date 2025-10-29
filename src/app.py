from flask import Flask, request, jsonify
from flask_cors import CORS  # Add CORS support
import os
from werkzeug.utils import secure_filename
import pdfminer.high_level
import docx2txt
from sentence_transformers import SentenceTransformer
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
import nltk
from nltk.tokenize import word_tokenize
from nltk.corpus import stopwords
import re

app = Flask(__name__)
CORS(app)  # Enable CORS for all routes

# Download required NLTK data
nltk.download('punkt')
nltk.download('stopwords')
nltk.download('averaged_perceptron_tagger')

# Initialize the transformer model
model = SentenceTransformer('all-MiniLM-L6-v2')

# Configuration
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
app.config['UPLOAD_FOLDER'] = 'uploads'
ALLOWED_EXTENSIONS = {'pdf', 'docx'}

# Create uploads folder if it doesn't exist
if not os.path.exists(app.config['UPLOAD_FOLDER']):
    os.makedirs(app.config['UPLOAD_FOLDER'])

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def extract_text_from_pdf(pdf_path):
    """Extract text from PDF using pdfminer.six"""
    try:
        text = pdfminer.high_level.extract_text(pdf_path)
        return text.strip()
    except Exception as e:
        return f"Error extracting PDF text: {str(e)}"

def extract_text_from_docx(docx_path):
    """Extract text from DOCX using docx2txt"""
    try:
        text = docx2txt.process(docx_path)
        return text.strip()
    except Exception as e:
        return f"Error extracting DOCX text: {str(e)}"

def extract_keywords(text):
    """Extract important keywords from text"""
    # Tokenize and tag parts of speech
    tokens = word_tokenize(text.lower())
    tagged = nltk.pos_tag(tokens)
    
    # Keep only nouns, verbs, and adjectives
    important_tags = ['NN', 'NNS', 'NNP', 'NNPS', 'VB', 'VBD', 'VBG', 'VBN', 'VBP', 'VBZ', 'JJ', 'JJR', 'JJS']
    keywords = [word for word, tag in tagged if tag in important_tags]
    
    # Remove stopwords and short words
    stop_words = set(stopwords.words('english'))
    keywords = [word for word in keywords if word not in stop_words and len(word) > 2]
    
    # Return unique keywords
    return list(set(keywords))

def calculate_similarity(text1, text2):
    """Calculate semantic similarity between two texts"""
    # Generate embeddings
    embedding1 = model.encode([text1])[0]
    embedding2 = model.encode([text2])[0]
    
    # Calculate cosine similarity
    similarity = cosine_similarity([embedding1], [embedding2])[0][0]
    
    return similarity

def analyze_match(resume_text, job_description):
    """Analyze the match between resume and job description"""
    # Extract keywords
    resume_keywords = extract_keywords(resume_text)
    job_keywords = extract_keywords(job_description)
    
    # Find common and missing keywords
    common_keywords = list(set(resume_keywords) & set(job_keywords))
    missing_keywords = list(set(job_keywords) - set(resume_keywords))
    
    # Calculate semantic similarity
    similarity_score = calculate_similarity(resume_text, job_description)
    match_percentage = round(similarity_score * 100, 2)
    
    # Generate summary
    if match_percentage >= 80:
        summary = "Excellent match! The resume strongly aligns with the job requirements."
    elif match_percentage >= 60:
        summary = "Good match! The resume matches many of the job requirements."
    elif match_percentage >= 40:
        summary = "Fair match. Some alignment with job requirements, but significant gaps exist."
    else:
        summary = "Low match. The resume may need significant updates to align with this role."
    
    return {
        'match_percentage': match_percentage,
        'common_keywords': common_keywords,
        'missing_keywords': missing_keywords,
        'summary': summary
    }

@app.route('/upload', methods=['POST'])
def upload_file():
    # Check if job description is provided
    if 'job_description' not in request.form:
        return jsonify({'error': 'No job description provided'}), 400
    
    job_description = request.form['job_description']

    # Check if resume file is provided
    if 'resume' not in request.files:
        return jsonify({'error': 'No resume file provided'}), 400
    
    file = request.files['resume']
    
    if file.filename == '':
        return jsonify({'error': 'No selected file'}), 400

    if not allowed_file(file.filename):
        return jsonify({'error': 'File type not allowed. Please upload PDF or DOCX'}), 400

    try:
        # Secure the filename and save the file
        filename = secure_filename(file.filename)
        filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
        file.save(filepath)

        # Extract text based on file type
        if filename.endswith('.pdf'):
            resume_text = extract_text_from_pdf(filepath)
        else:  # docx
            resume_text = extract_text_from_docx(filepath)

        # Clean up - remove uploaded file after extraction
        os.remove(filepath)

        # Analyze the match
        analysis_result = analyze_match(resume_text, job_description)

        # Return the complete response
        return jsonify({
            'status': 'success',
            'match_percentage': analysis_result['match_percentage'],
            'common_keywords': analysis_result['common_keywords'],
            'missing_keywords': analysis_result['missing_keywords'],
            'summary': analysis_result['summary'],
            'resume_text': resume_text,
            'job_description': job_description
        })

    except Exception as e:
        # Clean up in case of error
        if os.path.exists(filepath):
            os.remove(filepath)
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(port=5000, debug=True)