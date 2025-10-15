from datetime import datetime
from pymongo import MongoClient
import os

# Use configured MONGO_URI, default to local
MONGO_URI = os.environ.get('MONGO_URI', 'mongodb://localhost:27017/rtsp_app')
client = MongoClient(MONGO_URI)
db = client.get_default_database()

def overlays_collection():
    """
    Return the overlays collection handle.
    Use this function across routes to avoid global coupling in tests.
    """
    return db.overlays

def serialize(doc):
    """
    Convert a pymongo document into JSON-safe dict by stringifying _id.
    Note: does not clone deeply; callers should avoid mutating the original doc.
    """
    if not doc:
        return None
    doc['_id'] = str(doc['_id'])
    return doc
