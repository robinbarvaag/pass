# Ordliste for oversettelse (nb → en, es, de, pl)

Status: KI-oversatt, ikke kvalitetssikret. Laget 2026-12-02 for innholdet i `content/autopass-no/i18n`. En fagperson per språk bør gå gjennom listen før lansering.

- **Kilde:** `content/autopass-no/i18n/glossary.json`. Seeden lager ett `glossaryTerm`-dokument per term (Studio: Oversettelse → Ordliste), så «Oversett»-knappen bruker de samme ordene. Denne filen er en kopi for lesing. En test i `tooling/scripts/sanity/build-seed.test.ts` sjekker at tabellene under og JSON-filen er like.
- **Navn oversettes ikke:** AutoPASS, AutoPASS Samvirke, autopass.no, alle bompengeselskap og utstedere (Fjellinjen, Vegfinans, Ferde, Vegamot, Bompengeselskap Nord, Flyt, AutoSync, SkyttelPASS, Tolltickets, ØresundPay, BroBizz, Ayvens), Epass24, prosjektnavn (Bypakke Bergen, Oslopakke 3 …) og lovnavn i parentes (tvisteloven).
- **Norske etater:** norsk navn først, forklaring i parentes første gang på en side: «Statens vegvesen (the Norwegian Public Roads Administration)».
- **Tiltaleform** følger `translationNote` i `packages/cms/src/languages.ts`: en «you», es «usted», de «Sie», pl imperativ i 2. person («sprawdź»). Polsk: unngå kjønnede fortidsformer i titler («Mam fakturę», ikke «Dostałem fakturę»).
- **Grensesnittet** (strengtabellene i `apps/web`) bruker de samme termene som innholdet. Endres en term her, endres den der også.
- **Sider som bare finnes på norsk** får «(in Norwegian)», «(en noruego)», «(auf Norwegisch)», «(po norwesku)» i lenketeksten.

## Termer

| nb | en | es | de | pl | Merknad |
|---|---|---|---|---|---|
| bompengeselskap | toll company | empresa de peaje | Mautgesellschaft | operator opłat drogowych | Ett av de fem regionale, fylkeseide selskapene som eier bomstasjonene og fakturerer dem uten avtale. Ikke utsteder. |
| utsteder | toll service provider | proveedor de servicios de peaje | Mautdienstanbieter | dostawca usług opłat drogowych | Selskapet som lager brukeravtalen, sender brikken og fakturerer avtalekunder. Engelsk som på autopass.no. Kortform etter første omtale: provider / proveedor / Anbieter / dostawca. |
| brikke | toll tag | dispositivo de peaje | Mautbox | transponder | AutoPASS-brikken (OBU) på frontruta. Aldri «chip». |
| brukeravtale | user agreement | contrato de usuario | Nutzervertrag | umowa użytkownika | Avtalen med utstederen som hører til brikken. |
| bomstasjon | toll station | punto de peaje | Mautstation | punkt poboru opłat | |
| bompenger | road tolls | peajes | Maut | opłaty drogowe | |
| passering | toll passage | paso por peaje | Durchfahrt | przejazd | Én kjøring gjennom en bomstasjon. |
| faktura | invoice | factura | Rechnung | faktura | |
| klage | complaint | reclamación | Beschwerde | reklamacja | |
| fritak | exemption | exención | Befreiung | zwolnienie z opłat | |
| rabatt | discount | descuento | Rabatt | zniżka | |
| takst | rate | tarifa | Tarif | stawka | |
| takstgruppe | rate group | grupo de tarifa | Tarifgruppe | grupa taryfowa | |
| miljødifferensierte takster | environmentally differentiated rates | tarifas diferenciadas por criterios ambientales | umweltabhängige Tarife | stawki zróżnicowane ze względu na emisje | |
| nullutslippskjøretøy | zero-emission vehicle | vehículo de cero emisiones | emissionsfreies Fahrzeug | pojazd zeroemisyjny | |
| tunge kjøretøy | heavy vehicles | vehículos pesados | schwere Fahrzeuge | pojazdy ciężkie | Tillatt totalvekt over 3500 kg. |
| obligatorisk brikke | mandatory toll tag | dispositivo de peaje obligatorio | Mautbox-Pflicht | obowiązkowy transponder | |
| forflytningshemmede | people with impaired mobility | personas con movilidad reducida | Menschen mit eingeschränkter Mobilität | osoby z niepełnosprawnością ruchową | |
| parkeringstillatelse for forflytningshemmede | disabled parking permit | tarjeta de estacionamiento para personas con movilidad reducida | Parkausweis für Menschen mit Behinderung | karta parkingowa dla osób niepełnosprawnych | |
| utrykningskjøretøy | emergency vehicle | vehículo de emergencia | Einsatzfahrzeug | pojazd uprzywilejowany | |
| oppslagsgebyr | lookup fee | tasa de consulta | Halterabfragegebühr | opłata za ustalenie właściciela | Gebyr for å slå opp eieren i kjøretøyregisteret i eierens land. |
| eierskifte | change of ownership | cambio de titularidad | Halterwechsel | zmiana właściciela | |
| bompengeprosjekt | toll project | proyecto de peaje | Mautprojekt | projekt drogowy finansowany z opłat | |
| bypakke | urban transport package | paquete de transporte urbano | städtisches Verkehrspaket | miejski pakiet transportowy | Egennavnet (Bypakke Bergen) beholdes; bare fellesordet oversettes. |
| Statens vegvesen | Norwegian Public Roads Administration | Administración Noruega de Carreteras | Norwegische Straßenverwaltung | Norweska Administracja Dróg Publicznych | Norsk navn først, forklaring i parentes. |
| Vegdirektoratet | Norwegian Directorate of Public Roads | Dirección Noruega de Carreteras | Norwegisches Straßendirektorat | Norweska Dyrekcja Dróg Publicznych | Norsk navn først, forklaring i parentes. |
| Kjøretøyregisteret | Norwegian Vehicle Register | Registro Noruego de Vehículos | norwegisches Fahrzeugregister | norweski rejestr pojazdów | |
| kjøretøygruppe M1 | vehicle category M1 | categoría de vehículo M1 | Fahrzeugklasse M1 | kategoria pojazdu M1 | |
| euroklasse | Euro emission class | clase de emisiones Euro | Euro-Schadstoffklasse | klasa emisji Euro | |

## Oversettes ikke

| nb |
|---|
| Epass24 |
| EETS |
| Autosys |
| Oslopakke 3 |

## URL-deler for oppgavene

Korte, små bokstaver, ASCII og unike per språk (`packages/cms/src/schema/slug.ts`). Oppgavene og referansesidene deler adresserommet `/<språk>/<url-del>`.

| Oppgave | nb | en | es | de | pl |
|---|---|---|---|---|---|
| Finn bompengeselskap | finn-bompengeselskap | find-toll-company | buscar-empresa-de-peaje | mautgesellschaft-finden | znajdz-operatora |
| Søk fritak | fritak | apply-for-exemption | solicitar-exencion | befreiung-beantragen | wniosek-o-zwolnienie |
| Faktura | faktura | invoice | factura | rechnung | faktura |
| Klage | klage | complain | reclamar | beschwerde | reklamacja |
| Kontakt | kontakt | contact | contacto | kontakt | kontakt |
| Brikke og avtale | brikke-og-avtale | tag-and-agreement | dispositivo-y-contrato | mautbox-und-vertrag | transponder-i-umowa |
| Kjøpt eller solgt bil | kjopt-eller-solgt-bil | bought-or-sold-a-car | compra-o-venta-de-coche | auto-gekauft-oder-verkauft | kupno-lub-sprzedaz-auta |
| Utenlandsk bilist | utenlandsk-bilist | foreign-driver | conductor-extranjero | fahrer-aus-dem-ausland | kierowca-z-zagranicy |
| Tunge kjøretøy | tunge-kjoretoy | heavy-vehicles | vehiculos-pesados | schwere-fahrzeuge | pojazdy-ciezkie |
| Priser | priser | prices | precios | preise | ceny |

## URL-deler for referansesidene

| Side | nb | en | es | de | pl |
|---|---|---|---|---|---|
| Om bompengeordningen | om-bompengeordningen | about-the-toll-system | sobre-el-sistema-de-peajes | ueber-das-mautsystem | o-systemie-oplat-drogowych |
| Fritak | fritaksordninger | exemption-schemes | exenciones | befreiungen | zwolnienia-z-oplat |
| Klage | klagerett | right-to-complain | derecho-de-reclamacion | beschwerderecht | prawo-do-reklamacji |
| Utenlandske kjøretøy | (bare en) | foreign-vehicles | vehiculos-extranjeros | auslaendische-fahrzeuge | pojazdy-zagraniczne |
| Tilgjengelighetserklæring | tilgjengelighetserklaering | accessibility-statement | declaracion-de-accesibilidad | erklaerung-zur-barrierefreiheit | deklaracja-dostepnosci |
| Betaling | betaling | payment | pago | zahlung | platnosc |
| Eierskifte bil | eierskifte-bil | change-of-ownership | cambio-de-titularidad | halterwechsel | zmiana-wlasciciela |
| Kontakt et utstederselskap | kontakt-et-utstederselskap | contact-a-toll-service-provider | contactar-con-un-proveedor | mautdienstanbieter-kontaktieren | kontakt-z-dostawca-uslug |
| Obligatorisk brikke | obligatorisk-brikke | mandatory-toll-tag | dispositivo-de-peaje-obligatorio | mautbox-pflicht | obowiazkowy-transponder |
| Rabatt med brikke | rabatt-med-brikke | toll-tag-discount | descuento-con-dispositivo | rabatt-mit-mautbox | znizka-z-transponderem |
| Takster og rabatter | takster-og-rabatter | rates-and-discounts | tarifas-y-descuentos | tarife-und-rabatte | stawki-i-znizki |

Alle referansesidene finnes på alle fem språk, unntatt «Utenlandske kjøretøy», som bare har en engelsk kilde. Mangler en side på et språk, går språkvelgeren til forsiden på det språket, og lenker til siden åpner bokmålsversjonen, merket med `lang="nb"`.
