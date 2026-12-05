import { sql } from 'drizzle-orm';
import {
  boolean, check, index, integer, jsonb, pgTable, primaryKey, text, timestamp, unique, uuid,
} from 'drizzle-orm/pg-core';
import { user } from './auth.ts';

export const appRole = pgTable('app_role', {
  userId: text('user_id').primaryKey().references(() => user.id, { onDelete: 'cascade' }),
  role: text('role', { enum: ['admin'] }).notNull(),
  grantedBy: text('granted_by').notNull(),
  grantedAt: timestamp('granted_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [check('app_role_admin', sql`${table.role} = 'admin'`)]);

export const courseState = pgTable('course_state', {
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  courseId: text('course_id').notNull(),
  epoch: integer('epoch').notNull().default(0),
  lastLessonId: text('last_lesson_id'),
  lastActivityAt: timestamp('last_activity_at', { withTimezone: true }),
  firstActivityAt: timestamp('first_activity_at', { withTimezone: true }),
  resetAt: timestamp('reset_at', { withTimezone: true }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [
  primaryKey({ columns: [table.userId, table.courseId] }),
  check('course_state_epoch', sql`${table.epoch} >= 0`),
]);

export const lessonCompletion = pgTable('lesson_completion', {
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  courseId: text('course_id').notNull(),
  lessonId: text('lesson_id').notNull(),
  completed: boolean('completed').notNull(),
  changedAt: timestamp('changed_at', { withTimezone: true }).notNull(),
  opId: uuid('op_id').notNull(),
  source: text('source', { enum: ['app', 'import'] }).notNull(),
  receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [
  primaryKey({ columns: [table.userId, table.courseId, table.lessonId] }),
  check('lesson_completion_source', sql`${table.source} in ('app', 'import')`),
]);

export const assessmentAttempt = pgTable('assessment_attempt', {
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  id: uuid('id').notNull(),
  courseId: text('course_id').notNull(),
  assessmentId: text('assessment_id').notNull(),
  revision: integer('revision').notNull(),
  correct: integer('correct').notNull(),
  total: integer('total').notNull(),
  scoredBy: text('scored_by', { enum: ['server', 'client'] }).notNull(),
  source: text('source', { enum: ['app', 'import'] }).notNull(),
  courseEpoch: integer('course_epoch').notNull(),
  submittedAt: timestamp('submitted_at', { withTimezone: true }).notNull(),
  receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [
  primaryKey({ columns: [table.userId, table.id] }),
  index('assessment_attempt_history').on(table.userId, table.submittedAt.desc(), table.id.desc()),
  index('assessment_attempt_latest').on(table.userId, table.courseId, table.courseEpoch, table.assessmentId, table.submittedAt.desc()),
  check('assessment_attempt_score', sql`${table.revision} >= 1 and ${table.correct} >= 0 and ${table.total} >= 1 and ${table.correct} <= ${table.total}`),
  check('assessment_attempt_epoch', sql`${table.courseEpoch} >= 0`),
  check('assessment_attempt_source', sql`${table.source} in ('app', 'import') and ${table.scoredBy} in ('server', 'client')`),
]);

export const learningOperationReceipt = pgTable('learning_operation_receipt', {
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  opId: uuid('op_id').notNull(),
  receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [
  primaryKey({ columns: [table.userId, table.opId] }),
  index('learning_operation_receipt_retention').on(table.receivedAt),
]);

export const feedbackReceipt = pgTable('feedback_receipt', {
  repository: text('repository').notNull(),
  feedbackKey: text('feedback_key').notNull(),
  issueNumber: integer('issue_number').notNull(),
  commentHash: text('comment_hash').notNull(),
  receivedAt: timestamp('received_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [
  primaryKey({ columns: [table.repository, table.feedbackKey, table.issueNumber, table.commentHash] }),
  index('feedback_receipt_retention').on(table.receivedAt),
]);

export const userPreference = pgTable('user_preference', {
  userId: text('user_id').primaryKey().references(() => user.id, { onDelete: 'cascade' }),
  interests: text('interests').array().notNull().default(sql`'{}'`),
  experienceLevel: text('experience_level', { enum: ['Foundations', 'Applied', 'Advanced'] }),
  goals: text('goals').array().notNull().default(sql`'{}'`),
  version: integer('version').notNull().default(1),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [
  check('user_preference_version', sql`${table.version} >= 1`),
  check('user_preference_experience', sql`${table.experienceLevel} in ('Foundations', 'Applied', 'Advanced')`),
]);

export const learningPath = pgTable('learning_path', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  status: text('status', { enum: ['draft', 'published', 'archived'] }).notNull().default('draft'),
  version: integer('version').notNull().default(1),
  origin: text('origin', { enum: ['admin', 'seed', 'import', 'suggestion'] }).notNull(),
  seedKey: text('seed_key').unique(),
  createdBy: text('created_by').references(() => user.id, { onDelete: 'set null' }),
  updatedBy: text('updated_by').references(() => user.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  publishedAt: timestamp('published_at', { withTimezone: true }),
  archivedAt: timestamp('archived_at', { withTimezone: true }),
}, table => [
  check('learning_path_slug', sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and length(${table.slug}) <= 160`),
  check('learning_path_text', sql`length(${table.name}) between 1 and 120 and length(${table.description}) <= 4000`),
  check('learning_path_status', sql`${table.status} in ('draft', 'published', 'archived') and ${table.version} >= 1`),
  check('learning_path_origin', sql`${table.origin} in ('admin', 'seed', 'import', 'suggestion') and (${table.seedKey} is not null) = (${table.origin} = 'seed')`),
]);

export const learningPathCourse = pgTable('learning_path_course', {
  pathId: uuid('path_id').notNull().references(() => learningPath.id, { onDelete: 'cascade' }),
  courseId: text('course_id').notNull(),
  position: integer('position').notNull(),
}, table => [
  primaryKey({ columns: [table.pathId, table.courseId] }),
  unique('learning_path_course_position').on(table.pathId, table.position),
  check('learning_path_course_position_range', sql`${table.position} between 0 and 39`),
]);

export const savedLearningPath = pgTable('saved_learning_path', {
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  pathId: uuid('path_id').notNull().references(() => learningPath.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [
  primaryKey({ columns: [table.userId, table.pathId] }),
  index('saved_learning_path_by_path').on(table.pathId),
]);

export const pathSuggestion = pgTable('path_suggestion', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').notNull().references(() => user.id, { onDelete: 'cascade' }),
  name: text('name').notNull(),
  description: text('description').notNull(),
  courseIds: text('course_ids').array().notNull(),
  status: text('status', { enum: ['open', 'dismissed', 'converted'] }).notNull().default('open'),
  convertedPathId: uuid('converted_path_id').references(() => learningPath.id, { onDelete: 'set null' }),
  reviewedBy: text('reviewed_by').references(() => user.id, { onDelete: 'set null' }),
  reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
}, table => [
  index('path_suggestion_by_user').on(table.userId, table.status),
  check('path_suggestion_name', sql`length(${table.name}) between 1 and 120 and length(${table.description}) <= 4000`),
  check('path_suggestion_courses', sql`cardinality(${table.courseIds}) between 1 and 40`),
  check('path_suggestion_status', sql`${table.status} in ('open', 'dismissed', 'converted')`),
]);

export const adminAuditEvent = pgTable('admin_audit_event', {
  id: uuid('id').primaryKey().defaultRandom(),
  actorId: text('actor_id').references(() => user.id, { onDelete: 'set null' }),
  targetUserId: text('target_user_id').references(() => user.id, { onDelete: 'set null' }),
  action: text('action').notNull(),
  targetId: text('target_id'),
  detail: jsonb('detail').$type<Record<string, unknown>>().notNull().default(sql`'{}'::jsonb`),
  at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
}, table => [index('admin_audit_event_retention').on(table.at)]);
