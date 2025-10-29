import re

def parse_resume(resume_text):
    # Extract relevant information from the resume text
    name = extract_name(resume_text)
    email = extract_email(resume_text)
    phone = extract_phone(resume_text)
    skills = extract_skills(resume_text)
    
    return {
        'name': name,
        'email': email,
        'phone': phone,
        'skills': skills
    }

def extract_name(resume_text):
    # Simple regex to find name (assumes name is the first line)
    lines = resume_text.splitlines()
    return lines[0].strip() if lines else None

def extract_email(resume_text):
    # Regex to find email addresses
    email_pattern = r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}'
    match = re.search(email_pattern, resume_text)
    return match.group(0) if match else None

def extract_phone(resume_text):
    # Regex to find phone numbers (simple pattern)
    phone_pattern = r'\+?\d[\d -]{8,}\d'
    match = re.search(phone_pattern, resume_text)
    return match.group(0) if match else None

def extract_skills(resume_text):
    # Placeholder for skills extraction logic
    # This could be improved with NLP techniques
    skills_section = re.findall(r'Skills:?(.*?)(?:\n|$)', resume_text, re.DOTALL)
    return skills_section[0].strip().split(',') if skills_section else []