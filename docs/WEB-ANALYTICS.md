# Webbstatistik för kavor.se

Konfigurerad 13 december 2026 på grenen `codex/google-analytics-20261213`. Kontot använder `kavor.appinfo@gmail.com`, kontonamn Kavor, egendom Kavor.se, Sverige/Stockholm och SEK. Alla frivilliga kontodatadelningsval och frivilliga e-postutskick är avstängda. Kostnadsfri GA4 standard används. Claudio godkände Analytics-villkoren för Sverige och databehandlingsvillkoren uttryckligen innan de accepterades.

- Konto: `420301049`
- Egendom: `569499337`
- Webbström: `16539449483` (Kavor.se webb, `https://kavor.se`)
- Mätnings-id: `G-HMLVR3LX5D`
- [Analytics](https://analytics.google.com/analytics/web/#/a420301049p569499337/reports/intelligenthome)

## Verifierade kontoinställningar

- Enhanced Measurement avstängd i webbströmmen. Sidor och butiksklick skickas uttryckligen av vår kod.
- Händelse- och användardata: två månader. Återställning vid ny användaraktivitet avstängd. Sparandet bekräftades i gränssnittet.
- Google-signaler och data som tillhandahålls av användaren är inte aktiverade. Insamling av detaljerad plats- och enhetsdata är avstängd.
- Annonsanpassning tillåts i 0 av 307 regioner.
- `app_store_click` och `play_store_click` är skapade som viktiga händelser, utan monetärt standardvärde, med räkning en gång per händelse. Prefixet `google_` är reserverat och används därför inte som händelsenamn. Parametern `store` är `app_store` respektive `google_play`; `placement` anger hero/download/guide.

## Återstår

Publicera till GitHub Pages och verifiera riktig sidvisning och butiksklick i Analytics. Bekräfta även att avslag och återkallat samtycke förhindrar mätning. Rapporter kräver tid för bearbetning och innehåller endast samtyckta besök.

## Funktion

Google-taggen laddas först efter aktivt samtycke (basic consent mode). Avslag och godkännande har likvärdiga knappar. Cookieinställningar finns längst ned på alla sex publika sidor. Valet sparas lokalt i högst 180 dagar och statistikcookies sätts till 90 dagar utan förlängning. Återkallande stänger av GA, tar bort GA-cookies och laddar om sidan.

Mätning sker på startsidan, support, guiden och integritetssidan. Konto- och aktiveringssidorna har enbart valhantering och laddar aldrig Google-taggen. Admin mäts inte. Sid-URL:er skickas utan query/fragment och hänvisande källa bara som origin. Endast Kavors två fasta butiksadresser skickas i klickhändelser. Inga formulärfält läses.

## Verifierat hittills

- `node --test tests/analytics.test.cjs`: sju tester passerar (samtycke, utgångna val, URL-rensning, separata butiksklick, återkallande och undantagna kontosidor).
- JavaScript-syntax och `git diff --check` passerar.
- Webbläsartest med en separat lokal förhandsvisning och test-id: ingen Google-tagg före samtycke eller efter avslag; avslaget finns kvar efter omladdning; Cookieinställningar kan öppnas igen. Förhandsvisningen är stängd och servern avstängd.
- Faktisk Google-insamling återstår att verifiera efter publicering.

Den publicerade versionen med Kavora dold är commit `24f5631441822061d31beefdcc60787aae1f0455`. Originalarbetskatalogen för kavor.se har separata opublicerade användarändringar som inte ska skrivas över.

## Källor

- https://developers.google.com/tag-platform/security/guides/consent?consentmode=basic
- https://developers.google.com/tag-platform/security/guides/privacy
- https://support.google.com/analytics/answer/7667196
- https://www.pts.se/internet-och-telefoni/kakor-cookies
