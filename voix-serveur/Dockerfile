# Voix en direct pour les réponses de l'IA, sur un Space Hugging Face (type Docker, matériel gratuit).
# Copier dans le Space : ce Dockerfile, voix.py et voix-francaises.json (dossier outils/voix), phrases inutiles.
# Secret HF_TOKEN : jeton « Read » d'un compte qui a accepté les conditions de kyutai/pocket-tts (pour Victor).
# Variable ORIGINES : adresse du site, par exemple https://mon-prof-3d.vercel.app
FROM python:3.12-slim
RUN pip install --no-cache-dir torch --index-url https://download.pytorch.org/whl/cpu && pip install --no-cache-dir "pocket-tts==4.0.1" "tokenizers<1" soundfile num2words
RUN useradd -m -u 1000 user
USER user
WORKDIR /home/user/app/outils/voix
COPY --chown=user voix.py voix-francaises.json ./
ENV HOTE=0.0.0.0
EXPOSE 7860
CMD ["python", "voix.py", "servir", "--port", "7860"]
