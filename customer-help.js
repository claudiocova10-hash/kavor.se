(function(root){
  'use strict';
  const copy={
    sv:{
      app:'Kavor guidar dig steg för steg genom värme, el, vatten samt kyl och frys i husbil och husvagn. Du får också checklistor, fordonsprofil, rapporter och Lär & förstå för vatten, el och solceller. Appen finns för iPhone och Android och guiderna fungerar offline.',
      price:'Kavor är ett abonnemang. Aktuellt pris och eventuell kostnadsfri provperiod visas i App Store eller Google Play före köp. Du hanterar och avslutar abonnemanget i den butik där du köpte det.',
      account:'Vanlig användning med butiksabonnemang kräver inget Kavor-konto. En företagslicens aktiveras på kavor.se/activate.html. Logga sedan in i appen med samma e-postadress. Dela aldrig lösenord eller hela licenskoder här.',
      support:'För personlig hjälp mejlar du info@kavor.se. Beskriv din enhet, appversion och vad som händer. Skicka aldrig lösenord, kortuppgifter eller hela licenskoder.',
      safety:'Avbryt användningen vid gaslukt, rök, brandrisk, skadade elkablar eller onormal värme. Lämna riskområdet vid behov. Stäng av gasol och 230 V endast om det kan göras säkert och kontakta behörig hjälp eller 112 vid akut fara.',
      limited:'Jag kan just nu bara svara på vanliga frågor om Kavor. För annan hjälp mejlar du info@kavor.se. Inget kundärende har skickats.',
    },
    en:{
      app:'Kavor guides you through heating, electricity, water and fridge/freezer issues in a motorhome or caravan. It also includes checklists, a vehicle profile, reports and Learn & Understand diagrams for water, electricity and solar. It is available for iPhone and Android; the guides work offline.',
      price:'Kavor is a subscription. Check the current price and any free trial in the App Store or Google Play before buying. Manage or cancel the subscription in the store where you bought it.',
      account:'A store subscription does not require a Kavor account. Activate a business licence at kavor.se/activate.html, then sign in to the app with the same email address. Never share passwords or full licence codes here.',
      support:'For personal help, email info@kavor.se. Include your device, app version and what happens. Never send passwords, payment-card details or full licence codes.',
      safety:'Stop using the system if you smell gas or notice smoke, fire risk, damaged wiring or unusual heat. Leave the risk area if needed. Turn off gas and 230 V only if safe, and contact qualified help or emergency services for immediate danger.',
      limited:'I can currently only answer common questions about Kavor. For other help, email info@kavor.se. No support request has been sent.',
    },
    es:{
      app:'Kavor te guía paso a paso por problemas de calefacción, electricidad, agua y frigorífico/congelador en autocaravanas y caravanas. Incluye listas, perfil del vehículo, informes y diagramas de agua, electricidad y energía solar. Está disponible para iPhone y Android; las guías funcionan sin conexión.',
      price:'Kavor es una suscripción. Consulta el precio actual y cualquier prueba gratuita en App Store o Google Play antes de comprar. Gestiona o cancela la suscripción en la tienda donde la compraste.',
      account:'La suscripción de la tienda no requiere una cuenta Kavor. Activa una licencia empresarial en kavor.se/activate.html e inicia sesión en la app con el mismo correo. Nunca compartas contraseñas ni códigos completos aquí.',
      support:'Para ayuda personal, escribe a info@kavor.se. Indica tu dispositivo, versión de la app y qué ocurre. Nunca envíes contraseñas, datos de tarjetas ni códigos completos de licencia.',
      safety:'Deja de usar el sistema si huele a gas o hay humo, riesgo de incendio, cables dañados o calor anormal. Aléjate del peligro si es necesario. Corta el gas y 230 V solo si es seguro y contacta con personal cualificado o emergencias si hay peligro inmediato.',
      limited:'Ahora solo puedo responder preguntas habituales sobre Kavor. Para otra ayuda, escribe a info@kavor.se. No se ha enviado ninguna solicitud de soporte.',
    },
  };
  function reply(message,language){
    const text=String(message||'').toLowerCase();
    const t=copy[language]||copy.sv;
    if(/gaslukt|luktar gas|rök|brandrisk|brinner|skadad.*kabel|onormal.*värme|smell.*gas|smoke|fire risk|damaged.*wir|unusual heat|huele.*gas|humo|incendio|cables? dañado|calor anormal/.test(text))return t.safety;
    if(/pris|kostar|price|cost|precio|cuesta|provperiod|trial|prueba|abonnemang|subscription|suscripci/.test(text))return t.price;
    if(/konto|account|cuenta|licen|logga|log.?in|sign.?in|inicia.*sesi/.test(text))return t.account;
    if(/support|kontakt|contact|claudio|människa|human|persona/.test(text))return t.support;
    if(/^(hur fungerar kavor\??|how does kavor work\??|¿?cómo funciona kavor\??)$/.test(text.trim()))return t.app;
    return null;
  }
  root.KavorCustomerHelp=Object.freeze({reply,unavailable:language=>(copy[language]||copy.sv).limited});
})(window);
