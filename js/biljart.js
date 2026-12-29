import * as kstoolkit from '//cdn.jsdelivr.net/gh/kaktussoft/ksToolkit@latest/js/ksToolkit.js';
import * as dbdata from './data.js';

let isFirstRun = true;
const weekPlayDay = dayOfWeek => {
    // Sunday - Saturday : 0 - 6
    const lastPlayDate = new Date();
    const daysOffset = dayOfWeek - lastPlayDate.getDay();
    lastPlayDate.setDate(lastPlayDate.getDate() + daysOffset + (daysOffset > 0 ? -7 : 0));
    const dateFormatter = new Intl.DateTimeFormat('nl-NL', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
    return dateFormatter.format(lastPlayDate);
};
const urlParams = new URLSearchParams(window.location.search);
const baseElement = document.getElementById('ks_output');
document.getElementById('nav-item-1').addEventListener('click', e => {
    kstoolkit.navEvent(e, async () => {
        baseElement.innerHTML = await kstoolkit.embedFile('klant/welkom.txt');
        document.getElementById('huidig_jaar').textContent = new Date().getFullYear();
        isFirstRun = false;
    });
});
document.getElementById('nav-item-2').addEventListener('click', e => {
    kstoolkit.navEvent(e, () => {
        kstoolkit.getServerDataMakeReportPutInElem('php/stand.php', dbdata.reportStand, baseElement);
    });
});
document.getElementById('nav-item-3').addEventListener('click', e => {
    kstoolkit.navEvent(e, () => {
        kstoolkit.getServerDataMakeReportPutInElem('php/tespelen.php', dbdata.reportNogTeSpelen, baseElement);
        isFirstRun = false;
    });
});
document.getElementById('nav-item-4').addEventListener('click', e => {
    kstoolkit.navEvent(e, () => {
        kstoolkit.getServerDataMakeReportPutInElem('php/tespelen_matrix.php', dbdata.reportMatrix, baseElement);
        isFirstRun = false;
    });
});
{
    let clickedPlayer = null;
    const partijUitslagen = 'nav-item-5';
    baseElement.addEventListener('click', e => {
        if (e.target.matches('span.spelerLink')) {
            clickedPlayer = e.target.textContent;
            document.getElementById(partijUitslagen).click();
        }
    });
    document.getElementById(partijUitslagen).addEventListener('click', e => {
        kstoolkit.navEvent(e, async () => {
            {
                await kstoolkit.getServerDataMakeReportPutInElem('php/spelers_lijst.php', dbdata.reportSpelersLijst, baseElement);
                baseElement.querySelector('#SpelerLijst')?.addEventListener('click', e => {
                    if (e.target.matches('.ks_klikbaar')) {
                        // found the target. Make the pressed button class 'active'
                        e.currentTarget.querySelector('button.active')?.classList.remove('active');
                        e.target.classList.add('active');
                        kstoolkit.transferData('php/spelers_details.php', 'GET', new URLSearchParams({ SpelersNaam: e.target.textContent }))
                            .then(kstoolkit.processResponsePromise)
                            .then(data => {
                                const output = kstoolkit.createOutput(dbdata.reportSpelersDetails)(data);
                                baseElement.querySelector('#ks_output2').innerHTML = output || 'geen records gevonden!';
                            });
                    }
                });
            }
            if (isFirstRun) {
                clickedPlayer = urlParams.get('speler');
            }
            if (clickedPlayer) {
                [...baseElement.querySelectorAll('#SpelerLijst button.ks_klikbaar')].find(e => e.textContent === clickedPlayer)?.click();
            }
            clickedPlayer = null;
            isFirstRun = false;
        });
    });
}
{
    let password = '';
    // Sunday - Saturday : 0 - 6
    let date;
    document.getElementById('nav-item-6').addEventListener('click', e => {
        kstoolkit.navEvent(e, async () => {
            const currentOption = e.currentTarget;
            baseElement.innerHTML = dbdata.invoerForm;
            const partijForm = baseElement.querySelector('form');
            {
                // fill the form
                partijForm.querySelector('input[name="Datum"]').value = date ?? weekPlayDay(4);
                partijForm.querySelector('input[name="wachtwoord"]').value = password;
                await kstoolkit.getServerDataMakeReportPutInElem('php/spelers_lijst.php?Actief', dbdata.reportOptionSpelers, partijForm.querySelector('select[name="spelerN1"]'));
                partijForm.querySelector('select[name="spelerN2"]').innerHTML = partijForm.querySelector('select[name="spelerN1"]').innerHTML;
            }
            for (const e of partijForm.querySelectorAll('select')) {
                $(e).selectpicker();
            }
            partijForm.querySelector('select[name="spelerN1"]').focus();
            // save date and password for later use
            partijForm.querySelector('input[name="Datum"]').addEventListener('change', e => { date = e.currentTarget.value; });
            partijForm.querySelector('input[name="wachtwoord"]').addEventListener('change', e => { password = e.currentTarget.value; });
            partijForm.addEventListener('submit', async e => {
                partijForm.querySelector('[type="submit"]').disabled = true;
                e.preventDefault();
                // clear previous message
                baseElement.querySelector('#invoerStatus').innerHTML = '';
                // send form data to server and get return code back
                const postAnswer = await kstoolkit.transferData('php/partij_voegtoe.php', 'POST', new FormData(e.currentTarget)).then(kstoolkit.processResponsePromise);
                if (postAnswer.error) {
                    baseElement.querySelector('#invoerStatus').innerHTML = `<span class="bg-warning">${postAnswer.error}</span>`;
                } else {
                    baseElement.querySelector('#invoerStatus').innerHTML = `<span class="bg-success text-white">${postAnswer.message}</span>`;
                    setTimeout(() => { currentOption.click(); }, 1000);
                }
                partijForm.querySelector('[type="submit"]').disabled = false;
            });
            isFirstRun = false;
        });
    });
}
document.getElementById('nav-item-7').addEventListener('click', e => {
    e.preventDefault();
    window.open('documenten', '_blank');
    isFirstRun = false;
});
document.getElementById(urlParams.get('optie') ?? 'nav-item-1')?.click();
document.getElementById('koptekst').innerHTML = await kstoolkit.embedFile('klant/koptekst.txt');