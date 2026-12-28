import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()

class LLM:
    def __init__(self, model="qwen/qwen3.8-27b"):
        self.model = model

        api_key = os.getenv("GROQ_KEY")
        if not api_key:
            raise RuntimeError("GROQ_KEY environment variable is missing")

        self.client = Groq(api_key=api_key)

    def invoke(self, sys_prompt: str, user_prompt: str) -> str:
        completion = self.client.chat.completions.create(
            model=self.model,
            messages=[
                {"role": "system", "content": sys_prompt},
                {"role": "user", "content": user_prompt},
            ],
            response_format={"type": "json_object"},
            temperature=0.2,
            max_tokens=800#this is the limitation need more tokens till like 1500+
        )

        content = completion.choices[0].message.content

        if not content or not content.strip():
            raise ValueError("Groq returned an empty response")

        return content


llm = LLM()
