import sys
import json
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(BASE_DIR))

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"success": False, "error": "No image path specified"}))
        return

    image_path = sys.argv[1]
    crop_hint = sys.argv[2] if len(sys.argv) > 2 else "Wheat"

    token = os.getenv("HF_TOKEN")
    env_file = BASE_DIR / ".env"
    if not token and env_file.exists():
        from dotenv import load_dotenv
        load_dotenv(env_file)

    try:
        from predictor import DiseasePredictor
        model = DiseasePredictor()
        res = model.predict(image_path, crop_hint)
        print(json.dumps(res))
        return
    except Exception as e:
        sys.stderr.write(f"Predictor exception: {str(e)}\n")
        print(json.dumps({
            "success": False,
            "error": f"AI Disease Predictor execution failed: {str(e)}"
        }))

if __name__ == "__main__":
    main()
