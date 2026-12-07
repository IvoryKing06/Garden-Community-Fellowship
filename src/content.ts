import siteData from "./data/site.json";
import announcementData from "./data/editorial/announcements.json";
import gatheringData from "./data/editorial/gatherings.json";
import type { SiteContent } from "./content-model";

// Approved pastoral content remains outside the routine CMS collections.
export const content: SiteContent = {
  ...siteData,
  ...announcementData,
  ...gatheringData,
};
export const {
  church,
  beliefs,
  scheduleNotes,
  gatherings,
  announcements,
  visit,
  branding,
  connections,
} = content;
