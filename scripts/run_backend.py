"""Run the local backend with the project .env, including proxy settings."""
from pathlib import Path
import sys

from dotenv import load_dotenv
import uvicorn

if __name__ == "__main__":
    root = Path(__file__).resolve().parents[1]
    load_dotenv(root / ".env")
    sys.path.insert(0, str(root / "backend"))
    uvicorn.run("app.main:app", host="127.0.0.1", port=8001)
