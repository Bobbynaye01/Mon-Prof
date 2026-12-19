# Voix en direct (Estelle et Victor) pour les réponses de l'IA. Envoyé par outils/voix/en-ligne.sh.
FROM python:3.12-slim
RUN pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu && pip install --no-cache-dir "pocket-tts==4.0.1" "tokenizers<1" soundfile num2words
RUN useradd -m -u 1000 user
USER user
WORKDIR /home/user/app/outils/voix
COPY --chown=user voix.py voix-francaises.json ./
COPY --chown=user etats /home/user/etats
# Modèle léger : assez rapide pour répondre en direct sur le matériel gratuit.
ENV HOTE=0.0.0.0 MODELE=french ETATS=/home/user/etats PYTHONUNBUFFERED=1
EXPOSE 7860
CMD ["python", "voix.py", "servir", "--port", "7860"]
