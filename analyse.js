// =========================================
// VARIABLES GLOBALES
// =========================================
var toutesLesDonnees = [];
var villesUniques = [];
var serveurUrl = "http://localhost:8000";

// =========================================
// CHARGEMENT AU DEMARRAGE
// =========================================
document.addEventListener('DOMContentLoaded', function() {
    chargerDonnees();
});

// =========================================
// FONCTION: charger toutes les donnees depuis Python
// =========================================
function chargerDonnees() {
    fetch(serveurUrl + "/villes")
    .then(function(reponse) { 
        return reponse.json(); 
    })
    .then(function(data) {
        toutesLesDonnees = data.villes || [];
        
        // Cacher le loading, montrer le contenu
        document.getElementById('loading').style.display = 'none';
        document.getElementById('contenuAnalyse').style.display = 'block';
        document.getElementById('statsContainer').style.display = 'flex';
        
        if(toutesLesDonnees.length === 0) {
            // Pas de donnees
            document.getElementById('contenuAnalyse').innerHTML = 
                '<div style="text-align:center; padding:50px; background:#0f2a4a; border-radius:12px;">' +
                '<p style="font-size:2rem; margin-bottom:20px;">📭</p>' +
                '<p style="color:#7ecdf5; font-size:1.2rem;">Aucune donnée dans la base.</p>' +
                '<p style="color:#aaa; margin-top:10px;">Consultez d\'abord des villes sur la page principale.</p>' +
                '</div>';
            return;
        }
        
        // Extraire les villes uniques (derniere consultation de chaque)
        extraireVillesUniques();
        
        // Mettre à jour les stats
        mettreAJourStats();
        
        // Créer tous les graphiques
        creerGraphiqueTemperatures();
        creerGraphiqueRadar();
        creerGraphiqueDonut();
        remplirTableau();
    })
    .catch(function(erreur) {
        console.error('Erreur:', erreur);
        document.getElementById('loading').innerHTML = 
            '❌ Erreur de chargement.<br>' +
            '<small style="color:#aaa;">Vérifie que le serveur Python tourne sur http://localhost:8000</small>';
    });
}

// =========================================
// FONCTION: extraire les villes uniques
// =========================================
function extraireVillesUniques() {
    var dejaVu = {};
    villesUniques = [];
    
    for(var i = 0; i < toutesLesDonnees.length; i++) {
        var d = toutesLesDonnees[i];
        var cle = d.ville + '-' + d.pays;
        
        if(!dejaVu[cle]) {
            dejaVu[cle] = true;
            villesUniques.push(d);
        }
    }
}

// =========================================
// FONCTION: mettre à jour les stats rapides
// =========================================
function mettreAJourStats() {
    document.getElementById('statVilles').textContent = villesUniques.length;
    document.getElementById('statConsultations').textContent = toutesLesDonnees.length;
    
    // Compter les pays uniques
    var paysVus = {};
    for(var i = 0; i < villesUniques.length; i++) {
        paysVus[villesUniques[i].pays] = true;
    }
    var nbPays = Object.keys(paysVus).length;
    document.getElementById('statPays').textContent = nbPays;
}

// =========================================
// GRAPHIQUE 1: Barres - Temperatures
// =========================================
function creerGraphiqueTemperatures() {
    var ctx = document.getElementById('chartTemperatures').getContext('2d');
    
    // Trier par température décroissante
    villesUniques.sort(function(a, b) {
        return b.temperature - a.temperature;
    });
    
    // Préparer les données
    var noms = [];
    var temps = [];
    var couleurs = [];
    
    for(var i = 0; i < villesUniques.length; i++) {
        var v = villesUniques[i];
        noms.push(v.ville);
        temps.push(v.temperature);
        
        // Couleur dégradée selon la température (plus chaud = plus rouge)
        var r = Math.min(255, Math.floor(v.temperature * 5));
        var g = Math.max(100, 255 - Math.floor(v.temperature * 4));
        var b = 150;
        couleurs.push('rgba(' + r + ', ' + g + ', ' + b + ', 0.8)');
    }
    
    // Créer le graphique
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: noms,
            datasets: [{
                label: 'Température (°C)',
                data: temps,
                backgroundColor: couleurs,
                borderColor: 'white',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { 
                    beginAtZero: true,
                    grid: { color: 'rgba(255, 255, 255, 0.1)' },
                    ticks: { color: 'white' }
                },
                x: { 
                    grid: { display: false },
                    ticks: { 
                        color: 'white',
                        maxRotation: 45,
                        minRotation: 45
                    }
                }
            }
        }
    });
}

// =========================================
// GRAPHIQUE 2: Radar - Profil d'une ville
// =========================================
function creerGraphiqueRadar() {
    // Prendre la ville avec le plus de données (ou la première)
    if(villesUniques.length === 0) return;
    
    // Chercher la ville avec le plus de consultations
    var compteurVilles = {};
    for(var i = 0; i < toutesLesDonnees.length; i++) {
        var v = toutesLesDonnees[i].ville;
        compteurVilles[v] = (compteurVilles[v] || 0) + 1;
    }
    
    var villeMax = villesUniques[0].ville;
    var maxCount = 0;
    for(var v in compteurVilles) {
        if(compteurVilles[v] > maxCount) {
            maxCount = compteurVilles[v];
            villeMax = v;
        }
    }
    
    // Trouver la dernière consultation de cette ville
    var villeData = null;
    for(var i = toutesLesDonnees.length - 1; i >= 0; i--) {
        if(toutesLesDonnees[i].ville === villeMax) {
            villeData = toutesLesDonnees[i];
            break;
        }
    }
    
    if(!villeData) return;
    
    document.getElementById('nomVilleRadar').textContent = villeData.ville;
    
    var ctx = document.getElementById('chartRadar').getContext('2d');
    
    new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['Température', 'Humidité', 'Vent', 'Ressenti'],
            datasets: [{
                label: villeData.ville,
                data: [
                    villeData.temperature,
                    villeData.humidite || 50,
                    villeData.vent || 10,
                    villeData.ressenti || villeData.temperature
                ],
                backgroundColor: 'rgba(126, 205, 245, 0.2)',
                borderColor: '#7ecdf5',
                pointBackgroundColor: '#7ecdf5',
                pointBorderColor: '#fff',
                pointHoverBackgroundColor: '#fff',
                pointHoverBorderColor: '#7ecdf5'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                r: {
                    grid: { color: 'rgba(255, 255, 255, 0.2)' },
                    pointLabels: { color: 'white' },
                    ticks: { 
                        color: 'white',
                        backdropColor: 'transparent'
                    }
                }
            }
        }
    });
}

// =========================================
// GRAPHIQUE 3: Donut - Conditions meteo
// =========================================
function creerGraphiqueDonut() {
    // Compter les conditions
    var compteur = {
        'soleil': 0,
        'nuageux': 0,
        'pluie': 0,
        'orage': 0,
        'brouillard': 0,
        'autre': 0
    };
    
    for(var i = 0; i < toutesLesDonnees.length; i++) {
        var desc = toutesLesDonnees[i].description || '';
        desc = desc.toLowerCase();
        
        if(desc.includes('soleil') || desc.includes('clair')) {
            compteur['soleil']++;
        } else if(desc.includes('pluie') || desc.includes('bruine')) {
            compteur['pluie']++;
        } else if(desc.includes('orage') || desc.includes('éclair')) {
            compteur['orage']++;
        } else if(desc.includes('brouillard') || desc.includes('brume')) {
            compteur['brouillard']++;
        } else if(desc.includes('nuage')) {
            compteur['nuageux']++;
        } else {
            compteur['autre']++;
        }
    }
    
    // Préparer les données (enlever les zéros)
    var labels = [];
    var valeurs = [];
    var couleurs = [];
    
    var mappingCouleurs = {
        'soleil': '#ffd700',
        'nuageux': '#a9a9a9',
        'pluie': '#4682b4',
        'orage': '#4b0082',
        'brouillard': '#d3d3d3',
        'autre': '#7ecdf5'
    };
    
    for(var type in compteur) {
        if(compteur[type] > 0) {
            labels.push(type.charAt(0).toUpperCase() + type.slice(1));
            valeurs.push(compteur[type]);
            couleurs.push(mappingCouleurs[type] || '#7ecdf5');
        }
    }
    
    var ctx = document.getElementById('chartDonut').getContext('2d');
    
    new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: valeurs,
                backgroundColor: couleurs,
                borderColor: 'white',
                borderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: 'white' }
                }
            }
        }
    });
}

// =========================================
// TABLEAU: Remplir le tableau
// =========================================
function remplirTableau() {
    var tbody = document.getElementById('tableauCorps');
    tbody.innerHTML = '';
    
    // Trier par date décroissante (plus récent en premier)
    toutesLesDonnees.sort(function(a, b) {
        return new Date(b.date_sauvegarde) - new Date(a.date_sauvegarde);
    });
    
    for(var i = 0; i < toutesLesDonnees.length; i++) {
        var d = toutesLesDonnees[i];
        
        // Formater la date
        var date = new Date(d.date_sauvegarde);
        var dateFormatee = date.toLocaleDateString('fr-FR') + ' ' + 
                           date.toLocaleTimeString('fr-FR', {hour: '2-digit', minute:'2-digit'});
        
        var tr = document.createElement('tr');
        tr.innerHTML = `
            <td><b>${d.ville}</b></td>
            <td>${d.pays}</td>
            <td><span class="badge">${d.temperature}°C</span></td>
            <td>${d.ressenti || d.temperature}°C</td>
            <td>${d.humidite || '--'}%</td>
            <td>${d.vent || '--'} km/h</td>
            <td>${d.description || '---'}</td>
            <td><small>${dateFormatee}</small></td>
        `;
        tbody.appendChild(tr);
    }
}