# Pansion Frane – web

Statičan site za GitHub Pages.

## Objava
1. Novi GitHub repo, uploadaj SAV sadržaj ove mape u root.
2. Settings → Pages → Deploy from branch → main / root.
3. Domena: Settings → Pages → Custom domain → hotel-frane.com (GitHub kreira CNAME). DNS: A zapisi 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153; CNAME www → <korisnik>.github.io. Uključi "Enforce HTTPS".
4. Google Search Console: dodaj domenu, pošalji https://hotel-frane.com/sitemap.xml.

## Prije objave upisati
- frane-data.js: WEB3FORMS_KEY (web3forms.com, besplatno), PRICES, SEASONS, MIN_NIGHTS, obrisati DEMO BOOKED_DATES.
- Sve oznake [UPISATI] / [PROVJERITI] u tekstovima.
- Ako domena nije hotel-frane.com: zamijeni u svim .html, sitemap.xml i robots.txt.

## Stare adrese
GitHub Pages nema 301. Stare Joomla adrese imaju stranice s preusmjerenjem (meta refresh + canonical) i 404.html koji hvata /ponuda-smjestaja/*.
