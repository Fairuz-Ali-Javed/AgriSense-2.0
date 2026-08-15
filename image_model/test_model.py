from pathlib import Path

from predictor import DiseasePredictor


# ============================================================
# IMAGE PATH
# ============================================================

BASE_DIR = Path(__file__).resolve().parent

IMAGE_PATH = (
    BASE_DIR.parent /
    "test_images" /
    "image.png"
)


# ============================================================
# MAIN
# ============================================================

def main():

    print("\n")
    print("=" * 60)
    print("AGRISENSE - PLANT DISEASE DETECTION")
    print("=" * 60)

    print("\nImage:")
    print(IMAGE_PATH)


    # --------------------------------------------------------
    # Check image
    # --------------------------------------------------------

    if not IMAGE_PATH.exists():

        print("\nERROR:")
        print(
            f"Image does not exist: {IMAGE_PATH}"
        )

        return


    # --------------------------------------------------------
    # Initialize model
    # --------------------------------------------------------

    try:

        model = DiseasePredictor()

    except Exception as e:

        print("\nMODEL INITIALIZATION ERROR:")
        print(e)

        return


    # --------------------------------------------------------
    # Prediction
    # --------------------------------------------------------

    try:

        result = model.predict(
            IMAGE_PATH
        )


        print("\n")
        print("=" * 60)
        print("DISEASE PREDICTION RESULT")
        print("=" * 60)


        # ----------------------------------------------------
        # Print result
        # ----------------------------------------------------

        if result["success"]:

            data = result["data"]

            print(
                f"\nCrop: "
                f"{data.get('crop', 'Unknown')}"
            )

            print(
                f"Disease: "
                f"{data.get('disease', 'Unknown')}"
            )

            print(
                f"Confidence: "
                f"{data.get('confidence', 0)}%"
            )


            print("\nSymptoms:")

            for symptom in data.get(
                "symptoms",
                []
            ):

                print(
                    f"- {symptom}"
                )


            print("\nWhat to do:")

            for recommendation in data.get(
                "what_to_do",
                []
            ):

                print(
                    f"- {recommendation}"
                )


            print("\nWhat NOT to do:")

            for warning in data.get(
                "what_not_to_do",
                []
            ):

                print(
                    f"- {warning}"
                )


            print("\nPrevention:")

            for prevention in data.get(
                "prevention",
                []
            ):

                print(
                    f"- {prevention}"
                )


            print("\nExplanation:")

            print(
                data.get(
                    "explanation",
                    ""
                )
            )


        else:

            print(
                "\nModel response error:"
            )

            print(
                result.get(
                    "error"
                )
            )

            print(
                "\nRaw response:"
            )

            print(
                result.get(
                    "raw_response",
                    ""
                )
            )


        print("\n")
        print("=" * 60)


    except Exception as e:

        print("\n")
        print("=" * 60)
        print("ERROR")
        print("=" * 60)

        print(e)

        print("=" * 60)


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":

    main()