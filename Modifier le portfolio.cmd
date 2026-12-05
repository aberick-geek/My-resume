@echo off
chcp 65001 >nul
rem Ouvre lediteur du portfolio dans le navigateur (Chrome ou Edge).
cd /d "%~dp0"
echo Editeur du portfolio : http://localhost:5500/editor/
echo Laisse cette fenetre ouverte pendant que tu modifies. Ferme-la pour arreter.
start "" "http://localhost:5500/editor/"
python -m http.server 5500 --bind 127.0.0.1
if errorlevel 1 (echo. & echo Python est introuvable ou le port 5500 est deja utilise. & pause)
