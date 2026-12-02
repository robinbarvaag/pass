import type { Fuel, Takstgruppe } from "./types";

// Every adjustment the engine makes has a code. The page shows a short chip on the passage and
// lists the explanation under «Slik regnet vi». Texts are bokmål; other languages translate
// from `code` and `params`. `assumption` marks rules the data does not carry (PLAN §6.8:
// in production they come from the companies' own price data).

export type RuleCode =
  | "BASE_TARIFF"
  | "RUSH_HOUR"
  | "ZERO_EMISSION"
  | "ZERO_EMISSION_TARIFF"
  | "ZERO_EMISSION_NEEDS_AGREEMENT"
  | "ZERO_EMISSION_HEAVY"
  | "HYBRID_AS_FOSSIL"
  | "AGREEMENT_DISCOUNT"
  | "NO_DISCOUNT_HEAVY"
  | "HOUR_RULE_FREE"
  | "HOUR_RULE_DIFFERENCE"
  | "HOUR_RULE_NEEDS_AGREEMENT"
  | "TARIFF_MISSING"
  | "ROUNDING";

export type RuleParams = Record<string, string | number>;

export type AppliedRule = {
  code: RuleCode;
  /** Short label for the passage («Rushtid»). Missing when the rule needs no chip. */
  chip?: string;
  /** One sentence about this passage. */
  text: string;
  /** True when the rule is our assumption rather than data from NVDB. */
  assumption: boolean;
  params: RuleParams;
};

/** Discount for takstgruppe 1 with tag and agreement (national rule). */
export const AGREEMENT_DISCOUNT = 0.2;
/** Zero-emission share of the petrol/diesel price when NVDB has no zero-emission tariff. */
export const ZERO_EMISSION_SHARE = 0.5;

const kr = (ore: number) => `${formatKroner(ore / 100)} kr`;

/** «38» or «30,40»: whole kroner without decimals, otherwise two. */
export function formatKroner(value: number): string {
  const whole = Number.isInteger(Math.round(value * 100) / 100);
  return new Intl.NumberFormat("nb-NO", {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
}

export function fuelWord(fuel: Fuel): string {
  return fuel === "el" ? "Elbil" : fuel === "hydrogen" ? "Hydrogenbil" : "Ladbar hybrid";
}

export const rule = {
  base(station: string, takstgruppe: Takstgruppe, ore: number): AppliedRule {
    return {
      code: "BASE_TARIFF",
      text: `${station}: ${kr(ore)} for takstgruppe ${takstgruppe}.`,
      assumption: false,
      params: { station, takstgruppe, ore },
    };
  },
  rush(from: string, to: string, normalOre: number, rushOre: number): AppliedRule {
    return {
      code: "RUSH_HOUR",
      chip: "Rushtid",
      text: `Rushtid ${from}–${to} på hverdager: ${kr(rushOre)} i stedet for ${kr(normalOre)}.`,
      assumption: false,
      params: { from, to, normalOre, rushOre },
    };
  },
  zeroEmission(fuel: Fuel, ore: number): AppliedRule {
    const share = Math.round((1 - ZERO_EMISSION_SHARE) * 100);
    return {
      code: "ZERO_EMISSION",
      chip: `${fuelWord(fuel)} −${share} %`,
      text: `${fuelWord(fuel)} med brikke og avtale: halv takst, ${kr(ore)}. Antatt: NVDB har ikke egen takst for nullutslipp her, og prosjektet kan gi mer rabatt.`,
      assumption: true,
      params: { fuel, share, ore },
    };
  },
  zeroEmissionTariff(fuel: Fuel, ore: number): AppliedRule {
    return {
      code: "ZERO_EMISSION_TARIFF",
      chip: `${fuelWord(fuel)}-takst`,
      text: `${fuelWord(fuel)} med brikke og avtale: egen takst for nullutslipp fra NVDB, ${kr(ore)}.`,
      assumption: false,
      params: { fuel, ore },
    };
  },
  zeroEmissionNeedsAgreement(fuel: Fuel): AppliedRule {
    return {
      code: "ZERO_EMISSION_NEEDS_AGREEMENT",
      text: `${fuelWord(fuel)} uten brikke og avtale betaler samme takst som bensin- og dieselbiler.`,
      assumption: false,
      params: { fuel },
    };
  },
  zeroEmissionHeavy(fuel: Fuel): AppliedRule {
    return {
      code: "ZERO_EMISSION_HEAVY",
      text: `${fuelWord(fuel)} i takstgruppe 2: NVDB har ikke rabatt for tunge nullutslippskjøretøy, så vi regner full takst.`,
      assumption: true,
      params: { fuel },
    };
  },
  hybridAsFossil(): AppliedRule {
    return {
      code: "HYBRID_AS_FOSSIL",
      text: "Ladbar hybrid betaler samme takst som bensin- og dieselbiler.",
      assumption: true,
      params: {},
    };
  },
  agreementDiscount(beforeOre: number, afterOre: number): AppliedRule {
    const percent = Math.round(AGREEMENT_DISCOUNT * 100);
    return {
      code: "AGREEMENT_DISCOUNT",
      chip: `${percent} % brikkerabatt`,
      text: `${percent} % rabatt med brikke og avtale: ${kr(afterOre)} i stedet for ${kr(beforeOre)}.`,
      assumption: false,
      params: { percent, beforeOre, afterOre },
    };
  },
  noDiscountHeavy(): AppliedRule {
    return {
      code: "NO_DISCOUNT_HEAVY",
      text: "Takstgruppe 2 får ikke brikkerabatt. Brikke og avtale er likevel påbudt for tunge kjøretøy i næring.",
      assumption: false,
      params: {},
    };
  },
  hourRuleFree(first: string, firstTime: string, minutes: number): AppliedRule {
    return {
      code: "HOUR_RULE_FREE",
      chip: "Timesregel: gratis",
      text: `Timesregelen: du passerte ${first} kl. ${firstTime} i samme bompengeprosjekt for under ${minutes} minutter siden, og denne passeringen er gratis.`,
      assumption: false,
      params: { first, firstTime, minutes },
    };
  },
  hourRuleDifference(first: string, minutes: number, ore: number): AppliedRule {
    return {
      code: "HOUR_RULE_DIFFERENCE",
      chip: "Timesregel: mellomlegg",
      text: `Timesregelen: innen ${minutes} minutter betaler du bare den dyreste passeringen. Etter ${first} gjenstår mellomlegget ${kr(ore)}.`,
      assumption: false,
      params: { first, minutes, ore },
    };
  },
  hourRuleNeedsAgreement(minutes: number): AppliedRule {
    return {
      code: "HOUR_RULE_NEEDS_AGREEMENT",
      text: `Timesregelen (én betalt passering per ${minutes} minutter) gjelder bare med brikke og avtale.`,
      assumption: true,
      params: { minutes },
    };
  },
  tariffMissing(station: string, takstgruppe: Takstgruppe): AppliedRule {
    return {
      code: "TARIFF_MISSING",
      chip: "Pris mangler",
      text: `${station}: NVDB har ingen takst for takstgruppe ${takstgruppe}. Passeringen er ikke med i summen.`,
      assumption: false,
      params: { station, takstgruppe },
    };
  },
};

/** Trip-level explanations for «Slik regnet vi», one per rule code. */
export const RULE_SUMMARY: Record<RuleCode, string> = {
  BASE_TARIFF: "Grunntaksten for hver bomstasjon er hentet fra NVDB (Nasjonal vegdatabank).",
  RUSH_HOUR:
    "Rushtid: noen bomstasjoner har høyere takst i rushtiden på hverdager. Tidspunktene står i NVDB.",
  ZERO_EMISSION:
    "Elbil og hydrogenbil med brikke og avtale betaler halv takst der NVDB ikke har egen takst for nullutslipp (antakelse, 50 % er den nasjonale øvre grensen).",
  ZERO_EMISSION_TARIFF:
    "Elbil og hydrogenbil med brikke og avtale betaler takst for nullutslipp fra NVDB.",
  ZERO_EMISSION_NEEDS_AGREEMENT:
    "Uten brikke og avtale får elbiler og hydrogenbiler ikke rabatt, og betaler samme takst som bensin- og dieselbiler.",
  ZERO_EMISSION_HEAVY:
    "Tunge nullutslippskjøretøy: rabatten er ikke med fordi NVDB ikke har den (antakelse).",
  HYBRID_AS_FOSSIL: "Ladbare hybrider betaler som bensin- og dieselbiler (antakelse).",
  AGREEMENT_DISCOUNT: "Personbiler og varebiler med brikke og avtale får 20 % rabatt.",
  NO_DISCOUNT_HEAVY: "Kjøretøy over 3,5 tonn (takstgruppe 2) får ikke brikkerabatt.",
  HOUR_RULE_FREE:
    "Timesregelen: passerer du flere bomstasjoner i samme prosjekt innen en time, betaler du bare for én av dem.",
  HOUR_RULE_DIFFERENCE:
    "Timesregelen (dyreste passering gjelder): innen en time betaler du bare den dyreste passeringen, så senere passeringer koster bare mellomlegget.",
  HOUR_RULE_NEEDS_AGREEMENT:
    "Timesregelen gjelder bare med brikke og avtale (antakelse, slik Fjellinjen og Ferde praktiserer den).",
  TARIFF_MISSING:
    "Noen passeringer mangler takst i NVDB for kjøretøyet ditt. De er ikke med i summen.",
  ROUNDING: "Hver passering er rundet til hele kroner. Fakturaen kan avvike med noen øre.",
};
