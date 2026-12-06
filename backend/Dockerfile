#download the base image 
FROM python:3.12-slim

#env for the runner
ENV PYTHONUNBUFFERED=1

#update the
RUN apt-get update -y && \
    rm -rf /var/lib/apt/lists/*

#create a working directory for the app
WORKDIR /app

#copy requirements from local to docker runnner
COPY requirements.txt .

#downlaod all the required library
RUN pip install --no-cache-dir -r requirements.txt

#copy actual code to the system
COPY main.py .

#expose port for access
EXPOSE 8000

#run the gunicorn system
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
