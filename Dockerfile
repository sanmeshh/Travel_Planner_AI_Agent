#base image ,refined image without the os
FROM python:3.12.4-slim

#setting the working directory
WORKDIR /app

#preventing python from writing .pyc files to disc and keep stdout unbuffered
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

#copy
COPY requirements.txt .

#run
RUN pip install -r requirements.txt

#copy all files
COPY . .

#port uvicorn will run on
EXPOSE 8000

#command
CMD ["uvicorn","api:app","--host","0.0.0.0","--port","8000"]

