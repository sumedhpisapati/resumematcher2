import unittest
from src.utils.matcher import match_resumes

class TestMatcher(unittest.TestCase):

    def test_match_resumes(self):
        resume = "Software engineer with experience in Python and Flask."
        job_description = "Looking for a Python developer with Flask experience."
        result = match_resumes(resume, job_description)
        self.assertTrue(result['match_score'] > 0.5)  # Assuming a score above 0.5 indicates a good match

    def test_no_match(self):
        resume = "Experienced chef with skills in Italian cuisine."
        job_description = "Seeking a software engineer with Java experience."
        result = match_resumes(resume, job_description)
        self.assertTrue(result['match_score'] < 0.5)  # Assuming a score below 0.5 indicates a poor match

if __name__ == '__main__':
    unittest.main()