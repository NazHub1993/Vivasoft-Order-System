import os 
from dotenv import load_dotenv
load_dotenv()
from supabase import create_client

def get_db():
    return create_client(
        os.environ["SUPABASE_URL"],
        os.environ["SUPABASE_SECRET_KEY"]
    )