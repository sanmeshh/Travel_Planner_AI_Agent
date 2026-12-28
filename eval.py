import os
from dotenv import load_dotenv
import time

load_dotenv(override=True)
os.environ["LANGSMITH_ENDPOINT"] = "https://aws.api.smith.langchain.com"
os.environ["LANGCHAIN_ENDPOINT"] = "https://aws.api.smith.langchain.com"

from langsmith import Client, evaluate
from graph.workflow import app # replace 'graph' if your compiled variable has a different name

ls_client = Client(api_url="https://aws.api.smith.langchain.com")

def target(inputs: dict) -> dict:
    time.sleep(30)  
    return app.invoke(inputs)

if __name__ == "__main__":
    evaluate(
        target,
        data="first-dataset",
        experiment_prefix="v2-baseline",
        max_concurrency=1,
        client=ls_client
    )


