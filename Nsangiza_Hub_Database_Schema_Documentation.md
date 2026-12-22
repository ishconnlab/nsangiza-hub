# NSANGIZA HUB

## Database Schema Documentation

**Technical documentation for software copyright registration**

Prepared for submission to the Rwanda Development Board (RDB) in support of a software copyright registration application.

---

## Document Control

| Document information | |
|---|---|
| Prepared for: | Nsangiza Hub Software Copyright Registration |
| Software Title: | Nsangiza Hub |
| Software Author and Owner: | Ishimwe Jean Claude |
| Document Title: | Database Schema Documentation |
| Documentation Date: | 4 December 2026 |

### Purpose and Scope

This document describes the 19 Mongoose data models implemented in the Nsangiza Hub server application. It records model fields, declared data types, validation and default rules, references, and indexes as defined in the source model files. It is intended to accompany the Nsangiza Hub software copyright registration application submitted to the Rwanda Development Board.

The documentation is based on `server/src/models/*.ts` (19 model files) and the shared enumerations in `server/src/constants.ts`. It is a technical description of the implemented schema, not a live database export, and it does not contain production data.

> **Technical scope:** The model definitions describe application-level schema behavior. They do not establish database-enforced foreign-key constraints, API authorization rules, cascade or deletion behavior, runtime collection contents, or production database configuration.

### Document Conventions

- **ObjectId** denotes `Schema.Types.ObjectId` as declared in the Mongoose model definitions.
- **Reference** denotes a field with an explicit Mongoose `ref` declaration. References describe application-level document associations; they do not imply database-enforced foreign-key constraints.
- **Enum** denotes a value set validated by Mongoose at the application layer. The complete value sets are reproduced in Section 6.
- **Default** denotes a schema default declared in the model definition. Schema defaults are applied by Mongoose and are not database-level defaults.
- **Field names and type names** are reproduced as declared in the model definitions.
- All 19 models use `{ timestamps: true }`. The `createdAt` and `updatedAt` fields are therefore maintained by Mongoose for every model and are not repeated in the individual field tables.

---

## Contents

- [1. Introduction](#1-introduction)
  - [1.1 Purpose](#11-purpose)
  - [1.2 Scope and Source Basis](#12-scope-and-source-basis)
  - [1.3 Document Structure](#13-document-structure)
- [2. Model Inventory](#2-model-inventory)
- [3. Model Field Definitions](#3-model-field-definitions)
  - [3.1 User](#31-user)
  - [3.2 Professional](#32-professional)
  - [3.3 Appointment](#33-appointment)
  - [3.4 Assessment](#34-assessment)
  - [3.5 CheckIn](#35-checkin)
  - [3.6 Conversation](#36-conversation)
  - [3.7 Message](#37-message)
  - [3.8 Notification](#38-notification)
  - [3.9 FollowUp](#39-followup)
  - [3.10 CallNote](#310-callnote)
  - [3.11 CommunityGroup](#311-communitygroup)
  - [3.12 CommunityPost](#312-communitypost)
  - [3.13 Resource](#313-resource)
  - [3.14 SafeguardingCase](#314-safeguardingcase)
  - [3.15 AuditLog](#315-auditlog)
  - [3.16 Payment](#316-payment)
  - [3.17 Booking](#317-booking)
  - [3.18 Book](#318-book)
  - [3.19 Seminar](#319-seminar)
- [4. Declared Relationships](#4-declared-relationships)
- [5. Declared Indexes and Uniqueness](#5-declared-indexes-and-uniqueness)
- [6. Enumerated Values](#6-enumerated-values)
  - [6.1 Shared Enumerations](#61-shared-enumerations)
  - [6.2 Inline Enumerations](#62-inline-enumerations)
- [7. Schema-Wide Behavior and Implementation Notes](#7-schema-wide-behavior-and-implementation-notes)
- [8. Source Files Reviewed](#8-source-files-reviewed)
- [9. Document Information](#9-document-information)

---

## 1. Introduction

### 1.1 Purpose

This document provides a structured technical description of the data model layer of Nsangiza Hub. It documents the 19 Mongoose models, their fields, declared types, validation and default rules, references, and indexes. The document is prepared as supporting technical documentation for the Nsangiza Hub software copyright registration application.

### 1.2 Scope and Source Basis

The documentation covers the model definitions located in `server/src/models/*.ts` and the shared enumerations defined in `server/src/constants.ts`. All 19 model files in the reviewed model directory are included. The document does not describe API routes, authorization middleware, user-interface behavior, deployment configuration, or production data.

This document is a static description of the implemented schema. It is not a live database export and does not contain production data. It does not assert the complete set of indexes or configuration present in a production database deployment.

### 1.3 Document Structure

- **Section 2** provides an inventory of all 19 Mongoose models.
- **Section 3** documents the field definitions for each model, including embedded objects and array subdocuments.
- **Section 4** records the references declared between models.
- **Section 5** records the index and uniqueness declarations present in the model files.
- **Section 6** reproduces the enumerated values applied by the models.
- **Section 7** describes schema-wide behavior and implementation notes.
- **Section 8** lists the source files reviewed.
- **Section 9** contains the formal document information.

---

## 2. Model Inventory

The application defines 19 Mongoose models. The table below identifies each model and its functional scope. Model names are reproduced from the model declarations.

| Model | Purpose |
|---|---|
| `User` | Core account, identity, consent, onboarding, communication, notification and privacy preferences. |
| `Professional` | Professional profiles, qualifications, verification, consultation options, availability and reviews. |
| `Appointment` | Scheduled sessions between a user and a professional. |
| `Assessment` | User assessment responses, summary, safety flag and completion date. |
| `CheckIn` | User mood and wellbeing check-in records. |
| `Conversation` | Messaging conversation participants, status, unread counts and latest-message metadata. |
| `Message` | Messages belonging to conversations, including optional attachment metadata and data URL. |
| `Notification` | User notifications and read state. |
| `FollowUp` | Scheduled follow-up records for users, optionally associated with a professional. |
| `CallNote` | A note associated with an appointment and its owner. |
| `CommunityGroup` | Community groups, membership, rules and moderation settings. |
| `CommunityPost` | Posts, reactions, embedded comments and moderation/reporting metadata. |
| `Resource` | Published and draft wellbeing resources, including language, review and publication metadata. |
| `SafeguardingCase` | Safeguarding case tracking. The model intentionally does not store sensitive clinical details in a browsable field; case detail bodies require elevated permissions and are fetched separately. |
| `AuditLog` | System or actor activity records and associated resource details. |
| `Payment` | User payments for professional sessions, books and seminars, including amount, method and payment status. |
| `Booking` | A user's paid seminar registration or professional booking. |
| `Book` | Business and psychology books, prices, sample pages and protected file URLs. |
| `Seminar` | Business and psychology collective classes, schedule, speaker, price and seat capacity. |

> **Naming note:** No explicit collection name is configured in the reviewed model declarations. This document therefore refers to models by their declared Mongoose model names and does not assert physical collection names.

---

## 3. Model Field Definitions

The following tables document the top-level fields declared in each model. Embedded objects and array subdocuments are documented in the accompanying embedded-field tables. Types, constraints, references and defaults are reproduced from the model definitions.

All 19 models use `{ timestamps: true }`; `createdAt` and `updatedAt` are therefore present in every model and are not repeated in the field tables below.

> **Reference convention:** A reference denotes an explicit Mongoose `ref` declaration. References are application-level associations; the model definitions do not establish database-enforced foreign-key constraints. Enumeration names refer to the complete value sets in Section 6.

### 3.1 User

Core account, identity, consent, onboarding, communication, notification and privacy preferences.

**Table 3.1 — User model fields**

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `email` | `String` | Required; unique; lowercase; trimmed. |
| `passwordHash` | `String` | Required; excluded from query results by default (`select: false`). |
| `passwordResetTokenHash` | `String` | Optional; excluded from query results by default (`select: false`); default `undefined`. |
| `passwordResetExpiresAt` | `Date` | Optional; excluded from query results by default (`select: false`); default `undefined`. |
| `authVersion` | `Number` | Default `0`. |
| `displayName` | `String` | Required; trimmed; maximum length 80 characters. |
| `role` | `String` | Enum: `ROLES` (Section 6.1); default `USER`. |
| `language` | `String` | Enum: `LANGUAGES` (Section 6.1); default `English`. |
| `preferredSupportLanguage` | `String` | Enum: `LANGUAGES`; default `English`. |
| `ageRange` | `String` | Default `''` (empty string). |
| `city` | `String` | Default `''`. |
| `communicationPreference` | `String` | Enum: `COMMUNICATION_PREFERENCES`; default `Secure chat`. |
| `consent` | `Object` | Embedded object; default `{}`. Child fields defined in Table 3.1a. |
| `onPreferences` | `Object` | Embedded object; default `{}`. Child fields defined in Table 3.1a. |
| `onboarding` | `Object` | Embedded object; default `{}`. Child fields defined in Table 3.1a. |
| `notificationSettings` | `Object` | Embedded object; default `{}`. Child fields defined in Table 3.1a. |
| `privacySettings` | `Object` | Embedded object; default `{}`. Child fields defined in Table 3.1a. |
| `active` | `Boolean` | Default `true`. |
| `lastLoginAt` | `Date` | Default `null`. |

#### Embedded field definitions

**Table 3.1a — Embedded fields for the User model**

| Field path | Type | Constraints, references and defaults |
|---|---|---|
| `consent.accepted` | `Boolean` | Default `false`. |
| `consent.acceptedAt` | `Date` | Default `null`. |
| `consent.version` | `String` | Default `'2026.1'`. |
| `onPreferences.communityPreference` | `String` | Default `'Mixed'`. |
| `onPreferences.genderPreference` | `String` | Default `'No preference'`. |
| `onPreferences.supportTopics` | `String[]` | Default `[]`. |
| `onboarding.welcomeSeen` | `Boolean` | Default `false`. |
| `onboarding.consentSeen` | `Boolean` | Default `false`. |
| `onboarding.preferencesComplete` | `Boolean` | Default `false`. |
| `onboarding.assessmentComplete` | `Boolean` | Default `false`. |
| `onboarding.resultsSeen` | `Boolean` | Default `false`. |
| `notificationSettings.appointmentReminders` | `Boolean` | Default `true`. |
| `notificationSettings.messages` | `Boolean` | Default `true`. |
| `notificationSettings.followUps` | `Boolean` | Default `true`. |
| `notificationSettings.community` | `Boolean` | Default `false`. |
| `notificationSettings.system` | `Boolean` | Default `true`. |
| `privacySettings.reduceMotion` | `Boolean` | Default `false`. |
| `privacySettings.simpleView` | `Boolean` | Default `false`. |
| `privacySettings.allowAnalytics` | `Boolean` | Default `true`. |
| `privacySettings.largeText` | `Boolean` | Default `false`. |
| `privacySettings.highContrast` | `Boolean` | Default `false`. |
| `privacySettings.dyslexiaFriendly` | `Boolean` | Default `false`. |
| `privacySettings.autoReadAloud` | `Boolean` | Default `false`. |
| `privacySettings.enableReadAloud` | `Boolean` | Default `true`. |

### 3.2 Professional

Professional profiles, qualifications, verification, consultation options, availability and reviews.

**Table 3.2 — Professional model fields**

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `user` | `ObjectId` | Reference to `User`; required; indexed. |
| `type` | `String` | Enum: `psychology`, `business`; default `psychology`; indexed. |
| `category` | `String` | Default `''`; used for business expert categories. |
| `center` | `String` | Default `''`; professional center or work location. |
| `contact` | `String` | Default `''`; professional contact details. |
| `name` | `String` | Required; trimmed. |
| `providerType` | `String` | Enum: `PROFESSIONAL_TYPES` (Section 6.1); required. |
| `title` | `String` | Default `''`. |
| `about` | `String` | Default `''`. |
| `city` | `String` | Enum: `CITIES` (Section 6.1); default `Kigali`. |
| `location` | `String` | Default `''`. |
| `languages` | `String[]` | Each element: enum `LANGUAGES`; default `['English', 'Kinyarwanda']`. |
| `specializations` | `String[]` | Each element: enum `SUPPORT_CATEGORIES` (Section 6.1); default `[]`. |
| `supportAreas` | `String[]` | Default `[]`. |
| `experienceYears` | `Number` | Default `0`. |
| `experience` | `String` | Default `''`. |
| `qualifications` | `Object[]` | Array of credential subdocuments; default `[]`. Structure defined in Table 3.2a. |
| `credentials` | `Object[]` | Array of credential subdocuments; default `[]`. Uses the same credential structure as `qualifications` in Table 3.2a. |
| `documents` | `Object[]` | Array of document subdocuments; default `[]`. Structure defined in Table 3.2a. |
| `sessionTypes` | `String[]` | Each element: enum `Secure chat`, `Audio call`, `Video call`, `In-person`; default `['Video call']`. |
| `pricePerSession` | `Number` | Default `18000`; minimum `1`. |
| `currency` | `String` | Default `'RWF'`. |
| `availability` | `Object[]` | Array of availability subdocuments; default `[]`. Structure defined in Table 3.2a. |
| `availabilityLabel` | `String` | Default `''`. |
| `consultationModes` | `Object` | Embedded object. Structure defined in Table 3.2a. |
| `verification` | `Object` | Embedded object; default `{ status: 'Draft', documents: [] }`. Structure defined in Table 3.2a. |
| `rating` | `Number` | Default `4.8`. |
| `reviewCount` | `Number` | Default `0`. |
| `reviews` | `Object[]` | Array of review subdocuments; default `[]`. Structure defined in Table 3.2a. |
| `isDemo` | `Boolean` | Default `true`. |
| `featured` | `Boolean` | Default `false`. |
| `active` | `Boolean` | Default `true`. |
| `onboarding` | `Object` | Embedded object; default `{ step: 1 }`. Structure defined in Table 3.2a. |

#### Embedded field definitions

The `credentials[]` array uses the same credential subdocument schema as `qualifications[]`.

**Table 3.2a — Embedded fields for the Professional model**

| Field path | Type | Constraints, references and defaults |
|---|---|---|
| `qualifications[].title` | `String` | Required. |
| `qualifications[].institution` | `String` | Required. |
| `qualifications[].year` | `Number` | Optional; no default declared. |
| `qualifications[].type` | `String` | Default `'qualification'`. |
| `documents[].label` | `String` | Default `''`. |
| `documents[].status` | `String` | Enum: `pending`, `verified`, `rejected`; default `pending`. |
| `documents[].fileName` | `String` | Default `''`. |
| `documents[].uploadedAt` | `Date` | Default `Date.now`. |
| `availability[].day` | `String` | Enum: `Monday`, `Tuesday`, `Wednesday`, `Thursday`, `Friday`, `Saturday`, `Sunday`; optional; no default declared. |
| `availability[].start` | `String` | Default `'09:00'`. |
| `availability[].end` | `String` | Default `'17:00'`. |
| `availability[].enabled` | `Boolean` | Default `true`. |
| `consultationModes.video` | `Boolean` | Default `true`. |
| `consultationModes.audio` | `Boolean` | Default `true`. |
| `consultationModes.chat` | `Boolean` | Default `true`. |
| `consultationModes.inPerson` | `Boolean` | Default `false`. |
| `verification.status` | `String` | Enum: `PROFESSIONAL_STATUS` (Section 6.1); default `'Draft'`. |
| `verification.reviewedBy` | `ObjectId` | Reference to `User`; default `null`. |
| `verification.reviewedAt` | `Date` | Default `null`. |
| `verification.reviewNote` | `String` | Default `''`. |
| `verification.documents` | `String[]` | Default `[]`. |
| `reviews[].author` | `String` | Default `''`. |
| `reviews[].rating` | `Number` | Default `5`. |
| `reviews[].body` | `String` | Default `''`. |
| `reviews[].createdAt` | `Date` | Default `Date.now`. |
| `reviews[].anonymous` | `Boolean` | Default `true`. |
| `onboarding.step` | `Number` | Default `1`. |
| `onboarding.profileComplete` | `Boolean` | Default `false`. |
| `onboarding.availabilityComplete` | `Boolean` | Default `false`. |
| `onboarding.submitted` | `Boolean` | Default `false`. |

### 3.3 Appointment

Scheduled sessions between a user and a professional.

**Table 3.3 — Appointment model fields**

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `user` | `ObjectId` | Reference to `User`; required; indexed. |
| `professional` | `ObjectId` | Reference to `Professional`; required; indexed. |
| `payment` | `ObjectId` | Reference to `Payment`; optional for legacy appointments; unique and sparse when present. |
| `professionalName` | `String` | Default `''`. |
| `providerType` | `String` | Default `''`. |
| `date` | `Date` | Required. |
| `endDate` | `Date` | Default `null`. |
| `durationMin` | `Number` | Default `45`. |
| `type` | `String` | Enum: `Secure chat`, `Audio call`, `Video call`, `In-person`; default `Video call`. |
| `status` | `String` | Enum: `APPOINTMENT_STATUS` (Section 6.1); default `requested`. |
| `notes` | `String` | Default `''`. |
| `joinToken` | `String` | Default `''`. |
| `cancelledBy` | `String` | Default `''`. |

### 3.4 Assessment

User assessment responses, summary, safety flag and completion date.

**Table 3.4 — Assessment model fields**

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `user` | `ObjectId` | Reference to `User`; required; unique; indexed. |
| `responses` | `Object[]` | Array of response subdocuments; default `[]`. Structure defined in Table 3.4a. |
| `answers` | `Mixed` | Default `{}`. |
| `summary` | `String` | Default `''`. |
| `safetyFlag` | `Boolean` | Default `false`. |
| `safetyNote` | `String` | Default `''`. |
| `completedAt` | `Date` | Default `null`. |

#### Embedded field definitions

**Table 3.4a — Embedded fields for the Assessment model**

| Field path | Type | Constraints, references and defaults |
|---|---|---|
| `responses[].questionId` | `String` | Default `''`. |
| `responses[].value` | `Mixed` | Default `null`. |

### 3.5 CheckIn

User mood and wellbeing check-in records.

**Table 3.5 — CheckIn model fields**

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `user` | `ObjectId` | Reference to `User`; required; indexed. |
| `mood` | `String` | Enum: `MOOD_LEVELS` (Section 6.1); required. |
| `factors` | `String[]` | Each element: enum `CHECKIN_FACTORS` (Section 6.1); default `[]`. |
| `note` | `String` | Default `''`. |

### 3.6 Conversation

Messaging conversation participants, status, unread counts and latest-message metadata.

**Table 3.6 — Conversation model fields**

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `participants` | `ObjectId[]` | References to `User`; required; indexed. |
| `professional` | `ObjectId` | Reference to `Professional`; default `null`. |
| `user` | `ObjectId` | Reference to `User`; default `null`. |
| `participantNames` | `Map` | Map of `String` values; default `{}` (empty map). |
| `lastMessageAt` | `Date` | Default `Date.now`. |
| `lastMessagePreview` | `String` | Default `''`. |
| `unread` | `Map` | Map of `Number` values; default `{}` (empty map). |
| `status` | `String` | Enum: `active`, `reported`, `blocked`; default `active`. |
| `reportedBy` | `ObjectId` | Default `null`; no `ref` declared. |
| `reportReason` | `String` | Default `''`. |

### 3.7 Message

Messages belonging to conversations, including optional attachment metadata and data URL.

**Table 3.7 — Message model fields**

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `conversation` | `ObjectId` | Reference to `Conversation`; required; indexed. |
| `sender` | `ObjectId` | Reference to `User`; required. |
| `senderRole` | `String` | Default `'USER'`. |
| `body` | `String` | Default `''`. |
| `kind` | `String` | Enum: `text`, `emoji`, `audio`, `attachment`, `system`; default `text`. |
| `attachment` | `Object` | Optional embedded subdocument; default `undefined`. Structure defined in Table 3.7a. |
| `status` | `String` | Enum: `sent`, `delivered`, `read`; default `sent`. |

#### Embedded field definitions

The attachment subdocument schema is declared with `_id: false`.

**Table 3.7a — Embedded fields for the Message attachment**

| Field path | Type | Constraints, references and defaults |
|---|---|---|
| `attachment.name` | `String` | Required. |
| `attachment.mimeType` | `String` | Required. |
| `attachment.dataUrl` | `String` | Required. |
| `attachment.size` | `Number` | Required. |

### 3.8 Notification

User notifications and read state.

**Table 3.8 — Notification model fields**

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `user` | `ObjectId` | Reference to `User`; required; indexed. |
| `type` | `String` | Enum: `NOTIFICATION_TYPES` (Section 6.1); required. |
| `title` | `String` | Required. |
| `body` | `String` | Default `''`. |
| `link` | `String` | Default `''`. |
| `read` | `Boolean` | Default `false`. |
| `readAt` | `Date` | Default `null`. |

### 3.9 FollowUp

Scheduled follow-up records for users, optionally associated with a professional.

**Table 3.9 — FollowUp model fields**

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `user` | `ObjectId` | Reference to `User`; required; indexed. |
| `professional` | `ObjectId` | Reference to `Professional`; default `null`. |
| `professionalName` | `String` | Default `''`. |
| `dueAt` | `Date` | Required. |
| `status` | `String` | Enum: `FOLLOWUP_STATUS` (Section 6.1); default `pending`. |
| `kind` | `String` | Default `'check-in'`. |
| `notes` | `String` | Default `''`. |
| `completedAt` | `Date` | Default `null`. |

### 3.10 CallNote

A note associated with an appointment and its owner.

**Table 3.10 — CallNote model fields**

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `appointment` | `ObjectId` | Reference to `Appointment`; required. |
| `owner` | `ObjectId` | Reference to `User`; required. |
| `body` | `String` | Required; maximum length 10,000 characters. |

### 3.11 CommunityGroup

Community groups, membership, rules and moderation settings.

**Table 3.11 — CommunityGroup model fields**

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `name` | `String` | Required; trimmed. |
| `slug` | `String` | Required; unique; lowercase. |
| `description` | `String` | Default `''`. |
| `category` | `String` | Default `'General'`. |
| `members` | `ObjectId[]` | References to `User`; default `[]`. |
| `memberCount` | `Number` | Default `0`. |
| `moderated` | `Boolean` | Default `true`. |
| `rules` | `String[]` | Default `[]`. |
| `active` | `Boolean` | Default `true`. |

### 3.12 CommunityPost

Posts, reactions, embedded comments and moderation/reporting metadata.

**Table 3.12 — CommunityPost model fields**

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `group` | `ObjectId` | Reference to `CommunityGroup`; required; indexed. |
| `author` | `ObjectId` | Reference to `User`; required. |
| `authorName` | `String` | Default `''`. |
| `body` | `String` | Required. |
| `reactions` | `Object` | Embedded object. Structure defined in Table 3.12a. |
| `reactedBy` | `Object` | Embedded object containing arrays of `ObjectId` values; no `ref` declared. Structure defined in Table 3.12a. |
| `commentCount` | `Number` | Default `0`. |
| `comments` | `Object[]` | Array of comment subdocuments; default `[]`. Structure defined in Table 3.12a. |
| `reported` | `Boolean` | Default `false`. |
| `reportReason` | `String` | Default `''`. |
| `moderated` | `Boolean` | Default `false`. |
| `hidden` | `Boolean` | Default `false`. |

#### Embedded field definitions

**Table 3.12a — Embedded fields for the CommunityPost model**

| Field path | Type | Constraints, references and defaults |
|---|---|---|
| `reactions.supportive` | `Number` | Default `0`. |
| `reactions.thoughtful` | `Number` | Default `0`. |
| `reactions.grateful` | `Number` | Default `0`. |
| `reactedBy.supportive` | `ObjectId[]` | Default `[]`; no `ref` declared. |
| `reactedBy.thoughtful` | `ObjectId[]` | Default `[]`; no `ref` declared. |
| `reactedBy.grateful` | `ObjectId[]` | Default `[]`; no `ref` declared. |
| `comments[].authorName` | `String` | Default `''`. |
| `comments[].body` | `String` | Default `''`. |
| `comments[].createdAt` | `Date` | Default `Date.now`. |

### 3.13 Resource

Published and draft wellbeing resources, including language, review and publication metadata.

**Table 3.13 — Resource model fields**

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `title` | `String` | Required; trimmed. |
| `slug` | `String` | Required; unique; lowercase; trimmed. |
| `summary` | `String` | Default `''`. |
| `body` | `String` | Default `''`. |
| `category` | `String` | Enum: `RESOURCE_CATEGORIES` (Section 6.1); default `Mental wellbeing`. |
| `language` | `String` | Enum: `LANGUAGES`; default `English`. |
| `readingTimeMin` | `Number` | Default `6`. |
| `author` | `String` | Default `'Nsangiza Hub Content Team'`. |
| `reviewer` | `String` | Default `''`. |
| `reviewStatus` | `String` | Enum: `REVIEW_STATUS` (Section 6.1); default `Draft`. |
| `published` | `Boolean` | Default `false`. |
| `publishedAt` | `Date` | Default `null`. |
| `featuredImage` | `String` | Default `''`. |
| `tags` | `String[]` | Default `[]`. |
| `relatedSlugs` | `String[]` | Default `[]`. |

### 3.14 SafeguardingCase

Safeguarding case tracking. The model intentionally does not store sensitive clinical details in a browsable field; case detail bodies require elevated permissions and are fetched separately.

**Table 3.14 — SafeguardingCase model fields**

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `caseId` | `String` | Required; unique. |
| `riskLevel` | `String` | Enum: `RISK_LEVELS` (Section 6.1); default `low`. |
| `status` | `String` | Enum: `SAFEGUARDING_STATUS` (Section 6.1); default `New`. |
| `summary` | `String` | Default `''`. |
| `createdBy` | `ObjectId` | Reference to `User`; default `null`. |
| `assignedReviewer` | `ObjectId` | Reference to `User`; default `null`. |
| `assignedReviewerName` | `String` | Default `''`. |
| `actions` | `Object[]` | Array of action subdocuments; default `[]`. Structure defined in Table 3.14a. |

#### Embedded field definitions

**Table 3.14a — Embedded fields for the SafeguardingCase model**

| Field path | Type | Constraints, references and defaults |
|---|---|---|
| `actions[].note` | `String` | Default `''`. |
| `actions[].by` | `String` | Default `''`. |
| `actions[].at` | `Date` | Default `Date.now`. |

> **Sensitive-data note:** The model definition includes a source-code comment stating that sensitive clinical details are deliberately not stored in a browsable field and that case detail bodies require elevated permissions and are fetched separately.

### 3.15 AuditLog

System or actor activity records and associated resource details.

**Table 3.15 — AuditLog model fields**

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `actor` | `String` | Default `'system'`. |
| `action` | `String` | Required. |
| `resource` | `String` | Default `''`. |
| `resourceId` | `String` | Default `''`. |
| `details` | `Mixed` | Default `{}`. |

### 3.16 Payment

Payment attempt or confirmed payment for a paid service.

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `user` | `ObjectId` | Reference to `User`; required; indexed. |
| `serviceType` | `String` | Enum: `professional`, `book`, `seminar`; required. |
| `serviceId` | `ObjectId` | Required; identifies the purchased service. |
| `amount` | `Number` | Required; minimum `1`. |
| `method` | `String` | Enum: `momo`, `card`; required. |
| `status` | `String` | Enum: `pending`, `paid`, `failed`; default `pending`; indexed. |
| `providerReference` | `String` | Optional; unique when present. |
| `failureReason` | `String` | Default `''`. |

### 3.17 Booking

Paid seminar registration or professional booking.

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `user` | `ObjectId` | Reference to `User`; required; indexed. |
| `professional` | `ObjectId` | Optional reference to `Professional`; default `null`. |
| `seminar` | `ObjectId` | Optional reference to `Seminar`; default `null`. |
| `payment` | `ObjectId` | Reference to `Payment`; required; unique. |
| `status` | `String` | Enum: `confirmed`, `cancelled`; default `confirmed`. |

### 3.18 Book

Business or psychology book metadata and gated content.

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `category` | `String` | Enum: `business`, `psychology`; required; indexed. |
| `title` | `String` | Required; trimmed. |
| `author` | `String` | Default `''`. |
| `description` | `String` | Default `''`. |
| `coverUrl` | `String` | Default `''`. |
| `price` | `Number` | Required; minimum `1`. |
| `fileUrl` | `String` | Default `''`; not returned by the public catalog endpoint. |
| `samplePages` | `String[]` | Default `[]`. |
| `active` | `Boolean` | Default `true`. |
| `featured` | `Boolean` | Default `false`. |

### 3.19 Seminar

Scheduled collective class with an individual price and seat capacity.

| Field | Type | Constraints, references and defaults |
|---|---|---|
| `title` | `String` | Required; trimmed. |
| `topic` | `String` | Required; trimmed. |
| `category` | `String` | Enum: `business`, `psychology`; required; indexed. |
| `date` | `Date` | Required; indexed. |
| `time` | `String` | Required. |
| `speaker` | `String` | Required; trimmed. |
| `price` | `Number` | Required; minimum `1`. |
| `capacity` | `Number` | Required; minimum `1`. |
| `seatsReserved` | `Number` | Default `0`; minimum `0`. |
| `joinUrl` | `String` | Default `''`; withheld from the seminar catalog. |
| `active` | `Boolean` | Default `true`. |

---

## 4. Declared Relationships

The following relationships are explicit in the Mongoose `ref` declarations or embedded model structures in the reviewed files. They describe reference fields; they do not assert database-enforced foreign-key constraints.

| Source model | Field | Target model | Relationship represented |
|---|---|---|---|
| `Professional` | `user` | `User` | Professional profile references its user account. |
| `Appointment` | `user` | `User` | Appointment belongs to a user. |
| `Appointment` | `professional` | `Professional` | Appointment references a professional. |
| `Appointment` | `payment` | `Payment` | Optional payment required for new appointments. |
| `Payment` | `user` | `User` | Payment belongs to a user. |
| `Booking` | `user` | `User` | Booking belongs to a user. |
| `Booking` | `professional` | `Professional` | Optional professional reference. |
| `Booking` | `seminar` | `Seminar` | Optional seminar reference. |
| `Booking` | `payment` | `Payment` | Booking is associated with its payment. |
| `Assessment` | `user` | `User` | Assessment references a user; the `user` field is unique. |
| `CheckIn` | `user` | `User` | Check-in belongs to a user. |
| `Conversation` | `participants` | `User` | Conversation stores an array of participant user IDs. |
| `Conversation` | `professional` | `Professional` | Optional professional reference. |
| `Conversation` | `user` | `User` | Optional user reference. |
| `Message` | `conversation` | `Conversation` | Message belongs to a conversation. |
| `Message` | `sender` | `User` | Message sender reference. |
| `Notification` | `user` | `User` | Notification belongs to a user. |
| `FollowUp` | `user` | `User` | Follow-up belongs to a user. |
| `FollowUp` | `professional` | `Professional` | Optional professional reference. |
| `CallNote` | `appointment` | `Appointment` | Call note references an appointment. |
| `CallNote` | `owner` | `User` | Call note references its owner. |
| `CommunityGroup` | `members` | `User` | Group stores an array of member user IDs. |
| `CommunityPost` | `group` | `CommunityGroup` | Post belongs to a group. |
| `CommunityPost` | `author` | `User` | Post references its author. |
| `SafeguardingCase` | `createdBy` | `User` | Optional creator reference. |
| `SafeguardingCase` | `assignedReviewer` | `User` | Optional assigned reviewer reference. |
| `Professional` | `verification.reviewedBy` | `User` | Nested reviewer reference. |

> **Unreferenced identifiers:** `Conversation.reportedBy` and the `CommunityPost.reactedBy` arrays store `ObjectId` values without declared `ref` options. They are therefore not listed as declared model references.

---

## 5. Declared Indexes and Uniqueness

The following table records the index and uniqueness declarations present in the 19 model files.

| Model | Indexed field(s) | Declaration |
|---|---|---|
| `User` | `email` | Unique. |
| `Professional` | `user` | Index. |
| `Appointment` | `user` | Index. |
| `Appointment` | `professional` | Index. |
| `Appointment` | `payment` | Unique sparse index. |
| `Assessment` | `user` | Unique and index. |
| `CheckIn` | `user` | Index. |
| `Conversation` | `participants` | Index. |
| `Message` | `conversation` | Index. |
| `Notification` | `user` | Index. |
| `FollowUp` | `user` | Index. |
| `CallNote` | `appointment` + `owner` | Compound unique index. |
| `CallNote` | `owner` + `updatedAt` (descending) | Compound index. |
| `CommunityGroup` | `slug` | Unique. |
| `CommunityPost` | `group` | Index. |
| `Resource` | `slug` | Unique. |
| `SafeguardingCase` | `caseId` | Unique. |
| `AuditLog` | — | No explicit index declared in the model file. |
| `Payment` | `user`, `status` | Indexes. |
| `Payment` | `providerReference` | Unique sparse index. |
| `Booking` | `user` | Index. |
| `Booking` | `payment` | Unique. |
| `Booking` | `user` + `seminar` | Compound unique partial index (seminar bookings). |
| `Book` | `category` | Index. |
| `Seminar` | `category`, `date` | Indexes. |

> **Index scope:** This section records declarations present in the reviewed model files. It does not assert the complete set of indexes present in a production database deployment.

---

## 6. Enumerated Values

The following values are reproduced from `server/src/constants.ts` and the inline enumerations in the model files. Enumeration validation is applied by Mongoose at the application layer.

### 6.1 Shared Enumerations

| Enumeration | Declared values |
|---|---|
| `ROLES` | `USER`, `PROFESSIONAL`, `MODERATOR`, `SUPERVISOR`, `ADMIN`, `SUPER_ADMIN` |
| `LANGUAGES` | `Kinyarwanda`, `English`, `French` |
| `COMMUNICATION_PREFERENCES` | `Secure chat`, `Audio`, `Video` |
| `PROFESSIONAL_TYPES` | `Clinical Psychologist`, `Counsellor`, `Psychosocial Support Provider`, `Mental Health Support Provider`, `Wellbeing Coach`, `Peer Support Worker`, `Social Worker`, `Psychiatric Nurse`, `Business Expert` |
| `PROFESSIONAL_STATUS` | `Draft`, `Submitted`, `Under Review`, `Approved`, `Rejected`, `Suspended`, `Expired` |
| `SUPPORT_CATEGORIES` | `Stress`, `Anxiety`, `Low mood`, `Loneliness`, `Relationships`, `Family concerns`, `Academic pressure`, `Work & burnout`, `Grief & loss`, `Trauma support`, `Self-esteem`, `Social challenges`, `Sleep & wellbeing`, `General wellbeing` |
| `CITIES` | `Kigali`, `Huye`, `Musanze`, `Rubavu`, `Muhanga`, `Rwamagana`, `Nyagatare`, `Rusizi`, `Karongi` |
| `APPOINTMENT_STATUS` | `requested`, `confirmed`, `completed`, `cancelled`, `rescheduled`, `no-show` |
| `MOOD_LEVELS` | `very-difficult`, `difficult`, `okay`, `good`, `very-good` |
| `CHECKIN_FACTORS` | `Stress`, `Work`, `School`, `Family`, `Relationships`, `Sleep`, `Money`, `Loneliness`, `Other` |
| `NOTIFICATION_TYPES` | `appointment`, `message`, `follow-up`, `professional`, `community`, `system` |
| `FOLLOWUP_STATUS` | `pending`, `upcoming`, `completed`, `overdue` |
| `RISK_LEVELS` | `low`, `medium`, `high`, `urgent` |
| `SAFEGUARDING_STATUS` | `New`, `Under Review`, `Escalated`, `Resolved` |
| `REVIEW_STATUS` | `Draft`, `In Review`, `Reviewed`, `Published` |
| `RESOURCE_CATEGORIES` | `Mental wellbeing`, `Stress`, `Anxiety`, `Relationships`, `Students`, `Work & burnout`, `Sleep`, `Self-care`, `Grief`, `Family`, `Youth wellbeing` |

### 6.2 Inline Enumerations

| Field | Declared values |
|---|---|
| `Professional.documents[].status` | `pending`, `verified`, `rejected` |
| `Professional.availability[].day` | `Monday`, `Tuesday`, `Wednesday`, `Thursday`, `Friday`, `Saturday`, `Sunday` |
| `Professional.sessionTypes[]` and `Appointment.type` | `Secure chat`, `Audio call`, `Video call`, `In-person` |
| `Conversation.status` | `active`, `reported`, `blocked` |
| `Message.kind` | `text`, `emoji`, `audio`, `attachment`, `system` |
| `Message.status` | `sent`, `delivered`, `read` |
| `Professional.type` | `psychology`, `business` |
| `Payment.serviceType` | `professional`, `book`, `seminar` |
| `Payment.method` | `momo`, `card` |
| `Payment.status` | `pending`, `paid`, `failed` |
| `Booking.status` | `confirmed`, `cancelled` |
| `Book.category`, `Seminar.category` | `business`, `psychology` |

---

## 7. Schema-Wide Behavior and Implementation Notes

### 7.1 Timestamps

All 19 schemas use the Mongoose `{ timestamps: true }` option. Mongoose therefore adds and maintains `createdAt` and `updatedAt` fields for each model. These fields are not repeated in the individual field tables.

### 7.2 References and Referential Integrity

Mongoose `ref` declarations describe application-level document associations. The model definitions do not establish database-enforced foreign-key constraints. The declared references are listed in Section 4. Fields that store `ObjectId` values without a declared `ref` are identified in the relevant model tables and in the note following Section 4.

### 7.3 Field Visibility and Sensitive Data

The `User` model marks `passwordHash`, `passwordResetTokenHash`, and `passwordResetExpiresAt` with `select: false`. These fields are excluded from query results by default.

The `SafeguardingCase` model includes a source-code comment stating that sensitive clinical details are deliberately not stored in a browsable field and that case detail bodies require elevated permissions and are fetched separately.

### 7.4 Model and Collection Naming

The 19 model names are declared in the model files and are listed in Section 2. No explicit collection name is configured in the reviewed model declarations. This document therefore refers to models by their declared Mongoose model names and does not assert physical collection names.

Each model document includes the standard Mongoose `_id` field. Embedded schemas may also have an `_id` field unless `_id: false` is declared; in the reviewed files, the Message attachment subdocument schema explicitly declares `_id: false`.

### 7.5 Validation and Defaults

Required fields, maximum-length rules, `trim`, `lowercase`, enumerations, `unique` declarations, and defaults are applied by Mongoose at the application layer as declared in the model definitions. Schema defaults are not database-level defaults. Unique and index declarations are recorded in Section 5.

### 7.6 Scope Limitations

This document is a static description of the implemented schema. It is not a live database export and does not contain production data. The model definitions alone do not establish API authorization rules, deletion or cascade behavior, runtime collection contents, or production database configuration. The payment provider is not configured; payment attempts fail closed and the application does not mark payments as paid. A provider integration and verified payment callback are required before live checkout can be enabled.

---

## 8. Source Files Reviewed

The schema documentation was compiled from the following source files in the Nsangiza Hub server application.

| Source file | Contents |
|---|---|
| `server/src/constants.ts` | Shared enumerations and role constants. |
| `server/src/models/Appointment.ts` | Appointment model. |
| `server/src/models/Assessment.ts` | Assessment model. |
| `server/src/models/AuditLog.ts` | AuditLog model. |
| `server/src/models/CallNote.ts` | CallNote model. |
| `server/src/models/CheckIn.ts` | CheckIn model. |
| `server/src/models/CommunityGroup.ts` | CommunityGroup model. |
| `server/src/models/CommunityPost.ts` | CommunityPost model. |
| `server/src/models/Conversation.ts` | Conversation model. |
| `server/src/models/FollowUp.ts` | FollowUp model. |
| `server/src/models/Message.ts` | Message model. |
| `server/src/models/Notification.ts` | Notification model. |
| `server/src/models/Professional.ts` | Professional model. |
| `server/src/models/Payment.ts` | Payment model. |
| `server/src/models/Booking.ts` | Booking model. |
| `server/src/models/Book.ts` | Book model. |
| `server/src/models/Seminar.ts` | Seminar model. |
| `server/src/models/Resource.ts` | Resource model. |
| `server/src/models/SafeguardingCase.ts` | SafeguardingCase model. |
| `server/src/models/User.ts` | User model. |

All 19 model files under `server/src/models/` are included in the review.

---

## 9. Document Information

This documentation has been prepared for Nsangiza Hub Software Copyright Registration.

| Document information | |
|---|---|
| Prepared for: | Nsangiza Hub Software Copyright Registration |
| Software Title: | Nsangiza Hub |
| Software Author and Owner: | Ishimwe Jean Claude |
| Document Title: | Database Schema Documentation |
| Documentation Date: | 4 December 2026 |

---

*End of document.*
