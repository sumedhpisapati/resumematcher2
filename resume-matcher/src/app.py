from flask import Flask, render_template, request, jsonify, send_file
import os
import tempfile
from datetime import datetime

# Try to import the real matcher and report generator. If dependencies are missing
# (e.g. heavy ML packages not installed), fall back to a lightweight stub so
# the app can run locally for demo/polishing the UI.
try:
    from utils.matcher import match_resumes  # may fail if packages not installed
except Exception:
    match_resumes = None

try:
    from utils.report_generator import ReportGenerator
except Exception:
    ReportGenerator = None
from config import Config
import os
import tempfile
from datetime import datetime

app = Flask(__name__)
app.config.from_object(Config)

# Create a temporary directory for reports if it doesn't exist
TEMP_DIR = os.path.join(tempfile.gettempdir(), 'resume_matcher_reports')
if not os.path.exists(TEMP_DIR):
    os.makedirs(TEMP_DIR)

# Lightweight fallback matcher used when the real matcher cannot be imported.
def _fallback_matcher(resume_file, job_description):
    # resume_file is a werkzeug FileStorage; we won't fully parse heavy formats here.
    # Produce deterministic dummy outputs based on filename and job_description length.
    name = getattr(resume_file, 'filename', 'uploaded_resume')
    score = min(95, max(30, int(len(job_description) % 40 + 50)))
    common = [w for w in ['Python', 'SQL', 'NLP', 'TensorFlow', 'scikit-learn'] if w.lower() in job_description.lower()]
    missing = [w for w in ['AWS', 'Docker', 'Kubernetes', 'Spark', 'React.js'] if w not in common]
    summary = f"Auto-generated demo summary for {name}. This is a fallback response because the full matcher is not available in the environment."
    return {
        'match_percentage': float(score),
        'common_keywords': common,
        'missing_keywords': missing[:5],
        'summary': summary,
    }

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/match', methods=['POST'])
def match():
    resume = request.files['resume']
    job_description = request.form['job_description']
    signature = request.form.get('signature', '')  # Get signature if provided
    # Use the real matcher if available, otherwise the fallback stub
    if match_resumes:
        try:
            results = match_resumes(resume, job_description)
        except Exception as e:
            # If the real matcher errors at runtime, fallback to demo output
            results = _fallback_matcher(resume, job_description)
            results['error'] = f'Matcher failed: {str(e)}'
    else:
        results = _fallback_matcher(resume, job_description)

    # Add signature to results for report generation
    results['signature'] = signature
    
    # Generate a unique report ID
    report_id = datetime.now().strftime('%Y%m%d_%H%M%S')
    results['report_id'] = report_id
    
    # Store results temporarily for report generation if ReportGenerator is available
    temp_file = os.path.join(TEMP_DIR, f'results_{report_id}.pdf')
    if ReportGenerator:
        try:
            report_gen = ReportGenerator(results)
            pdf = report_gen.generate_report()
            pdf.output(temp_file)
        except Exception:
            # Fail gracefully if PDF generation fails
            if os.path.exists(temp_file):
                try:
                    os.remove(temp_file)
                except Exception:
                    pass
    
    return jsonify(results)

@app.route('/download-report/<report_id>', methods=['GET'])
def download_report(report_id):
    report_file = os.path.join(TEMP_DIR, f'results_{report_id}.pdf')
    if os.path.exists(report_file):
        return send_file(
            report_file,
            mimetype='application/pdf',
            as_attachment=True,
            attachment_filename=f'resume_analysis_{report_id}.pdf'
        )
    else:
        return jsonify({'error': 'Report not found'}), 404

@app.after_request
def add_cors_headers(response):
    response.headers['Access-Control-Allow-Origin'] = '*'
    response.headers['Access-Control-Allow-Methods'] = 'POST, GET, OPTIONS'
    response.headers['Access-Control-Allow-Headers'] = 'Content-Type'
    return response

if __name__ == '__main__':
    app.run(debug=True)