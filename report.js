function addShortcutForSummary() {
    window.addEventListener('keydown', function(event) {
        // Sjekk om brukeren trykker 'z' eller 'Z'
        if (event.key.toLowerCase() === 'z') {
            // Unngå å utløse snarveien hvis brukeren skriver i et tekstfelt
            const activeElem = document.activeElement;
            if (activeElem && (activeElem.tagName === 'INPUT' || activeElem.tagName === 'TEXTAREA' || activeElem.isContentEditable)) {
                return;
            }

            // Hent ut eksisterende data fra applikasjonen
            const data = getFormDataObject();

            // Formater Uavhengige Variabler (IV)
            let ivSummary = "";
            if (data.ivs && data.ivs.length > 0) {
                ivSummary = data.ivs.map((iv, i) => {
                    const name = iv.navn.trim() || `Uavhengig Variabel #${i + 1}`;
                    const levels = iv.nivaaer.trim() || "Ingen nivåer oppgitt";
                    return `<li><strong>${name}:</strong> [${levels}]</li>`;
                }).join('');
            } else {
                ivSummary = "<li><em>Ingen IV definert ennå.</em></li>";
            }

            // Formater Avhengige Variabler (DV)
            let dvSummary = "";
            if (data.dvs && data.dvs.length > 0) {
                dvSummary = data.dvs.map((dv, i) => {
                    const name = dv.navn.trim() || `Avhengig Variabel #${i + 1}`;
                    return `<li>${name}</li>`;
                }).join('');
            } else {
                dvSummary = "<li><em>Ingen DV definert ennå.</em></li>";
            }

            // Map eksperimenttype til lesbar norsk
            let designText = "Ikke valgt";
            if (data.designType === "between") designText = "Mellomgruppedesign (Between-Subjects)";
            if (data.designType === "within") designText = "Inngruppedesign (Within-Subjects)";

            // Hent tidsberegning fra grensesnittet
            const totalSessionTime = document.getElementById('total-session-time').innerText || "0";
            const timePerTrial = data.timePerTrial || "0";

            // Sjekk om fullskjerms-dialogen allerede finnes, hvis ikke lag den
            let modal = document.getElementById('viewport-summary-modal');
            if (!modal) {
                modal = document.createElement('div');
                modal.id = 'viewport-summary-modal';
                
                // Styling som tvinger dialogen til å dekke hele viewporten med stor tekst
                modal.style.position = 'fixed';
                modal.style.top = '0';
                modal.style.left = '0';
                modal.style.width = '100vw';
                modal.style.height = '100vh';
                modal.style.backgroundColor = '#121212';
                modal.style.color = '#e0e0e0';
                modal.style.zIndex = '9999';
                modal.style.display = 'flex';
                modal.style.flexDirection = 'column';
                modal.style.justifyContent = 'center';
                modal.style.alignItems = 'center';
                modal.style.padding = '40px';
                modal.style.boxSizing = 'border-box';
                modal.style.overflowY = 'auto';
                modal.style.fontFamily = 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif';
                
                document.body.appendChild(modal);
            }

            // Generer HTML-innholdet med stor tekst og tydelig struktur
            modal.innerHTML = `
                <div style="max-width: 900px; width: 100%; font-size: 1.4rem; line-height: 1.6;">
                    <h1 style="color: #bb86fc; font-size: 2.5rem; border-bottom: 2px solid #333; padding-bottom: 15px; margin-bottom: 30px; text-align: center;">
                        🔬 SAMMENDRAG AV EKSPERIMENTPLAN
                    </h1>
                    
                    <p style="margin-bottom: 25px;">
                        <strong style="color: #03dac6;">🤔 Forskningsspørsmål:</strong><br>
                        <span style="font-style: italic; color: #fff;">"${data.rq.trim() || "Ikke utfylt ennå."}"</span>
                    </p>
                    
                    <p style="margin-bottom: 20px;">
                        <strong style="color: #03dac6;">🧬 Uavhengige Variabler (IV) & Nivåer:</strong>
                        <ul style="margin-left: 25px; margin-top: 5px;">${ivSummary}</ul>
                    </p>
                    
                    <p style="margin-bottom: 20px;">
                        <strong style="color: #03dac6;">📊 Avhengige Variabler (DV):</strong>
                        <ul style="margin-left: 25px; margin-top: 5px;">${dvSummary}</ul>
                    </p>
                    
                    <p style="margin-bottom: 25px;">
                        <strong style="color: #03dac6;">📐 Eksperimentell Design:</strong> ${designText}
                    </p>
                    
                    <p style="margin-bottom: 25px;">
                        <strong style="color: #03dac6;">👥 Deltakere:</strong> ${data.sampleSize || "Ikke oppgitt"} (N)
                    </p>
                    
                    <p style="margin-bottom: 30px; border-top: 1px solid #333; padding-top: 20px;">
                        <strong style="color: #ffd700;">⏱️ Tidsberegning & Forsøk (Trials):</strong><br>
                        • Oppvarmingsrunder (Warm-up): <strong>${data.trialsWarmup || "0"}</strong> runder<br>
                        • Reelle forsøk (Trials): <strong>${data.trialsExp || "0"}</strong> runder<br>
                        • Tid per enkeltforsøk: <strong>${timePerTrial}</strong> sekunder<br>
                        • <span style="font-size: 1.6rem;">Beregnet totaltid per økt: <strong style="color: #03dac6;">${totalSessionTime} minutter</strong></span>
                    </p>
                    
                    <div style="text-align: center; margin-top: 40px;">
                        <button id="close-summary-btn" style="background-color: #bb86fc; color: #000; font-weight: bold; border: none; padding: 15px 40px; font-size: 1.2rem; border-radius: 6px; cursor: pointer; transition: opacity 0.2s;">
                            Lukk sammendrag (eller trykk Esc)
                        </button>
                    </div>
                </div>
            `;

            // Vis modalen
            modal.style.display = 'flex';

            // Lukke-funksjon for knappen
            document.getElementById('close-summary-btn').addEventListener('click', function() {
                modal.style.display = 'none';
            });

            // Lar brukeren lukke vinduet med "Escape"-tasten i tillegg
            const closeOnEsc = function(escEvent) {
                if (escEvent.key === 'Escape') {
                    modal.style.display = 'none';
                    window.removeEventListener('keydown', closeOnEsc);
                }
            };
            window.addEventListener('keydown', closeOnEsc);
        }
    });
}

// Aktiver funksjonen
addShortcutForSummary();