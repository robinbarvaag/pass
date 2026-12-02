// Words the server writes into action cards, in the five site languages. The model never writes
// these: they come from the engine result, so a card always says what resolveActor decided.
import type { HandoffPurpose, ReasonCode } from "@autopass/core/routing";
import type { Fuel, VehicleKind } from "@autopass/toll-engine";
import type { AssistantLocale } from "./protocol";

export type ServerStrings = {
  reason: (code: ReasonCode, name: string, via: string | undefined) => string;
  goTo: (purpose: HandoffPurpose, name: string) => string;
  prefill: {
    postcode: string;
    invoiceSender: string;
    hasAgreement: string;
    issuer: string;
    vehicleOrigin: string;
    fritakType: string;
    station: string;
    kommune: string;
  };
  yes: string;
  no: string;
  unknown: string;
  foreign: string;
  norwegian: string;
  vehicle: Record<VehicleKind, string>;
  fuel: Record<Fuel, string>;
  /** «2. desember kl. 07.30» */
  at: (date: string, time: string) => string;
  /** Put in place of a phone number, e-mail address or link we cannot vouch for. */
  removedContact: string;
  error: string;
  busy: string;
  notConfigured: string;
};

const dateIn = (lang: string, date: string) =>
  new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${date}T12:00:00Z`),
  );

const nb: ServerStrings = {
  reason: (code, name, via) =>
    ({
      bosted: `Fordi ${via ? `postnummer ${via}` : "der du bor"} hører til ${name}.`,
      postcodeOverride: `Fordi ${via ? `postnummer ${via}` : "postnummeret ditt"} hører til ${name}.`,
      invoiceSender: `Fordi fakturaen kom fra ${name}.`,
      agreementIssuer: `Fordi du har avtale med ${name}.`,
      stationOwner: `Fordi ${name} eier bomstasjonen.`,
      foreignNoAgreement: `Fordi utenlandske kjøretøy uten avtale registrerer seg hos ${name}.`,
    })[code],
  goTo: (purpose, name) =>
    ({
      fritak: `Søk fritak hos ${name}`,
      faktura: `Se fakturaen hos ${name}`,
      klage: `Klag hos ${name}`,
      kontakt: `Kontakt ${name}`,
      avtale: `Skaff avtale hos ${name}`,
      registrering: `Registrer deg hos ${name}`,
    })[purpose],
  prefill: {
    postcode: "Postnummer",
    invoiceSender: "Fakturaen kom fra",
    hasAgreement: "Brikke og avtale",
    issuer: "Utsteder",
    vehicleOrigin: "Kjøretøyet er",
    fritakType: "Fritak",
    station: "Bomstasjon",
    kommune: "Kommune",
  },
  yes: "ja",
  no: "nei",
  unknown: "vet ikke",
  foreign: "utenlandsk",
  norwegian: "norsk",
  vehicle: { personbil: "Personbil", varebil: "Varebil", tung: "Over 3,5 tonn" },
  fuel: { fossil: "bensin/diesel", el: "elbil", hydrogen: "hydrogen", hybrid: "ladbar hybrid" },
  at: (date, time) => `${dateIn("nb", date)} kl. ${time.replace(":", ".")}`,
  removedContact: "[kontaktinfo fjernet]",
  error: "Assistenten svarer ikke akkurat nå. Prøv igjen, eller bruk søkeresultatene.",
  busy: "Mange spør akkurat nå. Vent litt og prøv igjen.",
  notConfigured: "Assistenten er ikke slått på her.",
};

const en: ServerStrings = {
  reason: (code, name, via) =>
    ({
      bosted: `Because ${via ? `postcode ${via}` : "where you live"} belongs to ${name}.`,
      postcodeOverride: `Because ${via ? `postcode ${via}` : "your postcode"} belongs to ${name}.`,
      invoiceSender: `Because the invoice came from ${name}.`,
      agreementIssuer: `Because you have an agreement with ${name}.`,
      stationOwner: `Because ${name} owns the toll station.`,
      foreignNoAgreement: `Because foreign vehicles without an agreement register with ${name}.`,
    })[code],
  goTo: (purpose, name) =>
    ({
      fritak: `Apply for an exemption at ${name}`,
      faktura: `See the invoice at ${name}`,
      klage: `Complain to ${name}`,
      kontakt: `Contact ${name}`,
      avtale: `Get an agreement from ${name}`,
      registrering: `Register with ${name}`,
    })[purpose],
  prefill: {
    postcode: "Postcode",
    invoiceSender: "Invoice from",
    hasAgreement: "Tag and agreement",
    issuer: "Issuer",
    vehicleOrigin: "Vehicle",
    fritakType: "Exemption",
    station: "Toll station",
    kommune: "Municipality",
  },
  yes: "yes",
  no: "no",
  unknown: "don’t know",
  foreign: "foreign",
  norwegian: "Norwegian",
  vehicle: { personbil: "Car", varebil: "Van", tung: "Over 3.5 tonnes" },
  fuel: { fossil: "petrol/diesel", el: "electric", hydrogen: "hydrogen", hybrid: "plug-in hybrid" },
  at: (date, time) => `${dateIn("en-GB", date)} at ${time}`,
  removedContact: "[contact details removed]",
  error: "The assistant is not answering right now. Try again, or use the search results.",
  busy: "Many people are asking right now. Wait a moment and try again.",
  notConfigured: "The assistant is not switched on here.",
};

const es: ServerStrings = {
  reason: (code, name, via) =>
    ({
      bosted: `Porque ${via ? `el código postal ${via}` : "donde vive"} corresponde a ${name}.`,
      postcodeOverride: `Porque ${via ? `el código postal ${via}` : "su código postal"} corresponde a ${name}.`,
      invoiceSender: `Porque la factura vino de ${name}.`,
      agreementIssuer: `Porque tiene un contrato con ${name}.`,
      stationOwner: `Porque ${name} es propietaria del peaje.`,
      foreignNoAgreement: `Porque los vehículos extranjeros sin contrato se registran en ${name}.`,
    })[code],
  goTo: (purpose, name) =>
    ({
      fritak: `Solicitar exención en ${name}`,
      faktura: `Ver la factura en ${name}`,
      klage: `Reclamar a ${name}`,
      kontakt: `Contactar con ${name}`,
      avtale: `Obtener un contrato en ${name}`,
      registrering: `Registrarse en ${name}`,
    })[purpose],
  prefill: {
    postcode: "Código postal",
    invoiceSender: "Factura de",
    hasAgreement: "Dispositivo y contrato",
    issuer: "Emisor",
    vehicleOrigin: "Vehículo",
    fritakType: "Exención",
    station: "Peaje",
    kommune: "Municipio",
  },
  yes: "sí",
  no: "no",
  unknown: "no lo sé",
  foreign: "extranjero",
  norwegian: "noruego",
  vehicle: { personbil: "Turismo", varebil: "Furgoneta", tung: "Más de 3,5 toneladas" },
  fuel: {
    fossil: "gasolina/diésel",
    el: "eléctrico",
    hydrogen: "hidrógeno",
    hybrid: "híbrido enchufable",
  },
  at: (date, time) => `${dateIn("es", date)}, ${time}`,
  removedContact: "[datos de contacto eliminados]",
  error: "El asistente no responde ahora. Inténtelo de nuevo o use los resultados de búsqueda.",
  busy: "Muchas personas están preguntando ahora. Espere un momento e inténtelo de nuevo.",
  notConfigured: "El asistente no está activado aquí.",
};

const de: ServerStrings = {
  reason: (code, name, via) =>
    ({
      bosted: `Weil ${via ? `die Postleitzahl ${via}` : "Ihr Wohnort"} zu ${name} gehört.`,
      postcodeOverride: `Weil ${via ? `die Postleitzahl ${via}` : "Ihre Postleitzahl"} zu ${name} gehört.`,
      invoiceSender: `Weil die Rechnung von ${name} kam.`,
      agreementIssuer: `Weil Sie einen Vertrag mit ${name} haben.`,
      stationOwner: `Weil ${name} die Mautstation betreibt.`,
      foreignNoAgreement: `Weil sich ausländische Fahrzeuge ohne Vertrag bei ${name} registrieren.`,
    })[code],
  goTo: (purpose, name) =>
    ({
      fritak: `Befreiung bei ${name} beantragen`,
      faktura: `Rechnung bei ${name} ansehen`,
      klage: `Bei ${name} reklamieren`,
      kontakt: `${name} kontaktieren`,
      avtale: `Vertrag bei ${name} abschließen`,
      registrering: `Bei ${name} registrieren`,
    })[purpose],
  prefill: {
    postcode: "Postleitzahl",
    invoiceSender: "Rechnung von",
    hasAgreement: "Mautgerät und Vertrag",
    issuer: "Herausgeber",
    vehicleOrigin: "Fahrzeug",
    fritakType: "Befreiung",
    station: "Mautstation",
    kommune: "Gemeinde",
  },
  yes: "ja",
  no: "nein",
  unknown: "weiß nicht",
  foreign: "ausländisch",
  norwegian: "norwegisch",
  vehicle: { personbil: "Pkw", varebil: "Lieferwagen", tung: "Über 3,5 Tonnen" },
  fuel: {
    fossil: "Benzin/Diesel",
    el: "Elektro",
    hydrogen: "Wasserstoff",
    hybrid: "Plug-in-Hybrid",
  },
  at: (date, time) => `${dateIn("de", date)}, ${time} Uhr`,
  removedContact: "[Kontaktdaten entfernt]",
  error:
    "Der Assistent antwortet gerade nicht. Versuchen Sie es erneut oder nutzen Sie die Suchergebnisse.",
  busy: "Gerade fragen viele. Warten Sie kurz und versuchen Sie es erneut.",
  notConfigured: "Der Assistent ist hier nicht eingeschaltet.",
};

const pl: ServerStrings = {
  reason: (code, name, via) =>
    ({
      bosted: `Ponieważ ${via ? `kod pocztowy ${via}` : "Twoje miejsce zamieszkania"} należy do ${name}.`,
      postcodeOverride: `Ponieważ ${via ? `kod pocztowy ${via}` : "Twój kod pocztowy"} należy do ${name}.`,
      invoiceSender: `Ponieważ faktura przyszła od ${name}.`,
      agreementIssuer: `Ponieważ masz umowę z ${name}.`,
      stationOwner: `Ponieważ ${name} jest właścicielem bramki.`,
      foreignNoAgreement: `Ponieważ pojazdy zagraniczne bez umowy rejestrują się w ${name}.`,
    })[code],
  goTo: (purpose, name) =>
    ({
      fritak: `Złóż wniosek o zwolnienie w ${name}`,
      faktura: `Zobacz fakturę w ${name}`,
      klage: `Złóż reklamację w ${name}`,
      kontakt: `Skontaktuj się z ${name}`,
      avtale: `Zawrzyj umowę w ${name}`,
      registrering: `Zarejestruj się w ${name}`,
    })[purpose],
  prefill: {
    postcode: "Kod pocztowy",
    invoiceSender: "Faktura od",
    hasAgreement: "Urządzenie i umowa",
    issuer: "Wydawca",
    vehicleOrigin: "Pojazd",
    fritakType: "Zwolnienie",
    station: "Bramka",
    kommune: "Gmina",
  },
  yes: "tak",
  no: "nie",
  unknown: "nie wiem",
  foreign: "zagraniczny",
  norwegian: "norweski",
  vehicle: { personbil: "Samochód osobowy", varebil: "Dostawczy", tung: "Powyżej 3,5 tony" },
  fuel: {
    fossil: "benzyna/diesel",
    el: "elektryczny",
    hydrogen: "wodór",
    hybrid: "hybryda plug-in",
  },
  at: (date, time) => `${dateIn("pl", date)}, godz. ${time}`,
  removedContact: "[usunięto dane kontaktowe]",
  error: "Asystent teraz nie odpowiada. Spróbuj ponownie lub skorzystaj z wyników wyszukiwania.",
  busy: "Wiele osób pyta teraz. Poczekaj chwilę i spróbuj ponownie.",
  notConfigured: "Asystent nie jest tu włączony.",
};

const STRINGS: Record<AssistantLocale, ServerStrings> = { nb, en, es, de, pl };

export function serverStrings(locale: string): ServerStrings {
  return STRINGS[locale as AssistantLocale] ?? nb;
}

/** The language name the model is told to answer in. */
export const LANGUAGE_NAME: Record<AssistantLocale, string> = {
  nb: "Norwegian Bokmål",
  en: "English",
  es: "Spanish",
  de: "German",
  pl: "Polish",
};
