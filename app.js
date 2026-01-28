import { DataManager } from './dataManager.js';
import { UIManager } from './uiManager.js';

const db = new DataManager();
const ui = new UIManager();

async function init() {
    const success = await db.loadData();
    if (!success) {
        ui.updateStatus("Erreur", true);
        return;
    }
    ui.updateStatus("Prêt");

    // Remplir les listes déroulantes
    const devTypes = db.getDevTypes();
    ui.updateSelect('g3-devtype', devTypes, 'Tous les métiers');
    
    // Initialiser les pays pour G1 et G2
    refreshCountries('g1');
    refreshCountries('g2');

    setupListeners();
    
    // Premier affichage
    updateGroup1();
    updateGroup2();
    updateGroup3();
}

function setupListeners() {
    // GROUPE 1
    document.getElementById('g1-continent').addEventListener('change', () => {
        refreshCountries('g1');
        updateGroup1();
    });
    document.getElementById('g1-country').addEventListener('change', updateGroup1);

    // GROUPE 2
    document.getElementById('g2-continent').addEventListener('change', () => {
        refreshCountries('g2');
        updateGroup2();
    });
    document.getElementById('g2-country').addEventListener('change', updateGroup2);
    document.getElementById('g2-exp').addEventListener('change', updateGroup2);

    // GROUPE 3
    document.getElementById('g3-continent').addEventListener('change', updateGroup3);
    document.getElementById('g3-devtype').addEventListener('change', updateGroup3);
    document.getElementById('g3-topn').addEventListener('change', updateGroup3);
}

// Fonction générique pour mettre à jour les pays d'un groupe spécifique (g1 ou g2)
function refreshCountries(groupPrefix) {
    const regionSelect = document.getElementById(`${groupPrefix}-continent`);
    const countrySelectId = `${groupPrefix}-country`;
    
    const countries = db.getCountries(regionSelect.value);
    
    // On garde la valeur actuelle si possible
    const currentVal = document.getElementById(countrySelectId).value;
    ui.updateSelect(countrySelectId, countries, 'Tous les pays');
    
    // Restaurer la sélection si elle existe encore dans la nouvelle liste
    if (countries.includes(currentVal)) {
        document.getElementById(countrySelectId).value = currentVal;
    }
}

// --- MISE À JOUR GROUPE 1 : Expérience & Études ---
function updateGroup1() {
    const filters = {
        continent: document.getElementById('g1-continent').value,
        country: document.getElementById('g1-country').value,
        exp: 'all', // Pas de filtre exp ici
        devType: 'all'
    };
    const data = db.filterData(filters);
    ui.renderSalaryExp(db.getSalaryByExp(data));
    ui.renderEducation(db.getSalaryByCat(data, 'EdLevel'));
}

// --- MISE À JOUR GROUPE 2 : Compétences Techniques ---
function updateGroup2() {
    const filters = {
        continent: document.getElementById('g2-continent').value,
        country: document.getElementById('g2-country').value,
        exp: document.getElementById('g2-exp').value,
        devType: 'all'
    };
    const data = db.filterData(filters);
    ui.renderCloud(db.getSalaryByMultiSelect(data, 'PlatformHaveWorkedWith'));
    ui.renderFrameworks(db.getSalaryByMultiSelect(data, 'WebframeHaveWorkedWith'));
}

// --- MISE À JOUR GROUPE 3 : Technologies (Top N) ---
function updateGroup3() {
    const filters = {
        continent: document.getElementById('g3-continent').value,
        country: 'all', // Pas de filtre pays ici
        exp: 'all',
        devType: document.getElementById('g3-devtype').value
    };
    const topN = parseInt(document.getElementById('g3-topn').value) || 5;
    const data = db.filterData(filters);
    
    ui.renderOS(db.getTopNCount(data, 'OpSysProfessionaluse', topN));
    ui.renderComTools(db.getTopNCount(data, 'OfficeStackAsyncHaveWorkedWith', topN));
}

document.addEventListener('DOMContentLoaded', init);