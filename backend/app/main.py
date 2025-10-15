from dotenv import load_dotenv
load_dotenv()  # <-- load backend/.env into os.environ

from flask import Flask
from routes import api
from flask_cors import CORS
import os

app = Flask(__name__)

# Configure CORS properly for production
cors_origins = os.environ.get('CORS_ORIGINS', 'http://localhost:3000,http://localhost:5173').split(',')
CORS(app, origins=cors_origins, supports_credentials=True)

app.register_blueprint(api, url_prefix='/api')

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)