import { relations } from "drizzle-orm/relations";

import {
  account,
  alert,
  alertEvent,
  event,
  eventUser,
  eventUsersOnIssues,
  eventUsersOnProjects,
  feedback,
  issue,
  metric,
  pageView,
  project,
  release,
  session,
  user,
  userView,
  usersOnProjects,
} from "./schema";

// ─── Auth Relations ─────────────────────────────────────────

export const userRelations = relations(user, ({ many }) => ({
  accounts: many(account),
  sessions: many(session),
  usersOnProjects: many(usersOnProjects),
}));

export const accountRelations = relations(account, ({ one }) => ({
  user: one(user, {
    fields: [account.userId],
    references: [user.id],
  }),
}));

export const sessionRelations = relations(session, ({ one }) => ({
  user: one(user, {
    fields: [session.userId],
    references: [user.id],
  }),
}));

// ─── Project Relations ──────────────────────────────────────

export const projectRelations = relations(project, ({ many }) => ({
  releases: many(release),
  alerts: many(alert),
  eventUsersOnProjects: many(eventUsersOnProjects),
  usersOnProjects: many(usersOnProjects),
}));

export const usersOnProjectsRelations = relations(usersOnProjects, ({ one }) => ({
  user: one(user, {
    fields: [usersOnProjects.userId],
    references: [user.id],
  }),
  project: one(project, {
    fields: [usersOnProjects.projectId],
    references: [project.id],
  }),
}));

// ─── Issue Relations ────────────────────────────────────────

export const issueRelations = relations(issue, ({ many }) => ({
  events: many(event),
  alertEvents: many(alertEvent),
  eventUsersOnIssues: many(eventUsersOnIssues),
}));

// ─── Event Relations ────────────────────────────────────────

export const eventRelations = relations(event, ({ one, many }) => ({
  eventUser: one(eventUser, {
    fields: [event.userId],
    references: [eventUser.id],
  }),
  issue: one(issue, {
    fields: [event.issueId],
    references: [issue.id],
  }),
  alertEvents: many(alertEvent),
}));

// ─── EventUser Relations ────────────────────────────────────

export const eventUserRelations = relations(eventUser, ({ many }) => ({
  events: many(event),
  metrics: many(metric),
  feedbacks: many(feedback),
  pageViews: many(pageView),
  userViews: many(userView),
  eventUsersOnIssues: many(eventUsersOnIssues),
  eventUsersOnProjects: many(eventUsersOnProjects),
}));

export const eventUsersOnIssuesRelations = relations(eventUsersOnIssues, ({ one }) => ({
  eventUser: one(eventUser, {
    fields: [eventUsersOnIssues.eventUserId],
    references: [eventUser.id],
  }),
  issue: one(issue, {
    fields: [eventUsersOnIssues.issueId],
    references: [issue.id],
  }),
}));

export const eventUsersOnProjectsRelations = relations(eventUsersOnProjects, ({ one }) => ({
  eventUser: one(eventUser, {
    fields: [eventUsersOnProjects.eventUserId],
    references: [eventUser.id],
  }),
  project: one(project, {
    fields: [eventUsersOnProjects.apiKey],
    references: [project.apiKey],
  }),
}));

// ─── Metric Relations ───────────────────────────────────────

export const metricRelations = relations(metric, ({ one }) => ({
  eventUser: one(eventUser, {
    fields: [metric.userId],
    references: [eventUser.id],
  }),
}));

// ─── Feedback Relations ─────────────────────────────────────

export const feedbackRelations = relations(feedback, ({ one }) => ({
  eventUser: one(eventUser, {
    fields: [feedback.userId],
    references: [eventUser.id],
  }),
}));

// ─── View Relations ─────────────────────────────────────────

export const pageViewRelations = relations(pageView, ({ one }) => ({
  eventUser: one(eventUser, {
    fields: [pageView.userId],
    references: [eventUser.id],
  }),
}));

export const userViewRelations = relations(userView, ({ one }) => ({
  eventUser: one(eventUser, {
    fields: [userView.userId],
    references: [eventUser.id],
  }),
}));

// ─── Alert Relations ────────────────────────────────────────

export const alertRelations = relations(alert, ({ one, many }) => ({
  project: one(project, {
    fields: [alert.projectId],
    references: [project.id],
  }),
  alertEvents: many(alertEvent),
}));

export const alertEventRelations = relations(alertEvent, ({ one }) => ({
  alert: one(alert, {
    fields: [alertEvent.alertId],
    references: [alert.id],
  }),
  event: one(event, {
    fields: [alertEvent.eventId],
    references: [event.id],
  }),
  issue: one(issue, {
    fields: [alertEvent.issueId],
    references: [issue.id],
  }),
}));

// ─── Release Relations ──────────────────────────────────────

export const releaseRelations = relations(release, ({ one }) => ({
  project: one(project, {
    fields: [release.projectId],
    references: [project.id],
  }),
}));
