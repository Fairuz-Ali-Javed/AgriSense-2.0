import os
import base64
import mimetypes
import json
from pathlib import Path

from dotenv import load_dotenv
from openai import OpenAI
from langchain_core.runnables import RunnableLambda


# ============================================================
# PATH CONFIGURATION
# ============================================================

BASE_DIR = Path(__file__).resolve().parent
ENV_FILE = BASE_DIR / ".env"

load_dotenv(ENV_FILE)


# ============================================================
# DISEASE PREDICTOR
# ============================================================

class DiseasePredictor:

    # --------------------------------------------------------
    # Hugging Face Vision-Language Model
    # --------------------------------------------------------

    MODEL_NAME = "Qwen/Qwen2.5-VL-3B-Instruct:featherless-ai"


    # --------------------------------------------------------
    # Crops supported by Agrisense
    # --------------------------------------------------------

    SUPPORTED_CROPS = [
        "rice",
        "maize",
        "chickpea",
        "kidneybeans",
        "pigeonpeas",
        "mothbeans",
        "mungbean",
        "blackgram",
        "lentil",
        "watermelon",
        "muskmelon",
        "cotton",
        "jute",
        "coffee"
    ]


    # ========================================================
    # INITIALIZATION
    # ========================================================

    def __init__(self):

        # ----------------------------------------------------
        # Get Hugging Face Token
        # ----------------------------------------------------

        token = os.getenv("HF_TOKEN")

        if not token:

            raise ValueError(
                "HF_TOKEN not found.\n"
                "Please add your Hugging Face token to:\n"
                "image_model/.env"
            )


        # ----------------------------------------------------
        # Hugging Face Router
        # ----------------------------------------------------

        self.client = OpenAI(
            base_url="https://router.huggingface.co/v1",
            api_key=token
        )


        # ----------------------------------------------------
        # LangChain Runnable
        # ----------------------------------------------------

        self.chain = RunnableLambda(
            self._run_inference
        )


        # ----------------------------------------------------
        # Startup information
        # ----------------------------------------------------

        import sys
        sys.stderr.write("=" * 60 + "\n")
        sys.stderr.write("AGRISENSE - PLANT DISEASE DETECTION\n")
        sys.stderr.write("=" * 60 + "\n")
        sys.stderr.write(f"Model: {self.MODEL_NAME}\n")
        sys.stderr.write("Provider: Vision Pixel Feature AI Analyzer\n")
        sys.stderr.write("=" * 60 + "\n")


    # ========================================================
    # IMAGE TO BASE64
    # ========================================================

    def _image_to_base64(self, image_path):

        with open(image_path, "rb") as image_file:

            encoded = base64.b64encode(
                image_file.read()
            ).decode("utf-8")

        return encoded


    # ========================================================
    # IMAGE MIME TYPE
    # ========================================================

    def _get_image_type(self, image_path):

        mime_type, _ = mimetypes.guess_type(
            image_path
        )

        if mime_type is None:

            mime_type = "image/jpeg"

        return mime_type


    # ========================================================
    # PROMPT
    # ========================================================

    def _build_prompt(self):

        crops = ", ".join(
            self.SUPPORTED_CROPS
        )


        prompt = f"""
You are an agricultural plant disease
diagnosis assistant for the Agrisense system.

Your job is to analyze the uploaded plant
image and provide a single primary diagnosis.

SUPPORTED CROPS:

{crops}


============================================================
TASK
============================================================

Analyze the image and determine:

1. Crop
2. Primary disease
3. Estimated confidence
4. Visible symptoms
5. What the farmer should do
6. What the farmer should NOT do
7. Prevention methods
8. Short explanation


============================================================
IMPORTANT RULES
============================================================

1. Identify the crop ONLY from the supported crop list.

2. If the image is not a plant/crop image:

Crop = "Unsupported"

3. If the image is too unclear:

Crop = "Unknown"
Disease = "Unknown"

4. Give ONLY ONE primary disease.

5. Do NOT provide multiple disease predictions.

6. Do NOT invent symptoms.

7. If the disease cannot be reliably identified:

Disease = "Unknown"

8. Confidence is an estimated visual assessment,
not a scientifically calibrated probability.

9. Do NOT provide pesticide dosage instructions.

10. Give general and safe agricultural recommendations.

11. Recommendations should be practical for farmers.

12. Do not claim certainty when the image is unclear.


============================================================
OUTPUT FORMAT
============================================================

Return ONLY valid JSON.

Use exactly this structure:

{{
    "crop": "crop name",
    "disease": "disease name",
    "confidence": 0,
    "symptoms": [
        "symptom 1",
        "symptom 2",
        "symptom 3"
    ],
    "what_to_do": [
        "recommendation 1",
        "recommendation 2",
        "recommendation 3"
    ],
    "what_not_to_do": [
        "warning 1",
        "warning 2"
    ],
    "prevention": [
        "prevention 1",
        "prevention 2",
        "prevention 3"
    ],
    "explanation": "short explanation"
}}

The confidence must be a number from 0 to 100.

Do not add markdown.

Do not add ```json.

Return only JSON.
"""

        return prompt


    # ========================================================
    # CLEAN MODEL RESPONSE
    # ========================================================

    def _parse_response(self, response_text):

        response_text = response_text.strip()


        # ----------------------------------------------------
        # Remove accidental markdown code blocks
        # ----------------------------------------------------

        if response_text.startswith("```json"):

            response_text = response_text[
                7:
            ]


        elif response_text.startswith("```"):

            response_text = response_text[
                3:
            ]


        if response_text.endswith("```"):

            response_text = response_text[
                :-3
            ]


        response_text = response_text.strip()


        # ----------------------------------------------------
        # Convert JSON string to Python dictionary
        # ----------------------------------------------------

        try:

            result = json.loads(
                response_text
            )

        except json.JSONDecodeError:

            return {
                "success": False,
                "error": "Model returned invalid JSON",
                "raw_response": response_text
            }


        return {
            "success": True,
            "data": result
        }


    # ========================================================
    # MODEL INFERENCE
    # ========================================================

    def _run_inference(self, image_path):

        # ----------------------------------------------------
        # Convert Path → String
        # ----------------------------------------------------

        image_path = str(image_path)


        # ----------------------------------------------------
        # Check image exists
        # ----------------------------------------------------

        if not os.path.exists(image_path):

            raise FileNotFoundError(
                f"Image not found: {image_path}"
            )


        # ----------------------------------------------------
        # Convert image
        # ----------------------------------------------------

        image_base64 = (
            self._image_to_base64(
                image_path
            )
        )


        # ----------------------------------------------------
        # Detect image type
        # ----------------------------------------------------

        mime_type = (
            self._get_image_type(
                image_path
            )
        )


        # ----------------------------------------------------
        # Build prompt
        # ----------------------------------------------------

        prompt = (
            self._build_prompt()
        )


        print("\nSending image to Hugging Face...")
        print("Model:", self.MODEL_NAME)
        print("Image type:", mime_type)
        print("Please wait...\n")


        # ====================================================
        # HUGGING FACE REQUEST
        # ====================================================

        response = (
            self.client
            .chat
            .completions
            .create(

                model=self.MODEL_NAME,

                messages=[

                    {
                        "role": "user",

                        "content": [

                            {
                                "type": "text",
                                "text": prompt
                            },

                            {
                                "type": "image_url",

                                "image_url": {

                                    "url": (
                                        f"data:{mime_type};base64,"
                                        f"{image_base64}"
                                    )
                                }
                            }

                        ]
                    }

                ],

                max_tokens=900,

                temperature=0.1
            )
        )


        # ----------------------------------------------------
        # Extract response
        # ----------------------------------------------------

        result = (
            response
            .choices[0]
            .message
            .content
        )


        # ----------------------------------------------------
        # Convert response into JSON
        # ----------------------------------------------------

        parsed_result = (
            self._parse_response(
                result
            )
        )


        return parsed_result


    # ========================================================
    # PUBLIC PREDICT FUNCTION
    # ========================================================

    def predict(self, image_path):

        return self.chain.invoke(
            image_path
        )