import sqlite3
import json
from http.server import HTTPServer, BaseHTTPRequestHandler
from datetime import datetime
import os

# nom du fichier de la base de donnees
NOM_BASE = "meteo.db"

# on cree la base de donnees et la table si elles n'existent pas encore
def creer_base():
    connexion = sqlite3.connect(NOM_BASE)
    curseur = connexion.cursor()

    curseur.execute("""
        CREATE TABLE IF NOT EXISTS meteo (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            ville TEXT NOT NULL,
            pays TEXT NOT NULL,
            temperature INTEGER,
            description TEXT,
            code_meteo INTEGER,
            humidite INTEGER,
            vent INTEGER,
            visibilite REAL,
            nuages INTEGER,
            pression INTEGER,
            ressenti INTEGER,
            previsions TEXT,
            date_sauvegarde TEXT NOT NULL
        )
    """)

    # ajouter les colonnes manquantes pour les anciennes bases
    for col in ["previsions TEXT", "code_meteo INTEGER"]:
        try:
            curseur.execute("ALTER TABLE meteo ADD COLUMN " + col)
        except:
            pass

    connexion.commit()
    connexion.close()
    print("Base de donnees prete.")

# sauvegarder ou mettre a jour une meteo dans la base
def sauvegarder_meteo(donnees):
    connexion = sqlite3.connect(NOM_BASE)
    curseur = connexion.cursor()

    # on verifie si cette ville existe deja dans la base
    curseur.execute("SELECT id FROM meteo WHERE ville = ? AND pays = ?", (donnees["ville"], donnees["pays"]))
    existe = curseur.fetchone()

    date_maintenant = datetime.now().strftime("%Y-%m-%d %H:%M:%S")

    # les previsions arrivent deja en JSON depuis JavaScript
    # on verifie si c est deja une chaine ou un objet
    prev = donnees.get("previsions")
    if prev is None:
        previsions_json = None
    elif isinstance(prev, str):
        previsions_json = prev  # deja une chaine JSON, on ne re-encode pas
    else:
        previsions_json = json.dumps(prev)  # c est un objet, on encode
    code_meteo = donnees.get("code_meteo", 800)

    if existe:
        curseur.execute("""
            UPDATE meteo SET
                temperature = ?, description = ?, code_meteo = ?,
                humidite = ?, vent = ?, visibilite = ?,
                nuages = ?, pression = ?, ressenti = ?,
                previsions = ?, date_sauvegarde = ?
            WHERE ville = ? AND pays = ?
        """, (
            donnees["temperature"], donnees["description"], code_meteo,
            donnees["humidite"], donnees["vent"], donnees["visibilite"],
            donnees["nuages"], donnees["pression"], donnees["ressenti"],
            previsions_json, date_maintenant,
            donnees["ville"], donnees["pays"]
        ))
        message = "Meteo mise a jour pour " + donnees["ville"]
    else:
        curseur.execute("""
            INSERT INTO meteo (ville, pays, temperature, description, code_meteo, humidite, vent, visibilite, nuages, pression, ressenti, previsions, date_sauvegarde)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (
            donnees["ville"], donnees["pays"],
            donnees["temperature"], donnees["description"], code_meteo,
            donnees["humidite"], donnees["vent"], donnees["visibilite"],
            donnees["nuages"], donnees["pression"], donnees["ressenti"],
            previsions_json, date_maintenant
        ))
        message = "Meteo sauvegardee pour " + donnees["ville"]

    connexion.commit()
    connexion.close()
    print(message)
    return message

# recuperer la derniere meteo sauvegardee pour une ville
def recuperer_meteo(ville, pays):
    connexion = sqlite3.connect(NOM_BASE)
    curseur = connexion.cursor()

    curseur.execute("SELECT * FROM meteo WHERE ville = ? AND pays = ?", (ville, pays))
    ligne = curseur.fetchone()
    connexion.close()

    if ligne:
        return {
            "ville": ligne[1],
            "pays": ligne[2],
            "temperature": ligne[3],
            "description": ligne[4],
            "code_meteo": ligne[5],
            "humidite": ligne[6],
            "vent": ligne[7],
            "visibilite": ligne[8],
            "nuages": ligne[9],
            "pression": ligne[10],
            "ressenti": ligne[11],
            "previsions": json.loads(ligne[12]) if ligne[12] else None,
            "date_sauvegarde": ligne[13],
            "hors_ligne": True
        }
    else:
        return None

# recuperer toutes les villes sauvegardees
def recuperer_toutes_les_villes():
    connexion = sqlite3.connect(NOM_BASE)
    curseur = connexion.cursor()
    curseur.execute("SELECT ville, pays, temperature, description, humidite, vent, ressenti, date_sauvegarde FROM meteo ORDER BY date_sauvegarde DESC")
    lignes = curseur.fetchall()
    connexion.close()

    villes = []
    for ligne in lignes:
        villes.append({
            "ville": ligne[0],
            "pays": ligne[1],
            "temperature": ligne[2],
            "description": ligne[3],
            "humidite": ligne[4],
            "vent": ligne[5],
            "ressenti": ligne[6],
            "date_sauvegarde": ligne[7]
        })
    return villes

# le gestionnaire des requetes HTTP
class Gestionnaire(BaseHTTPRequestHandler):

    def log_message(self, format, *args):
        # on affiche les messages du serveur proprement
        print("[Serveur]", format % args)

    def envoyer_reponse_json(self, code, donnees):
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()
        self.wfile.write(json.dumps(donnees, ensure_ascii=False).encode("utf-8"))

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.end_headers()

    def do_GET(self):
        # servir les fichiers statiques html css js
        # on utilise le dossier du serveur.py lui-meme
        dossier = os.path.dirname(os.path.abspath(__file__))

        if self.path == "/" or self.path == "/index.html":
            chemin = os.path.join(dossier, "index.html")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            with open(chemin, "rb") as f:
                self.wfile.write(f.read())
            return

        if self.path == "/style.css":
            chemin = os.path.join(dossier, "style.css")
            self.send_response(200)
            self.send_header("Content-Type", "text/css; charset=utf-8")
            self.end_headers()
            with open(chemin, "rb") as f:
                self.wfile.write(f.read())
            return

        if self.path == "/script.js":
            chemin = os.path.join(dossier, "script.js")
            self.send_response(200)
            self.send_header("Content-Type", "application/javascript; charset=utf-8")
            self.end_headers()
            with open(chemin, "rb") as f:
                self.wfile.write(f.read())
            return

        if self.path == "/analyse.html":
            chemin = os.path.join(dossier, "analyse.html")
            self.send_response(200)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            with open(chemin, "rb") as f:
                self.wfile.write(f.read())
            return

        if self.path == "/analyse.js":
            chemin = os.path.join(dossier, "analyse.js")
            self.send_response(200)
            self.send_header("Content-Type", "application/javascript; charset=utf-8")
            self.end_headers()
            with open(chemin, "rb") as f:
                self.wfile.write(f.read())
            return

        # GET /meteo?ville=Abidjan&pays=CI
        if self.path.startswith("/meteo"):
            params = {}
            if "?" in self.path:
                query = self.path.split("?")[1]
                for param in query.split("&"):
                    if "=" in param:
                        cle, valeur = param.split("=", 1)
                        params[cle] = valeur.replace("%20", " ")

            ville = params.get("ville", "")
            pays = params.get("pays", "")

            if not ville or not pays:
                self.envoyer_reponse_json(400, {"erreur": "Ville et pays requis"})
                return

            resultat = recuperer_meteo(ville, pays)
            if resultat:
                self.envoyer_reponse_json(200, resultat)
            else:
                self.envoyer_reponse_json(404, {"erreur": "Aucune donnee pour cette ville"})

        # GET /villes : retourne toutes les villes sauvegardees
        elif self.path == "/villes":
            villes = recuperer_toutes_les_villes()
            self.envoyer_reponse_json(200, {"villes": villes})

        else:
            self.envoyer_reponse_json(404, {"erreur": "Route introuvable"})

    def do_POST(self):
        # POST /sauvegarder : sauvegarde une meteo
        if self.path == "/sauvegarder":
            taille = int(self.headers.get("Content-Length", 0))
            corps = self.rfile.read(taille)

            try:
                donnees = json.loads(corps.decode("utf-8"))
                message = sauvegarder_meteo(donnees)
                self.envoyer_reponse_json(200, {"message": message, "ok": True})
            except Exception as e:
                self.envoyer_reponse_json(500, {"erreur": str(e), "ok": False})
        else:
            self.envoyer_reponse_json(404, {"erreur": "Route introuvable"})

# lancer le serveur
if __name__ == "__main__":
    creer_base()
    PORT = 8000
    serveur = HTTPServer(("localhost", PORT), Gestionnaire)
    print("Serveur demarre sur http://localhost:" + str(PORT))
    print("Appuyez sur Ctrl+C pour arreter.")
    try:
        serveur.serve_forever()
    except KeyboardInterrupt:
        print("Serveur arrete.")