import * as kstoolkit from '//cdn.jsdelivr.net/gh/kaktussoft/ksToolkit@latest/js/ksToolkit.js';
// report definitions
export const reportStand = {
    compare: kstoolkit.GroupBy(['Periode']),
    headers:
        [
            '',
            record => `<h2>Stand van periode ${record.Periode}</h2>
            <div class="table-responsive">
                <table class="table table-sm table-nonfluid table-striped table-bordered table-hover" style="text-align:right">
                    <thead class="bg-info text-white">
                        <tr style="text-align:center">
                            <th colspan="2"></th><th colspan="2">Te maken</th><th colspan="2">Nieuw</th>
                            <th colspan="6">Statistieken</th><th colspan="2">Partijen</th><th></th>
                        </tr>
                        <tr>
                            <th>Pl</th><th style="text-align:left">Speler</th><th>Moy</th><th>Car</th><th>Moy</th><th>Car</th><th>Car</th>
                            <th>HMoy</th><th>LMoy</th><th>Winst</th><th>Gelijk</th><th>Verlies</th><th>Aantal</th><th>Pnt</th><th>Perc</th>
                        </tr>
                    </thead>
                    <tbody>`
        ],
    footers: ['', '</tbody></table></div>'],
    display: record =>
        `<tr>
            <td>${record.Pl}</td>
            <td style="white-space:nowrap;text-align:left"><span class="spelerLink ${record.Actief === '0' ? 'text-danger' : ''}">${kstoolkit.htmlSanitize(record.SpelersNaam)}</span></td>
            <td>${record.Moyenne.replace(/\./g, ',')}</td><td>${record.Car}</td><td>${record.GespMoy.replace(/\./g, ',')}</td><td>${record.newCar}</td>
            <td>${record.sumCar}</td><td>${record.maxMoy.replace(/\./g, ',')}</td><td>${record.minMoy.replace(/\./g, ',')}</td>
            <td>${record.W}</td><td>${record.R}</td><td>${record.V}</td><td>${record.AantalPar}</td><td>${record.sumPartijP}</td>
            <td>${record.Perc.replace(/\./g, ',')}%</td>
        </tr>`
};
export const reportNogTeSpelen = {
    compare: kstoolkit.GroupBy(['periode']),
    headers:
        [
            '',
            record =>
                `<div style="break-inside:avoid">
                    <h2>Nog te spelen partijen van periode ${record.periode}</h2>
                    <table class="table table-sm table-nonfluid table-striped table-bordered table-hover fontsmall">
                        <thead class="bg-info text-white">
                            <tr><th>Speler</th><th style="text-align:right">Aantal</th><th>Spelerslijst</th></tr>
                        </thead>
                        <tbody>`
        ],
    footers: ['', '</tbody></table></div>'],
    display: record =>
        `<tr>
            <td style="white-space:nowrap"><span class="spelerLink">${kstoolkit.htmlSanitize(record.SpelersNaam)}</span></td>
            <td style="text-align:right">${record.Aantal}</td><td>${record.TeSpelenLijst}</td>
        </tr>`
};
const matrixGrouping = kstoolkit.GroupBy(['periode']);
export const reportMatrix = {
    init: state => {
        state.matrixHeader = '';
        const firstRecord = state.rawData[0];
        for (const record of state.rawData) {
            if (matrixGrouping(firstRecord, record) !== -1) break;
            state.matrixHeader += `<th class="vertical-text" style="vertical-align:top">${kstoolkit.htmlSanitize(record.S1naam)}</th>`;
        }
    },
    compare: matrixGrouping,
    headers:
        [
            '<div style="display:flex;flex-wrap:wrap;gap:1em">',
            (record, state) =>
                `<div>
                    <h4>Matrix partijen van periode ${record.periode}</h4>
                    <table class="table table-sm table-nonfluid table-striped table-bordered table-hover" style="text-align:right">
                        <thead class="bg-info text-white">
                            <tr style="text-align:left"><th>Speler</th><th style="text-align:right">#</th>${state.matrixHeader}</tr>
                        </thead>
                        <tbody>`
        ],
    footers: ['</div>', '</tbody></table></div>'],
    display: record =>
        `<tr>
            <td style="white-space:nowrap;text-align:left"><span class="spelerLink ${record.Actief === '0' ? 'text-danger' : ''}">${kstoolkit.htmlSanitize(record.S1naam)}</span></td>
            <td style="color:red;">${record.Number}</td>
            ${record.results.split('|').reduce((acc, e) => acc + `<td>${e}</td>`, '')}
        </tr>`
};
export const reportSpelersLijst = {
    headers: ['<div id="SpelerLijst"><button type="button" class="btn btn-sm btn-primary mb-2 ks_klikbaar">Allemaal</button> '],
    footers: ['</div><div id="ks_output2"></div>'],
    display: record => `<button type="button" class="btn btn-sm btn-info mb-2 ks_klikbaar">${kstoolkit.htmlSanitize(record.SpelersNaam)}</button> `
};
export const reportOptionSpelers = {
    display: record => `<option data-subtext='${record.Car}'>${kstoolkit.htmlSanitize(record.SpelersNaam)}</option>`
};
export const reportSpelersDetails = {
    headers:
        [
            `<div class="table-responsive">
                <table class="table table-sm table-nonfluid table-striped table-bordered table-hover fontsmall" style="text-align:right">
                    <thead class="bg-info text-white">
                        <tr style="text-align:center"><th colspan="2"></th><th colspan="3">Speler1</th><th colspan="3">Speler2</th><th colspan="2"></th></tr>
                        <tr>
                            <th style="text-align:left">Datum</th><th>Per</th><th style="text-align:left">Naam</th><th>Car</th><th>Moy</th>
                            <th style="text-align:left">Naam</th><th>Car</th><th>Moy</th><th>Brt</th><th style="text-align:center">Uits</th>
                        </tr>
                    </thead>
                    <tbody>`
        ],
    footers: ['</tbody></table></div>'],
    display: record =>
        `<tr>
            <td style="text-align:left">${record.DatumF}</td><td style="text-align:right">${record.Periode}</td>
            ${['1', '2'].reduce((acc, e) => acc + `<td style="white-space:nowrap;text-align:left">${kstoolkit.htmlSanitize(record[`Speler${e}`])} (${record[`CarTeMaken${e}`]})</td>
                <td>${record[`Car${e}`]}</td>
                <td>${record[`Moy${e}`].replace(/\./g, ',')}</td>`, '')}
            <td>${record.Beurten}</td><td style="text-align:center">${record.PartijP1}-${record.PartijP2}</td>
        </tr>`
};
// other data
export const invoerForm =
    `<form class="form-inline">
        <div class="form-group  mx-1 mb-1">       
            <input name="Datum" type="text" class="form-control" style="width:7em" placeholder="datum">
        </div>
        <div class="form-group  mx-1 mb-1">       
            <input name="Per" type="text" class="form-control" style="width:3em" placeholder="per">
        </div>
        <div class="form-group mx-1 mb-1"> 
            <select name="spelerN1" data-title="Selecteer speler"></select>
        </div>
        <div class="form-group mx-1 mb-1">
            <input name="Car1" type="text" class="form-control" style="width:3em" placeholder="car">
        </div>
         <div class="form-group mx-1 mb-1"> 
            <select name="spelerN2" data-title="Selecteer speler"></select>
        </div>
        <div class="form-group mx-1 mb-1">
            <input name="Car2" type="text" class="form-control" style="width:3em" placeholder="car">
        </div>
        <div class="form-group mx-1 mb-1">
            <input name="wachtwoord" type="password" placeholder="wachtwoord" class="form-control" style="width:8em">
        </div>
        <div class="form-group mx-1 mb-1">
            <button type="submit" class="btn btn-info mx-1 mb-1">Opslaan</button>
        </div>
    </form>
    <div id="invoerStatus">
    </div>`;