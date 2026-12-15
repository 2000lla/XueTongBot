FROM python:3.12-slim
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1
WORKDIR /app
COPY requirements.txt ./
RUN pip install --no-cache-dir --require-hashes -r requirements.txt \
    && groupadd -g 10001 questionbank && useradd -u 10001 -g questionbank questionbank
COPY . .
RUN BANK_DEBUG=1 python manage.py collectstatic --noinput \
    && mkdir -p /data && chown questionbank:questionbank /data
ENV BANK_DATA_DIR=/data
USER questionbank
EXPOSE 8000
CMD ["gunicorn", "config.wsgi:application", "--bind", "0.0.0.0:8000", "--workers", "1", "--threads", "2", "--timeout", "60", "--no-control-socket", "--access-logfile", "-", "--error-logfile", "-"]
