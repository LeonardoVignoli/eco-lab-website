"use strict";
document.addEventListener("DOMContentLoaded", function () {
  const providers = ["30science.com", "assets.gds.it", "associazionetriton.it", "cdn.romadailynews.it", "dimages2.corriereobjects.it", "i.ytimg.com", "i2.res.24o.it", "images2.corriereobjects.it", "rivistanatura.com", "statickodami.akamaized.net", "statics.cedscdn.it", "www.aboutpharma.com", "www.e-cology.it", "www.frontierarieti.com", "www.gedistatic.it", "www.giornaledilipari.it", "www.ilpuntoquotidiano.it", "www.navegnacervia.it", "www.parchilazio.it", "www.radioroma.it", "www.radiosubasio.it", "www.rainews.it", "www.raiplay.it", "www.repstatic.it", "www.rietinvetrina.it", "www.youtube-nocookie.com"];
  const key = "lec-external-consent-v2", version = providers.join("|");
  const it = document.documentElement.lang.startsWith("it");
  const t = (a,b) => it ? a : b;
  let choice = null, returnFocus = null;
  try { const saved = JSON.parse(localStorage.getItem(key));
    if (saved && saved.version === version && Number.isFinite(saved.time) && Date.now() >= saved.time && Date.now()-saved.time < 180*86400000 && Array.isArray(saved.allowed)) choice = saved;
  } catch (_) {}
  const banner = document.createElement("section");
  banner.className = "privacy-banner";
  banner.setAttribute("role", "region");
  banner.setAttribute("aria-label", t("Preferenze privacy", "Privacy preferences"));
  banner.innerHTML = `<button type="button" class="privacy-close" aria-label="${t("Chiudi senza accettare", "Close without accepting")}" data-consent-close>×</button>
    <h2>${t("Immagini e video esterni", "External images and videos")}</h2>
    <p>${t("Per mostrare le anteprime delle notizie e i video usiamo servizi esterni, tra cui YouTube/Google e le testate indicate nelle preferenze. Accettando, tutti questi fornitori riceveranno il tuo IP e dati del browser e potranno usare cookie o altri identificatori, anche fuori dallo SEE. Puoi rifiutare e leggere comunque le notizie. Ricordiamo la scelta su questo browser per 180 giorni.", "News previews and videos use external services, including YouTube/Google and the publishers listed in preferences. If you accept, these providers receive your IP and browser data and may use cookies or other identifiers, including outside the EEA. You can reject and still read the news. Your choice is remembered in this browser for 180 days.")}</p>
    <a href="${it ? '/privacy/' : '/en/privacy/'}">${t("Informativa privacy", "Privacy information")}</a>
    <div class="privacy-actions"><button type="button" data-consent-accept>${t("Accetta tutti", "Accept all")}</button><button type="button" data-consent-reject>${t("Rifiuta", "Reject")}</button><button type="button" data-consent-customize aria-expanded="false">${t("Personalizza", "Customize")}</button></div>
    <fieldset hidden class="privacy-providers"><legend>${t("Scegli i fornitori da autorizzare", "Choose which providers to allow")}</legend></fieldset>`;
  document.body.appendChild(banner);
  const settings = banner.querySelector("fieldset");
  providers.forEach(host => { const label=document.createElement("label"), input=document.createElement("input"); input.type="checkbox"; input.value=host; label.append(input, document.createTextNode(" "+host)); settings.appendChild(label); });
  const save=document.createElement("button"); save.type="button"; save.textContent=t("Salva preferenze", "Save preferences"); settings.appendChild(save);
  function show() {
    returnFocus=document.activeElement;
    settings.querySelectorAll("input").forEach(i => {i.checked=!!choice && choice.allowed.includes(i.value);});
    banner.hidden=false;
  }
  function apply() {
    document.querySelectorAll("[data-external-media]").forEach(container => {
      let url; try {url=new URL(container.dataset.externalUrl);} catch (_) {return;}
      const video=container.dataset.externalKind === "video";
      const allowed=choice && choice.allowed.includes(url.hostname) && url.protocol === "https:" && (!video || url.hostname === "www.youtube-nocookie.com");
      const loaded=container.querySelector("[data-loaded-external]");
      if (!allowed && loaded) loaded.remove();
      container.classList.toggle("is-loaded", !!allowed);
      const notice=container.querySelector(".external-media-notice"); if(notice) notice.hidden=!!allowed;
      if (!allowed || loaded) return;
      const media=document.createElement(video ? "iframe" : "img");
      media.dataset.loadedExternal=""; media.referrerPolicy="no-referrer"; media.loading="lazy";
      if(video) {media.title=container.dataset.externalTitle || "YouTube"; media.allow="encrypted-media; picture-in-picture; fullscreen"; media.allowFullscreen=true;}
      else {media.alt=container.dataset.externalTitle || ""; media.decoding="async";}
      media.src=url.href; container.appendChild(media);
    });
  }
  function commit(allowed) {
    choice={version, time:Date.now(), allowed};
    try {localStorage.setItem(key,JSON.stringify(choice));} catch (_) {}
    banner.hidden=true; apply();
    const status=document.querySelector(".external-reset-status");
    if(status) status.textContent=allowed.length ? t("Preferenze salvate. Puoi modificarle in qualsiasi momento.", "Preferences saved. You can change them at any time.") : t("Contenuti esterni bloccati. I dati già trasmessi e i cookie dei fornitori non possono essere cancellati dal sito.", "External content blocked. Data already sent and provider cookies cannot be deleted by this site.");
    if(returnFocus && returnFocus.isConnected) returnFocus.focus();
  }
  banner.querySelector("[data-consent-accept]").addEventListener("click",()=>commit(providers.slice()));
  banner.querySelector("[data-consent-reject]").addEventListener("click",()=>commit([]));
  banner.querySelector("[data-consent-close]").addEventListener("click",()=>{ if(!choice) commit([]); else {banner.hidden=true; if(returnFocus) returnFocus.focus();} });
  banner.querySelector("[data-consent-customize]").addEventListener("click",function(){settings.hidden=!settings.hidden; this.setAttribute("aria-expanded",String(!settings.hidden));});
  save.addEventListener("click",()=>commit([...settings.querySelectorAll("input:checked")].map(i=>i.value)));
  document.querySelectorAll("[data-disable-external], [data-load-external]").forEach(button=>button.addEventListener("click",()=>{show(); banner.querySelector("[data-consent-accept]").focus();}));
  apply(); banner.hidden=!!choice; if(!choice) show();
});
