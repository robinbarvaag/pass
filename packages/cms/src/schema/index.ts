import { actor } from "./documents/actor";
import { fritakType } from "./documents/fritak-type";
import { glossaryTerm } from "./documents/glossary-term";
import { notice } from "./documents/notice";
import { page } from "./documents/page";
import { rule } from "./documents/rule";
import { home, navigation, settings } from "./documents/singletons";
import { task } from "./documents/task";
import {
  contactCard,
  faqItem,
  fritakProject,
  handoff,
  i18nListItem,
  navGroup,
  navLink,
  sourceInfo,
} from "./objects/common";
import { actorList, callout, pageBody, simpleText } from "./objects/portable-text";

export const documentTypes = [
  task,
  page,
  actor,
  fritakType,
  rule,
  notice,
  home,
  navigation,
  settings,
  glossaryTerm,
];

export const objectTypes = [
  sourceInfo,
  i18nListItem,
  contactCard,
  faqItem,
  handoff,
  fritakProject,
  navLink,
  navGroup,
  simpleText,
  callout,
  actorList,
  pageBody,
];

export const schemaTypes = [...documentTypes, ...objectTypes];
