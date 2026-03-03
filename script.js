var cle_api = "090eb39eb098b7afdf78949bf51ff853";
var serveur = "http://localhost:8000";

// date du jour
var aujourd_hui = new Date();
var heure_actuelle = aujourd_hui.getHours();
var date_texte = aujourd_hui.toLocaleDateString("fr-FR", {
  weekday: "long", day: "numeric", month: "long", year: "numeric"
});
document.getElementById("accueil-date").textContent = date_texte;
document.getElementById("la-date").textContent = date_texte;

// detecter la position au chargement
detecterPosition();

async function detecterPosition() {
  try {
    var rep = await fetch("https://ipapi.co/json/");
    var loc = await rep.json();
    chargerMeteoLocale(loc.latitude, loc.longitude, loc.city, loc.region, loc.country_name);
  } catch (e) {
    document.getElementById("accueil-chargement").textContent = "";
    document.getElementById("accueil-phrase").textContent = "Bonjour ! Decouvrez la meteo partout dans le monde.";
    document.getElementById("accueil-icone-meteo").textContent = "🌍";
  }
}

async function chargerMeteoLocale(lat, lng, ville, region, pays) {
  try {
    var rep = await fetch("https://api.openweathermap.org/data/2.5/weather?lat=" + lat + "&lon=" + lng + "&appid=" + cle_api + "&units=metric&lang=fr");
    var data = await rep.json();
    var temp = Math.round(data.main.temp);
    var codeMeteo = data.weather[0].id;
    var description = data.weather[0].description;
    document.getElementById("accueil-chargement").textContent = "";
    document.getElementById("accueil-icone-meteo").textContent = iconeAccueil(codeMeteo, heure_actuelle);
    document.getElementById("accueil-ville-temp").innerHTML =
      "<b>" + ville + ", " + region + ", " + pays + "</b> • " + temp + "°C • " + description +
      "<br><small style='color:#888;font-size:0.75rem'>GPS : " + lat + " / " + lng + "</small>";
    document.getElementById("accueil-phrase").textContent = creerPhrase(temp, codeMeteo, ville, pays);
    changerFond(codeMeteo, heure_actuelle);
  } catch (e) {
    document.getElementById("accueil-chargement").textContent = "";
    document.getElementById("accueil-phrase").textContent = "Bonjour ! Decouvrez la meteo partout dans le monde.";
  }
}

function creerPhrase(temp, codeMeteo, ville, pays) {
  var s = heure_actuelle < 12 ? "Bonjour" : heure_actuelle < 18 ? "Bon apres-midi" : "Bonsoir";
  if (codeMeteo >= 200 && codeMeteo < 300) return s + " depuis " + ville + " ! Des orages sont en cours, restez a l'abri !";
  if (codeMeteo >= 300 && codeMeteo < 600) return s + " depuis " + ville + " ! Il pleut avec " + temp + "°C, restez au chaud.";
  if (codeMeteo >= 600 && codeMeteo < 700) return s + " depuis " + ville + " ! Il neige avec " + temp + "°C !";
  if (codeMeteo >= 700 && codeMeteo < 800) return s + " depuis " + ville + " ! Brouillard avec " + temp + "°C, conduisez prudemment.";
  if (codeMeteo === 800) {
    if (temp > 35) return s + " depuis " + ville + " ! " + temp + "°C, n'oubliez pas de vous hydrater !";
    if (heure_actuelle >= 20 || heure_actuelle < 6) return s + " depuis " + ville + " ! Nuit claire avec " + temp + "°C.";
    return s + " depuis " + ville + " ! " + temp + "°C et ciel degage, profitez de la journee !";
  }
  if (temp > 30) return s + " depuis " + ville + " ! " + temp + "°C avec quelques nuages.";
  return s + " depuis " + ville + " ! Temps nuageux avec " + temp + "°C.";
}

function iconeAccueil(code, heure) {
  var nuit = heure >= 20 || heure < 6;
  if (code >= 200 && code < 300) return "⛈️";
  if (code >= 300 && code < 600) return "🌧️";
  if (code >= 600 && code < 700) return "❄️";
  if (code >= 700 && code < 800) return "🌫️";
  if (code === 800) return nuit ? "🌙" : "☀️";
  return "⛅";
}

function changerFond(code, heure) {
  var ecran = document.getElementById("ecran-accueil");
  var nuit = heure >= 20 || heure < 6;
  if (code >= 200 && code < 300) ecran.style.background = "linear-gradient(160deg, #0a0a1a, #1a1a3a)";
  else if (code >= 300 && code < 600) ecran.style.background = "linear-gradient(160deg, #0a1525, #0f2a3a)";
  else if (code === 800 && !nuit) ecran.style.background = "linear-gradient(160deg, #1a2a0a, #2a3a10, #0b1d3a)";
  else if (nuit) ecran.style.background = "linear-gradient(160deg, #05080f, #0b1225)";
}

// ============================================================
// NAVIGATION
// ============================================================

function commencer() {
  document.getElementById("ecran-accueil").style.display = "none";
  document.getElementById("page-principale").style.display = "block";
  chargerPays();
}

function retourAccueil() {
  document.getElementById("page-principale").style.display = "none";
  document.getElementById("ecran-accueil").style.display = "flex";
}

// ============================================================
// LISTE DE PAYS DE SECOURS (si l'api restcountries tombe)
// ============================================================

var paysFallback = [
  { code: "BJ", nom: "Benin", drapeau: "🇧🇯", region: "Afrique", langue: "Francais", fuseau: "UTC+01:00", capitale: "Cotonou", lat: 6.3703, lng: 2.3912 },
  { code: "BF", nom: "Burkina Faso", drapeau: "🇧🇫", region: "Afrique", langue: "Francais", fuseau: "UTC+00:00", capitale: "Ouagadougou", lat: 12.3647, lng: -1.5353 },
  { code: "BR", nom: "Bresil", drapeau: "🇧🇷", region: "Amerique", langue: "Portugais", fuseau: "UTC-03:00", capitale: "Brasilia", lat: -15.7801, lng: -47.9292 },
  { code: "CM", nom: "Cameroun", drapeau: "🇨🇲", region: "Afrique", langue: "Francais", fuseau: "UTC+01:00", capitale: "Yaounde", lat: 3.8480, lng: 11.5021 },
  { code: "CN", nom: "Chine", drapeau: "🇨🇳", region: "Asie", langue: "Mandarin", fuseau: "UTC+08:00", capitale: "Pekin", lat: 39.9042, lng: 116.4074 },
  { code: "CI", nom: "Cote d Ivoire", drapeau: "🇨🇮", region: "Afrique", langue: "Francais", fuseau: "UTC+00:00", capitale: "Yamoussoukro", lat: 6.8276, lng: -5.2893 },
  { code: "DE", nom: "Allemagne", drapeau: "🇩🇪", region: "Europe", langue: "Allemand", fuseau: "UTC+01:00", capitale: "Berlin", lat: 52.5200, lng: 13.4050 },
  { code: "DZ", nom: "Algerie", drapeau: "🇩🇿", region: "Afrique", langue: "Arabe", fuseau: "UTC+01:00", capitale: "Alger", lat: 36.7372, lng: 3.0865 },
  { code: "EG", nom: "Egypte", drapeau: "🇪🇬", region: "Afrique", langue: "Arabe", fuseau: "UTC+02:00", capitale: "Le Caire", lat: 30.0444, lng: 31.2357 },
  { code: "ES", nom: "Espagne", drapeau: "🇪🇸", region: "Europe", langue: "Espagnol", fuseau: "UTC+01:00", capitale: "Madrid", lat: 40.4168, lng: -3.7038 },
  { code: "FR", nom: "France", drapeau: "🇫🇷", region: "Europe", langue: "Francais", fuseau: "UTC+01:00", capitale: "Paris", lat: 48.8566, lng: 2.3522 },
  { code: "GB", nom: "Royaume-Uni", drapeau: "🇬🇧", region: "Europe", langue: "Anglais", fuseau: "UTC+00:00", capitale: "Londres", lat: 51.5074, lng: -0.1278 },
  { code: "GH", nom: "Ghana", drapeau: "🇬🇭", region: "Afrique", langue: "Anglais", fuseau: "UTC+00:00", capitale: "Accra", lat: 5.5600, lng: -0.2057 },
  { code: "GN", nom: "Guinee", drapeau: "🇬🇳", region: "Afrique", langue: "Francais", fuseau: "UTC+00:00", capitale: "Conakry", lat: 9.6412, lng: -13.5784 },
  { code: "IN", nom: "Inde", drapeau: "🇮🇳", region: "Asie", langue: "Hindi", fuseau: "UTC+05:30", capitale: "New Delhi", lat: 28.6139, lng: 77.2090 },
  { code: "IT", nom: "Italie", drapeau: "🇮🇹", region: "Europe", langue: "Italien", fuseau: "UTC+01:00", capitale: "Rome", lat: 41.9028, lng: 12.4964 },
  { code: "JP", nom: "Japon", drapeau: "🇯🇵", region: "Asie", langue: "Japonais", fuseau: "UTC+09:00", capitale: "Tokyo", lat: 35.6762, lng: 139.6503 },
  { code: "MA", nom: "Maroc", drapeau: "🇲🇦", region: "Afrique", langue: "Arabe", fuseau: "UTC+01:00", capitale: "Rabat", lat: 34.0209, lng: -6.8416 },
  { code: "ML", nom: "Mali", drapeau: "🇲🇱", region: "Afrique", langue: "Francais", fuseau: "UTC+00:00", capitale: "Bamako", lat: 12.6392, lng: -8.0029 },
  { code: "NE", nom: "Niger", drapeau: "🇳🇪", region: "Afrique", langue: "Francais", fuseau: "UTC+01:00", capitale: "Niamey", lat: 13.5137, lng: 2.1098 },
  { code: "NG", nom: "Nigeria", drapeau: "🇳🇬", region: "Afrique", langue: "Anglais", fuseau: "UTC+01:00", capitale: "Abuja", lat: 9.0765, lng: 7.3986 },
  { code: "SN", nom: "Senegal", drapeau: "🇸🇳", region: "Afrique", langue: "Francais", fuseau: "UTC+00:00", capitale: "Dakar", lat: 14.7167, lng: -17.4677 },
  { code: "TD", nom: "Tchad", drapeau: "🇹🇩", region: "Afrique", langue: "Francais", fuseau: "UTC+01:00", capitale: "N Djamena", lat: 12.1048, lng: 15.0445 },
  { code: "TG", nom: "Togo", drapeau: "🇹🇬", region: "Afrique", langue: "Francais", fuseau: "UTC+00:00", capitale: "Lome", lat: 6.1375, lng: 1.2123 },
  { code: "TN", nom: "Tunisie", drapeau: "🇹🇳", region: "Afrique", langue: "Arabe", fuseau: "UTC+01:00", capitale: "Tunis", lat: 36.8065, lng: 10.1815 },
  { code: "US", nom: "Etats-Unis", drapeau: "🇺🇸", region: "Amerique", langue: "Anglais", fuseau: "UTC-05:00", capitale: "Washington", lat: 38.9072, lng: -77.0369 },
  { code: "ZA", nom: "Afrique du Sud", drapeau: "🇿🇦", region: "Afrique", langue: "Zoulou", fuseau: "UTC+02:00", capitale: "Pretoria", lat: -25.7479, lng: 28.2293 }
];

// ============================================================
// VILLES PAR PAYS
// ============================================================

var villesLocales = {
  "FR": [{ nom: "Paris", lat: 48.8566, lng: 2.3522 }, { nom: "Lyon", lat: 45.7640, lng: 4.8357 }, { nom: "Marseille", lat: 43.2965, lng: 5.3698 }, { nom: "Toulouse", lat: 43.6047, lng: 1.4442 }, { nom: "Nice", lat: 43.7102, lng: 7.2620 }],
  "CI": [{ nom: "Abidjan", lat: 5.3600, lng: -4.0083 }, { nom: "Bouake", lat: 7.6897, lng: -5.0307 }, { nom: "Daloa", lat: 6.8770, lng: -6.4502 }, { nom: "Yamoussoukro", lat: 6.8276, lng: -5.2893 }, { nom: "Korhogo", lat: 9.4577, lng: -5.6294 }, { nom: "Man", lat: 7.4128, lng: -7.5538 }],
  "SN": [{ nom: "Dakar", lat: 14.7167, lng: -17.4677 }, { nom: "Thies", lat: 14.7833, lng: -16.9333 }, { nom: "Saint-Louis", lat: 16.0179, lng: -16.4897 }],
  "ML": [{ nom: "Bamako", lat: 12.6392, lng: -8.0029 }, { nom: "Sikasso", lat: 11.3167, lng: -5.6667 }, { nom: "Mopti", lat: 14.4943, lng: -4.1971 }],
  "CM": [{ nom: "Douala", lat: 4.0511, lng: 9.7679 }, { nom: "Yaounde", lat: 3.8480, lng: 11.5021 }, { nom: "Garoua", lat: 9.3017, lng: 13.3986 }],
  "MA": [{ nom: "Casablanca", lat: 33.5731, lng: -7.5898 }, { nom: "Marrakech", lat: 31.6295, lng: -7.9811 }, { nom: "Rabat", lat: 34.0209, lng: -6.8416 }, { nom: "Fes", lat: 34.0181, lng: -5.0078 }],
  "DZ": [{ nom: "Alger", lat: 36.7372, lng: 3.0865 }, { nom: "Oran", lat: 35.6971, lng: -0.6308 }, { nom: "Constantine", lat: 36.3650, lng: 6.6147 }],
  "TN": [{ nom: "Tunis", lat: 36.8065, lng: 10.1815 }, { nom: "Sfax", lat: 34.7406, lng: 10.7603 }, { nom: "Sousse", lat: 35.8245, lng: 10.6346 }],
  "GH": [{ nom: "Accra", lat: 5.5600, lng: -0.2057 }, { nom: "Kumasi", lat: 6.6885, lng: -1.6244 }],
  "NG": [{ nom: "Lagos", lat: 6.5244, lng: 3.3792 }, { nom: "Abuja", lat: 9.0765, lng: 7.3986 }, { nom: "Kano", lat: 12.0022, lng: 8.5920 }],
  "US": [{ nom: "New York", lat: 40.7128, lng: -74.0060 }, { nom: "Los Angeles", lat: 34.0522, lng: -118.2437 }, { nom: "Chicago", lat: 41.8781, lng: -87.6298 }, { nom: "Miami", lat: 25.7617, lng: -80.1918 }],
  "GB": [{ nom: "London", lat: 51.5074, lng: -0.1278 }, { nom: "Manchester", lat: 53.4808, lng: -2.2426 }, { nom: "Birmingham", lat: 52.4862, lng: -1.8904 }],
  "DE": [{ nom: "Berlin", lat: 52.5200, lng: 13.4050 }, { nom: "Munich", lat: 48.1351, lng: 11.5820 }, { nom: "Hamburg", lat: 53.5753, lng: 10.0153 }],
  "JP": [{ nom: "Tokyo", lat: 35.6762, lng: 139.6503 }, { nom: "Osaka", lat: 34.6937, lng: 135.5023 }, { nom: "Kyoto", lat: 35.0116, lng: 135.7681 }],
  "BR": [{ nom: "Sao Paulo", lat: -23.5505, lng: -46.6333 }, { nom: "Rio de Janeiro", lat: -22.9068, lng: -43.1729 }, { nom: "Brasilia", lat: -15.7801, lng: -47.9292 }],
  "IN": [{ nom: "Mumbai", lat: 19.0760, lng: 72.8777 }, { nom: "Delhi", lat: 28.6139, lng: 77.2090 }, { nom: "Bangalore", lat: 12.9716, lng: 77.5946 }],
  "CN": [{ nom: "Shanghai", lat: 31.2304, lng: 121.4737 }, { nom: "Beijing", lat: 39.9042, lng: 116.4074 }, { nom: "Guangzhou", lat: 23.1291, lng: 113.2644 }],
  "ES": [{ nom: "Madrid", lat: 40.4168, lng: -3.7038 }, { nom: "Barcelona", lat: 41.3851, lng: 2.1734 }],
  "IT": [{ nom: "Rome", lat: 41.9028, lng: 12.4964 }, { nom: "Milan", lat: 45.4654, lng: 9.1859 }],
  "EG": [{ nom: "Le Caire", lat: 30.0444, lng: 31.2357 }, { nom: "Alexandrie", lat: 31.2001, lng: 29.9187 }],
  "ZA": [{ nom: "Johannesburg", lat: -26.2041, lng: 28.0473 }, { nom: "Le Cap", lat: -33.9249, lng: 18.4241 }],
  "BF": [{ nom: "Ouagadougou", lat: 12.3647, lng: -1.5353 }, { nom: "Bobo-Dioulasso", lat: 11.1775, lng: -4.2979 }],
  "GN": [{ nom: "Conakry", lat: 9.6412, lng: -13.5784 }],
  "TG": [{ nom: "Lome", lat: 6.1375, lng: 1.2123 }],
  "BJ": [{ nom: "Cotonou", lat: 6.3703, lng: 2.3912 }],
  "NE": [{ nom: "Niamey", lat: 13.5137, lng: 2.1098 }],
  "TD": [{ nom: "N Djamena", lat: 12.1048, lng: 15.0445 }]
};

// ============================================================
// CHARGEMENT DES PAYS
// ============================================================

async function chargerPays() {
  var select = document.getElementById("liste-pays");
  select.innerHTML = '<option value="">Choisir un pays...</option>';

  try {
    var reponse = await fetch("https://restcountries.com/v3.1/all?fields=name,cca2,flags,capital,region,languages,timezones,capitalInfo");
    if (!reponse.ok) throw new Error("API pays indisponible");
    var paysApi = await reponse.json();

    var listePays = paysApi.map(function(p) {
      return {
        code: p.cca2,
        nom: p.name.common,
        drapeau: p.flags ? p.flags.emoji || "" : "",
        capitale: p.capital ? p.capital[0] : "",
        region: p.region || "",
        langue: p.languages ? Object.values(p.languages)[0] : "",
        fuseau: p.timezones ? p.timezones[0] : "",
        lat: p.capitalInfo && p.capitalInfo.latlng ? p.capitalInfo.latlng[0] : null,
        lng: p.capitalInfo && p.capitalInfo.latlng ? p.capitalInfo.latlng[1] : null
      };
    });

    listePays.sort(function(a, b) { return a.nom.localeCompare(b.nom, "fr"); });
    remplirSelectPays(listePays, select);

  } catch (e) {
    // si l'api des pays tombe, on utilise notre liste de secours
    remplirSelectPays(paysFallback, select);
    afficherBandeau("Liste de pays chargee depuis la base locale (API indisponible)", "#ff9800");
  }
}

function remplirSelectPays(listePays, select) {
  select.innerHTML = '<option value="">Choisir un pays...</option>';
  for (var i = 0; i < listePays.length; i++) {
    var p = listePays[i];
    var option = document.createElement("option");
    option.value = JSON.stringify({
      nom: p.nom, code: p.code, drapeau: p.drapeau || "",
      capitale: p.capitale || "", region: p.region || "",
      langue: p.langue || "", fuseau: p.fuseau || "",
      lat: p.lat || null, lng: p.lng || null
    });
    option.textContent = (p.drapeau || "") + " " + p.nom;
    select.appendChild(option);
  }
}

// ============================================================
// CHARGEMENT DES VILLES
// ============================================================

document.getElementById("liste-pays").addEventListener("change", function() {
  var selectVilles = document.getElementById("liste-villes");
  selectVilles.innerHTML = '<option value="">Selectionner une ville...</option>';
  selectVilles.disabled = true;

  if (!this.value) return;

  var pays = JSON.parse(this.value);
  var villes = villesLocales[pays.code] || [];

  // ajouter la capitale en premier si elle n'est pas dans la liste
  if (pays.capitale && pays.lat && pays.lng) {
    var dejaDedans = villes.some(function(v) {
      return v.nom.toLowerCase() === pays.capitale.toLowerCase();
    });
    if (!dejaDedans) {
      var opt = document.createElement("option");
      opt.value = JSON.stringify({ ville: pays.capitale, lat: pays.lat, lng: pays.lng });
      opt.textContent = pays.capitale + " (Capitale)";
      selectVilles.appendChild(opt);
    }
  }

  for (var i = 0; i < villes.length; i++) {
    var v = villes[i];
    var opt2 = document.createElement("option");
    opt2.value = JSON.stringify({ ville: v.nom, lat: v.lat, lng: v.lng });
    var label = v.nom;
    if (pays.capitale && v.nom.toLowerCase() === pays.capitale.toLowerCase()) {
      label += " (Capitale)";
    }
    opt2.textContent = label;
    selectVilles.appendChild(opt2);
  }

  selectVilles.disabled = false;
});

// ============================================================
// RECHERCHE METEO
// ============================================================

async function chercherMeteo() {
  var valPays = document.getElementById("liste-pays").value;
  var valVille = document.getElementById("liste-villes").value;

  document.getElementById("message-erreur").textContent = "";
  cacherBandeau();

  if (!valPays) {
    document.getElementById("message-erreur").textContent = "Veuillez choisir un pays.";
    return;
  }
  if (!valVille) {
    document.getElementById("message-erreur").textContent = "Veuillez choisir une ville.";
    return;
  }

  var pays = JSON.parse(valPays);
  var ville = JSON.parse(valVille);

  document.getElementById("chargement").style.display = "block";
  document.getElementById("zone-resultats").style.display = "none";

  try {
    // appel 1 : meteo actuelle
    var rep1 = await fetch("https://api.openweathermap.org/data/2.5/weather?lat=" + ville.lat + "&lon=" + ville.lng + "&appid=" + cle_api + "&units=metric&lang=fr");
    if (!rep1.ok) {
      if (rep1.status === 401) throw new Error("Cle API invalide.");
      if (rep1.status === 429) throw new Error("Trop de requetes, attendez.");
      throw new Error("Erreur API : " + rep1.status);
    }
    var meteo = await rep1.json();

    // appel 2 : previsions 5 jours
    var previsions = null;
    var rep2 = await fetch("https://api.openweathermap.org/data/2.5/forecast?lat=" + ville.lat + "&lon=" + ville.lng + "&appid=" + cle_api + "&units=metric&lang=fr");
    if (rep2.ok) previsions = await rep2.json();

    // on attend que la sauvegarde soit confirmee avant d afficher
    await sauvegarderDansBase(ville.ville, pays.code, meteo, previsions);

    // appel 3 : meteo d hier (open-meteo, gratuit)
    var meteoHier = null;
    try {
      var hier = new Date();
      hier.setDate(hier.getDate() - 1);
      var dateHier = hier.toISOString().split("T")[0];
      var rep3 = await fetch("https://api.open-meteo.com/v1/forecast?latitude=" + ville.lat + "&longitude=" + ville.lng + "&daily=temperature_2m_max,temperature_2m_min,weathercode,precipitation_sum,windspeed_10m_max&start_date=" + dateHier + "&end_date=" + dateHier + "&timezone=auto");
      if (rep3.ok) meteoHier = await rep3.json();
    } catch (e) {}

    document.getElementById("chargement").style.display = "none";
    afficher(pays, ville, meteo, previsions, meteoHier);

  } catch (erreurApi) {
    // l'api a echoue, on cherche dans la base python
    var donneesBase = await recupererDepuisBase(ville.ville, pays.code);

    if (donneesBase) {
      // on utilise le vrai code meteo sauvegarde pour afficher la bonne icone
      var codeMeteoSauvegarde = donneesBase.code_meteo || 800;
      var iconeSauvegardee = codeMeteoSauvegarde >= 800 ? "01d" : "09d";
      var meteoBase = {
        main: { temp: donneesBase.temperature, humidity: donneesBase.humidite, feels_like: donneesBase.ressenti, pressure: donneesBase.pression },
        weather: [{ id: codeMeteoSauvegarde, description: donneesBase.description, icon: iconeSauvegardee }],
        wind: { speed: donneesBase.vent / 3.6 },
        visibility: donneesBase.visibilite * 1000,
        clouds: { all: donneesBase.nuages },
        name: ville.ville
      };

      // les previsions sont deja dans donneesBase
      var previsionsBase = donneesBase.previsions || null;

      document.getElementById("chargement").style.display = "none";
      afficher(pays, ville, meteoBase, previsionsBase, null);
      afficherBandeau("Donnees hors-ligne du " + donneesBase.date_sauvegarde + ". Reconnectez-vous pour actualiser.", "#2196F3");
    } else {
      document.getElementById("chargement").style.display = "none";
      document.getElementById("message-erreur").textContent = "Impossible de recuperer la meteo. Verifiez votre connexion.";
    }
  }
}

// ============================================================
// COMMUNICATION AVEC LE SERVEUR PYTHON
// ============================================================

async function sauvegarderDansBase(ville, pays, meteo, previsions) {
  try {
    var donnees = {
      ville: ville, pays: pays,
      temperature: Math.round(meteo.main.temp),
      description: meteo.weather[0].description,
      humidite: meteo.main.humidity,
      vent: Math.round(meteo.wind.speed * 3.6),
      visibilite: parseFloat((meteo.visibility / 1000).toFixed(1)),
      nuages: meteo.clouds.all,
      pression: meteo.main.pressure,
      ressenti: Math.round(meteo.main.feels_like),
      code_meteo: meteo.weather[0].id,
      previsions: previsions || null
    };
    // on attend que la sauvegarde soit bien confirmee avant de continuer
    await fetch(serveur + "/sauvegarder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(donnees)
    });
  } catch (e) {
    // si le serveur python n est pas lance on continue quand meme
    console.log("Sauvegarde ignoree : serveur Python non disponible");
  }
}

async function recupererDepuisBase(ville, pays) {
  try {
    var rep = await fetch(serveur + "/meteo?ville=" + encodeURIComponent(ville) + "&pays=" + pays, {
      signal: AbortSignal.timeout(3000)
    });
    if (rep.ok) {
      var data = await rep.json();
      if (data && data.ville) return data;
    }
    return null;
  } catch (e) {
    return null;
  }
}



// ============================================================
// BANDEAU D'INFORMATION
// ============================================================

function afficherBandeau(message, couleur) {
  var bandeau = document.getElementById("bandeau-info");
  if (!bandeau) {
    bandeau = document.createElement("div");
    bandeau.id = "bandeau-info";
    bandeau.style.cssText = "padding:8px 15px;font-size:0.85rem;border-radius:8px;margin-bottom:15px;text-align:center;";
    var zoneResultats = document.getElementById("zone-resultats");
    zoneResultats.insertBefore(bandeau, zoneResultats.firstChild);
  }
  bandeau.textContent = message;
  bandeau.style.backgroundColor = couleur === "#2196F3" ? "#0a1f3a" : "#3d2b00";
  bandeau.style.color = couleur;
  bandeau.style.border = "1px solid " + couleur;
  bandeau.style.display = "block";
}

function cacherBandeau() {
  var bandeau = document.getElementById("bandeau-info");
  if (bandeau) bandeau.style.display = "none";
}

// ============================================================
// AFFICHAGE
// ============================================================

function afficher(pays, ville, meteo, previsions, meteoHier) {
  document.getElementById("drapeau-pays").textContent = pays.drapeau;
  document.getElementById("nom-pays").textContent = pays.nom;
  document.getElementById("details-pays").textContent = pays.region + " - " + pays.langue + " - " + pays.fuseau;

  var icone = codeVersTexte(meteo.weather[0].id, meteo.weather[0].icon);
  document.getElementById("icone-meteo").textContent = icone;
  document.getElementById("temperature").textContent = Math.round(meteo.main.temp) + " C";
  document.getElementById("description-meteo").textContent = meteo.weather[0].description;
  document.getElementById("nom-ville").textContent = ville.ville;

  document.getElementById("humidite").textContent = meteo.main.humidity || "--";
  document.getElementById("vent").textContent = meteo.wind && meteo.wind.speed ? Math.round(meteo.wind.speed * 3.6) : "--";
  document.getElementById("ressenti").textContent = meteo.main.feels_like ? Math.round(meteo.main.feels_like) : "--";
  document.getElementById("visibilite").textContent = meteo.visibility ? (meteo.visibility / 1000).toFixed(1) : "--";
  document.getElementById("nuages").textContent = meteo.clouds ? meteo.clouds.all : "--";
  document.getElementById("pression").textContent = meteo.main.pressure || "--";

  var divAlerte = document.getElementById("alerte-meteo");
  var alerte = "";
  if (meteo.main.temp > 38) alerte = "Chaleur extreme : " + Math.round(meteo.main.temp) + " C. Restez hydrate.";
  else if (meteo.main.temp < -10) alerte = "Froid extreme : " + Math.round(meteo.main.temp) + " C. Couvrez-vous.";
  else if (meteo.wind && meteo.wind.speed * 3.6 > 60) alerte = "Vents forts : " + Math.round(meteo.wind.speed * 3.6) + " km/h.";
  else if (meteo.weather[0].id >= 200 && meteo.weather[0].id < 300) alerte = "Orages en cours. Evitez de sortir.";

  if (alerte) {
    divAlerte.textContent = alerte;
    divAlerte.style.display = "block";
  } else {
    divAlerte.style.display = "none";
  }

  if (previsions) {
    afficherPrevisions(previsions, meteoHier);
  } else {
    document.getElementById("zone-previsions").innerHTML = "<h3>Hier et les 5 prochains jours</h3><p style='color:#888'>Previsions non disponibles.</p>";
  }

  document.getElementById("zone-resultats").style.display = "block";
}

function afficherPrevisions(previsions, meteoHier) {
  var conteneur = document.getElementById("liste-jours");
  conteneur.innerHTML = "";

  if (meteoHier && meteoHier.daily) {
    var d = meteoHier.daily;
    var dateHierAffiche = new Date(d.time[0] + "T12:00:00");
    var labelHier = dateHierAffiche.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric" });
    var carteHier = document.createElement("div");
    carteHier.className = "carte-jour carte-hier";
    carteHier.innerHTML =
      "<small style='color:#ff9800'>HIER</small><br><small>" + labelHier + "</small><br><br>" +
      "<b>" + Math.round(d.temperature_2m_max[0]) + " C</b><br>" +
      "<small>" + Math.round(d.temperature_2m_min[0]) + " C</small><br>" +
      "<small>" + d.precipitation_sum[0].toFixed(1) + " mm</small>";
    carteHier.onclick = function() { ouvrirDetailHier(labelHier, d, carteHier); };
    conteneur.appendChild(carteHier);
  }

  var jours = {};
  for (var i = 0; i < previsions.list.length; i++) {
    var item = previsions.list[i];
    var date = new Date(item.dt * 1000);
    var cleJour = date.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric" });
    if (!jours[cleJour]) jours[cleJour] = [];
    jours[cleJour].push(item);
  }

  var nomsJours = Object.keys(jours).slice(0, 5);
  for (var j = 0; j < nomsJours.length; j++) {
    var nomJour = nomsJours[j];
    var items = jours[nomJour];
    var temps = items.map(function(x) { return x.main.temp; });
    var max = Math.max.apply(null, temps);
    var min = Math.min.apply(null, temps);
    var milieu = items[Math.floor(items.length / 2)];
    var icone = codeVersTexte(milieu.weather[0].id, milieu.weather[0].icon);
    var carte = document.createElement("div");
    carte.className = "carte-jour";
    carte.innerHTML = "<small>" + nomJour + "</small><br><br>" + icone + "<br><b>" + Math.round(max) + " C</b><br><small>" + Math.round(min) + " C</small>";
    carte.onclick = (function(nj, its) {
      return function() { ouvrirDetailJour(nj, its, this); };
    })(nomJour, items);
    conteneur.appendChild(carte);
  }
}

function ouvrirDetailJour(nomJour, items, carte) {
  var divDetail = document.getElementById("detail-jour");
  if (divDetail.style.display === "block" && carte.style.borderColor === "rgb(126, 205, 245)") {
    divDetail.style.display = "none";
    carte.style.borderColor = "";
    return;
  }
  document.querySelectorAll(".carte-jour").forEach(function(c) { c.style.borderColor = ""; });
  carte.style.borderColor = "#7ecdf5";
  document.getElementById("titre-detail").textContent = "Heures du " + nomJour;
  var conteneur = document.getElementById("liste-heures");
  conteneur.innerHTML = "";
  for (var i = 0; i < items.length; i++) {
    var item = items[i];
    var date = new Date(item.dt * 1000);
    var heure = date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    var icone = codeVersTexte(item.weather[0].id, item.weather[0].icon);
    var div = document.createElement("div");
    div.className = "case-heure";
    div.innerHTML = "<small>" + heure + "</small><br>" + icone + "<br><b>" + Math.round(item.main.temp) + " C</b>";
    conteneur.appendChild(div);
  }
  divDetail.style.display = "block";
}

function ouvrirDetailHier(label, d, carte) {
  var divDetail = document.getElementById("detail-jour");
  if (divDetail.style.display === "block" && carte.style.borderColor === "rgb(255, 152, 0)") {
    divDetail.style.display = "none";
    carte.style.borderColor = "";
    return;
  }
  document.querySelectorAll(".carte-jour").forEach(function(c) { c.style.borderColor = ""; });
  carte.style.borderColor = "#ff9800";
  document.getElementById("titre-detail").textContent = "Resume d hier - " + label;
  document.getElementById("liste-heures").innerHTML =
    "<div class='case-heure'>Max<br><b>" + Math.round(d.temperature_2m_max[0]) + " C</b></div>" +
    "<div class='case-heure'>Min<br><b>" + Math.round(d.temperature_2m_min[0]) + " C</b></div>" +
    "<div class='case-heure'>Pluie<br><b>" + d.precipitation_sum[0].toFixed(1) + " mm</b></div>" +
    "<div class='case-heure'>Vent<br><b>" + Math.round(d.windspeed_10m_max[0]) + " km/h</b></div>";
  divDetail.style.display = "block";
}

// ============================================================
// UTILITAIRES
// ============================================================

function codeVersTexte(id, icon) {
  var nuit = icon && icon.includes("n");
  if (id >= 200 && id < 300) return "⛈️ orage";
  if (id >= 300 && id < 400) return "🌦️ bruine";
  if (id >= 500 && id < 600) return "🌧️ pluie";
  if (id >= 600 && id < 700) return "❄️ neige";
  if (id >= 700 && id < 800) return "🌫️ brouillard";
  if (id === 800) return nuit ? "🌙 nuit claire" : "☀️ soleil";
  if (id === 801 || id === 802) return "⛅ nuageux";
  if (id >= 803) return "☁️ tres nuageux";
  return "---";
}