import os

class Config:
	# Secret key for sessions (override in production via environment variable)
	SECRET_KEY = os.environ.get('SECRET_KEY', 'dev-secret-key')
	# Max upload size: 8 MB
	MAX_CONTENT_LENGTH = int(os.environ.get('MAX_CONTENT_LENGTH', 8 * 1024 * 1024))

	# Other configuration placeholders
	DEBUG = os.environ.get('FLASK_DEBUG', '1') == '1'