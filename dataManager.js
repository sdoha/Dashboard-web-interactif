export class DataManager {
    constructor() {
        this.data = [];
        this.rates = {
            'USD': 0.92, 'EUR': 1.0, 'GBP': 1.17, 'CAD': 0.68, 'AUD': 0.60,
            'BRL': 0.18, 'INR': 0.011, 'PLN': 0.23, 'RUB': 0.01, 'SEK': 0.088
        };
    }

    async loadData() {
        try {
            console.log("Chargement des données...");
            const files = ['./data/survey_results_WE.json', './data/survey_results_NA.json'];
            
            const responses = await Promise.all(files.map(url => fetch(url)));
            const jsons = await Promise.all(responses.map(res => {
                if (!res.ok) throw new Error(`Fichier introuvable : ${res.url}`);
                return res.json();
            }));

            const europe = jsons[0].map(d => ({ ...d, Region: 'Europe' }));
            const northAmerica = jsons[1].map(d => ({ ...d, Region: 'NorthAmerica' }));

            this.data = [...europe, ...northAmerica];
            return true;
        } catch (e) {
            console.error("Erreur LoadData:", e);
            return false;
        }
    }

    getDevTypes() {
        const types = new Set();
        this.data.forEach(d => {
            if (d.DevType && d.DevType !== 'NA') {
                d.DevType.split(';').forEach(t => types.add(t.trim()));
            }
        });
        return [...types].sort();
    }
    // -----------------------------------------

    getCountries(region) {
        let subset = this.data;
        if (region !== 'all') subset = subset.filter(d => d.Region === region);
        return [...new Set(subset.map(d => d.Country))].filter(Boolean).sort();
    }

    filterData(filters) {
        return this.data.filter(d => {
            // Filtre Continent
            if (filters.continent !== 'all' && d.Region !== filters.continent) return false;
            
            // Filtre Pays
            if (filters.country !== 'all' && d.Country !== filters.country) return false;
            
            // Filtre Expérience
            if (filters.exp !== 'all') {
                const years = this._parseYears(d.YearsCodePro);
                if (filters.exp === 'Junior' && years > 2) return false;
                if (filters.exp === 'Mid' && (years < 3 || years > 5)) return false;
                if (filters.exp === 'Senior' && (years < 6 || years > 10)) return false;
                if (filters.exp === 'Expert' && years < 11) return false;
            }

            // Filtre Métier (DevType)
            if (filters.devType && filters.devType !== 'all') {
                if (!d.DevType || !d.DevType.includes(filters.devType)) return false;
            }

            return true;
        });
    }

    _getSalaryInEur(d) {
        let val = parseFloat(d.ConvertedCompYearly);
        if (!isNaN(val) && val > 0) return Math.round(val * 0.92);

        if (d.CompTotal && d.Currency) {
            let total = parseFloat(d.CompTotal);
            let currencyCode = d.Currency.substring(0, 3); 
            let rate = this.rates[currencyCode] || 0.92;
            
            if (!isNaN(total) && total > 0 && total < 1000000000) {
                return Math.round(total * rate);
            }
        }
        return 0;
    }

    _parseYears(val) {
        if (!val) return 0;
        const s = String(val);
        if (s.includes('Less')) return 0.5;
        if (s.includes('More')) return 21;
        return parseFloat(s) || 0;
    }

    _mean(arr) {
        if (!arr.length) return 0;
        return arr.reduce((a, b) => a + b, 0) / arr.length;
    }

    getSalaryByExp(data) {
        const groups = {};
        data.forEach(d => {
            const salary = this._getSalaryInEur(d);
            if (salary === 0) return;
            const y = Math.floor(this._parseYears(d.YearsCodePro));
            if (y > 35) return; 
            if (!groups[y]) groups[y] = [];
            groups[y].push(salary);
        });
        const labels = Object.keys(groups).sort((a,b) => a - b);
        const values = labels.map(l => Math.round(this._mean(groups[l])));
        return { labels, values };
    }

    getSalaryByCat(data, key) {
        const groups = {};
        data.forEach(d => {
            const salary = this._getSalaryInEur(d);
            if (salary === 0) return;
            let cat = d[key];
            if (!cat || cat === 'NA') return;
            if (cat.includes('Bachelor')) cat = 'Bachelor';
            else if (cat.includes('Master')) cat = 'Master';
            else if (cat.includes('Professional')) cat = 'Pro Degree';
            if (!groups[cat]) groups[cat] = [];
            groups[cat].push(salary);
        });
        const sorted = Object.entries(groups)
            .map(([k, v]) => ({ label: k, val: Math.round(this._mean(v)) }))
            .sort((a, b) => b.val - a.val);
        return { labels: sorted.map(i => i.label), values: sorted.map(i => i.val) };
    }

    getSalaryByMultiSelect(data, key) {
        const groups = {};
        data.forEach(d => {
            const salary = this._getSalaryInEur(d);
            if (salary === 0) return;
            if (!d[key]) return;
            d[key].split(';').forEach(item => {
                const tech = item.trim();
                if (!groups[tech]) groups[tech] = [];
                groups[tech].push(salary);
            });
        });
        const sorted = Object.entries(groups)
            .filter(([_, v]) => v.length > 5)
            .map(([k, v]) => ({ label: k, val: Math.round(this._mean(v)) }))
            .sort((a, b) => b.val - a.val)
            .slice(0, 10);
        return { labels: sorted.map(i => i.label), values: sorted.map(i => i.val) };
    }

    getTopNCount(data, key, n) {
        const counts = {};
        data.forEach(d => {
            if (!d[key]) return;
            d[key].split(';').forEach(item => {
                const t = item.trim();
                counts[t] = (counts[t] || 0) + 1;
            });
        });
        const sorted = Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, n);
        return { labels: sorted.map(i => i[0]), values: sorted.map(i => i[1]) };
    }
}