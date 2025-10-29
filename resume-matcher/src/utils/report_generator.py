from fpdf import FPDF
from datetime import datetime
import os

class ReportGenerator:
    def __init__(self, match_data):
        self.match_data = match_data
        self.pdf = FPDF()
        
    def generate_report(self):
        # Add a page
        self.pdf.add_page()
        
        # Set font
        self.pdf.set_font('Arial', 'B', 16)
        
        # Title
        self.pdf.cell(0, 10, 'AI Resume Match Report', 0, 1, 'C')
        self.pdf.ln(10)
        
        # Date
        self.pdf.set_font('Arial', '', 12)
        self.pdf.cell(0, 10, f'Generated on: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}', 0, 1, 'R')
        self.pdf.ln(10)
        
        # Match Score
        self.pdf.set_font('Arial', 'B', 14)
        self.pdf.cell(0, 10, 'Match Score', 0, 1, 'L')
        self.pdf.set_font('Arial', '', 12)
        self.pdf.cell(0, 10, f'{self.match_data["match_percentage"]}%', 0, 1, 'L')
        self.pdf.ln(5)
        
        # Common Keywords
        self.pdf.set_font('Arial', 'B', 14)
        self.pdf.cell(0, 10, 'Common Keywords', 0, 1, 'L')
        self.pdf.set_font('Arial', '', 12)
        if self.match_data.get('common_keywords'):
            for keyword in self.match_data['common_keywords']:
                self.pdf.cell(0, 10, f'• {keyword}', 0, 1, 'L')
        else:
            self.pdf.cell(0, 10, 'No common keywords found', 0, 1, 'L')
        self.pdf.ln(5)
        
        # Missing Keywords
        self.pdf.set_font('Arial', 'B', 14)
        self.pdf.cell(0, 10, 'Missing Keywords', 0, 1, 'L')
        self.pdf.set_font('Arial', '', 12)
        if self.match_data.get('missing_keywords'):
            for keyword in self.match_data['missing_keywords']:
                self.pdf.cell(0, 10, f'• {keyword}', 0, 1, 'L')
        else:
            self.pdf.cell(0, 10, 'No missing keywords detected', 0, 1, 'L')
        self.pdf.ln(5)
        
        # Summary
        self.pdf.set_font('Arial', 'B', 14)
        self.pdf.cell(0, 10, 'Summary', 0, 1, 'L')
        self.pdf.set_font('Arial', '', 12)
        if self.match_data.get('summary'):
            # Split summary into lines to prevent text overflow
            lines = self.split_text_to_lines(self.match_data['summary'], 80)
            for line in lines:
                self.pdf.cell(0, 10, line, 0, 1, 'L')
                
        # Add signature if provided
        if self.match_data.get('signature'):
            self.pdf.ln(10)
            self.pdf.set_font('Arial', 'B', 14)
            self.pdf.cell(0, 10, 'Signature', 0, 1, 'L')
            self.pdf.image(self.match_data['signature'], x=10, y=None, w=50)
            
        return self.pdf
        
    def split_text_to_lines(self, text, max_chars):
        """Split text into lines of maximum length to prevent text overflow"""
        words = text.split()
        lines = []
        current_line = []
        current_length = 0
        
        for word in words:
            if current_length + len(word) + 1 <= max_chars:
                current_line.append(word)
                current_length += len(word) + 1
            else:
                lines.append(' '.join(current_line))
                current_line = [word]
                current_length = len(word)
                
        if current_line:
            lines.append(' '.join(current_line))
            
        return lines