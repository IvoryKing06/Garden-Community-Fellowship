import siteData from "./data/site.json";
import announcementData from "./data/editorial/announcements.json";
import ministryData from "./data/editorial/ministries.json";
import gatheringData from "./data/editorial/gatherings.json";
import participationData from "./data/editorial/participation.json";
import type { SiteContent } from "./content-model";

// Approved pastoral content remains outside the routine CMS collections.
export const content: SiteContent = {
  ...siteData,
  ...announcementData,
  ...ministryData,
  ...gatheringData,
  ...participationData,
};
export const {
  church,
  beliefs,
  scheduleNotes,
  ministries,
  gatherings,
  announcements,
  bibleStudies,
  visit,
  branding,
  connections,
} = content;
