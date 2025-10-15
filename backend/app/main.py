from dotenv import load_dotenv
load_dotenv()  # <-- load backend/.env into os.environ

from flask import Flask
from routes import api
from flask_cors import CORS
import os

app = Flask(__name__)
CORS(app)
app.register_blueprint(api, url_prefix='/api')

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='0.0.0.0', port=port, debug=True)