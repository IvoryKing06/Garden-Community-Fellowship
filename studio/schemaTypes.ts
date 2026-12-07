import { defineArrayMember, defineField, defineType } from "sanity";

const photo = defineField({
  name: "image",
  title: "Optional photo",
  type: "image",
  options: { hotspot: true },
  fields: [
    defineField({
      name: "alt",
      title: "Describe the image for screen readers",
      type: "string",
      validation: (rule) => rule.required(),
    }),
  ],
});

const announcement = defineArrayMember({
  name: "announcement",
  title: "Announcement",
  type: "object",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "body", title: "Message", type: "text", rows: 4, validation: (rule) => rule.required() }),
    defineField({ name: "expiresAt", title: "Remove after (optional)", type: "date" }),
  ],
  preview: { select: { title: "title", subtitle: "expiresAt" } },
});

const gathering = defineArrayMember({
  name: "gathering",
  title: "Church event",
  type: "object",
  fields: [
    defineField({ name: "title", title: "Name", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "day", title: "Day (for example, Every Monday)", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "time", title: "Time or Pending Confirmation", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "description", title: "Description", type: "text", validation: (rule) => rule.required() }),
    defineField({ name: "category", title: "Category", type: "string", validation: (rule) => rule.required() }),
    defineField({
      name: "recurrence",
      title: "How often?",
      type: "string",
      options: {
        list: [
          { title: "Every week", value: "weekly" },
          { title: "Monthly", value: "monthly" },
          { title: "Not confirmed yet", value: "unconfirmed" },
        ],
        layout: "radio",
      },
      initialValue: "unconfirmed",
      validation: (rule) => rule.required(),
    }),
    defineField({ name: "date", title: "Specific date (optional)", type: "date" }),
    defineField({ name: "location", title: "Location (optional)", type: "string" }),
    photo,
  ],
  preview: { select: { title: "title", subtitle: "day" } },
});

const ministry = defineArrayMember({
  name: "ministry",
  title: "Ministry",
  type: "object",
  fields: [
    defineField({ name: "name", title: "Ministry name", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "category", title: "Category", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "description", title: "Description", type: "text", validation: (rule) => rule.required() }),
    defineField({ name: "symbol", title: "Short display number (for example 01)", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "schedule", title: "Schedule (optional)", type: "string" }),
    photo,
  ],
  preview: { select: { title: "name", subtitle: "category" } },
});

const opportunity = defineArrayMember({
  name: "opportunity",
  title: "Bible study or opportunity",
  type: "object",
  fields: [
    defineField({ name: "title", title: "Title", type: "string", validation: (rule) => rule.required() }),
    defineField({ name: "description", title: "Description", type: "text", validation: (rule) => rule.required() }),
    defineField({ name: "schedule", title: "Schedule (optional)", type: "string" }),
  ],
  preview: { select: { title: "title", subtitle: "schedule" } },
});

export const schemaTypes = [
  defineType({
    name: "announcementsPage",
    title: "Announcements",
    type: "document",
    fields: [defineField({ name: "announcements", title: "Announcements", type: "array", of: [announcement] })],
  }),
  defineType({
    name: "gatheringsPage",
    title: "Church Schedule",
    type: "document",
    fields: [defineField({ name: "gatherings", title: "Church gatherings", type: "array", of: [gathering] })],
  }),
  defineType({
    name: "ministriesPage",
    title: "Ministries",
    type: "document",
    fields: [defineField({ name: "ministries", title: "Ministries", type: "array", of: [ministry] })],
  }),
  defineType({
    name: "participationPage",
    title: "Bible Studies",
    type: "document",
    fields: [
      defineField({ name: "bibleStudies", title: "Bible studies", type: "array", of: [opportunity] }),
    ],
  }),
];
