# Feature Specification: Fashionista MVP Platform

**Feature Branch**: `001-fashionista-mvp`

**Created**: 2026-08-16

**Status**: Draft

**Input**: User description: "Turn the Fashionista PRD into a feature spec for a mobile-first installable web app covering CRM, orders, measurements, payments, social, and notifications."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Sign Up and Set Up Profile (Priority: P1)

A new fashion designer or customer creates an account with their phone number, verifies via one-time code, chooses a role (Designer or Customer), and completes a basic profile so they can use the product.

**Why this priority**: Nothing else works without authenticated users and role-appropriate profiles. Onboarding is the adoption gate for Ghana-first launch.

**Independent Test**: A new user can complete phone verification, select a role, finish profile setup, and land on a role-appropriate home with clear empty-state guidance—without any customers or orders existing yet.

**Acceptance Scenarios**:

1. **Given** a new user on the sign-up screen, **When** they enter a valid Ghana (+233) or international phone number and submit the one-time code, **Then** they are authenticated and prompted to choose Designer or Customer.
2. **Given** a user who chose Designer, **When** they complete name, business name, optional photo, location, and bio, **Then** their designer profile is saved and they see an empty customers/orders home with a primary call to action.
3. **Given** a user who chose Customer, **When** they complete name and optional photo/location/bio, **Then** their customer profile is saved and they see a home oriented to following designers and managing shared measurements.
4. **Given** a user who enters an invalid or expired one-time code, **When** they submit, **Then** they see a clear error and can request a new code without losing their phone number entry.

---

### User Story 2 - Manage Customers (CRM) (Priority: P1)

A designer creates, edits, searches, and views customers—including importing one contact from the device—so they stop relying on notebooks and chat threads for customer details.

**Why this priority**: Customer records are the foundation for orders, measurements, and payments. Contact import removes the biggest onboarding friction.

**Independent Test**: A designer with no prior data can add customers manually and via single-contact import, search them, open a detail view with summary totals, and place a call from the profile.

**Acceptance Scenarios**:

1. **Given** a signed-in designer, **When** they create a customer with full name and phone (required) plus optional email, address, gender, notes, and tags, **Then** the customer appears in their list and detail view.
2. **Given** a designer importing a contact, **When** the system requests permission, **Then** it shows: “We only read the single contact you select. Your contacts are never uploaded or shared.” and only the selected contact is used to prefill the customer form.
3. **Given** existing customers, **When** the designer searches by name or phone or filters by tags, **Then** matching customers are shown promptly.
4. **Given** a customer detail view, **When** the designer opens it, **Then** they see Total Orders, Total Spent, Balance Due, contact details, Call, + New Order, Measurements, Recent Orders, and a Fashionista Social section to check for a linked account.
5. **Given** a customer record, **When** the designer edits or deletes it, **Then** changes persist (or the record is removed) and lists update accordingly.

---

### User Story 3 - Create Orders and Advance Production Stages (Priority: P1)

A designer creates an order for a customer and moves it through a fixed production pipeline with one tap per stage advance, seeing overdue status clearly.

**Why this priority**: End-to-end order lifecycle with stage tracking is the core daily habit that replaces spreadsheets and WhatsApp status updates.

**Independent Test**: A designer with at least one customer can create an order, advance stages one tap at a time, see overdue indication when past due, and filter Active / Completed / Overdue lists.

**Acceptance Scenarios**:

1. **Given** a customer, **When** the designer creates an order with description/style, due date, total price, optional estimated costs, photos, and notes, **Then** the order starts at “New Order” and appears under Active.
2. **Given** an active order, **When** the designer taps Update Stage, **Then** the stage advances in order: New Order → Materials Bought → Cutting Started → Sewing in Progress → Fitting → Completed → Delivered.
3. **Given** an order past its due date and not Delivered, **When** the designer views lists or detail, **Then** an overdue indicator is visible.
4. **Given** multiple orders, **When** the designer filters Active, Completed, Overdue, or by customer, and searches, **Then** the correct subset is shown.
5. **Given** an order detail view, **When** opened, **Then** progress, financial summary, payment history entry points, and photo management are available.

---

### User Story 4 - Record Payments and See Profit (Priority: P1)

A designer records payments against an order and always sees balance due and profit so money tracking does not live in a separate notebook.

**Why this priority**: Financial visibility (especially profit and outstanding balances) is a stated success driver and differentiates the product from chat-based workflows.

**Independent Test**: On an order with price and estimated costs, recording payments updates amount paid, balance, profit, and customer-level totals without leaving the order flow.

**Acceptance Scenarios**:

1. **Given** an order with total price, **When** the designer records a payment (amount, method such as cash or mobile money, date, notes), **Then** amount paid and balance due update automatically and the payment appears in history.
2. **Given** an order with estimated costs and payments, **When** the designer views financial summary, **Then** Profit equals Amount Paid minus estimated costs, and Balance Due equals Total Price minus Amount Paid (not below zero when overpaid—overpayment is shown clearly).
3. **Given** payments across orders for one customer, **When** the designer views that customer, **Then** Total Spent and Balance Due reflect order totals correctly.
4. **Given** a designer viewing simple reports, **When** they open totals, **Then** they see total revenue and outstanding balances for their business.

---

### User Story 5 - Share Measurements Securely (Priority: P2)

A designer links a customer record to a Fashionista user (when available), requests measurements, and a customer approves sharing so measurements are reused securely instead of resent in chat.

**Why this priority**: Secure measurement sharing is a core differentiator, but it depends on both parties having accounts—slightly after basic CRM/orders.

**Independent Test**: With a designer customer record linked to a customer account, the designer can request measurements; the customer can approve; only then can the designer view the shared set. Unlinked or unapproved access is denied.

**Acceptance Scenarios**:

1. **Given** a customer detail view, **When** the designer checks for a Fashionista account and a matching user exists, **Then** they can link the CRM record to that account for measurement and social features.
2. **Given** linked accounts, **When** the designer requests measurements, **Then** the customer receives a clear request and can approve or decline.
3. **Given** approval, **When** either party views measurements, **Then** structured profiles (standard body fields + custom fields), multiple sets per customer, units (cm/inches), history, and notes are available as permitted.
4. **Given** no link or no approval, **When** someone attempts to view the other party’s measurements, **Then** access is denied and the UI explains what is missing (link or permission).
5. **Given** a designer without a linked customer account, **When** they manage measurements locally on the CRM record, **Then** they can still store measurement sets for their own use without social sharing.

---

### User Story 6 - Social Showcase and Discovery (Priority: P3)

Designers post collection sneak peeks and finished work; users follow designers, like, comment, and see a following feed plus suggested designers.

**Why this priority**: Network effects matter for growth, but daily business ops (CRM, orders, payments) come first for launch retention.

**Independent Test**: A designer can publish an image+caption post; another user can follow, see it in feed, like, and comment. Profiles show posts and follower/following counts.

**Acceptance Scenarios**:

1. **Given** a designer, **When** they create a post (image + caption) from their profile, collection view, or after completing an order, **Then** the post appears on their profile and in followers’ feeds.
2. **Given** a user browsing discovery, **When** they open suggested designers or a following feed, **Then** they can follow/unfollow and see posts from people they follow.
3. **Given** a post, **When** a user likes, comments, or reposts/shares, **Then** counts and visible activity update for the author and relevant notifications fire.
4. **Given** designer and customer profiles, **When** viewed by others per privacy settings, **Then** posts and follower/following counts are shown appropriately.

---

### User Story 7 - Stay Informed via Notifications (Priority: P2)

Users receive clear in-app and push notifications for order stage changes, measurement requests/approvals, payments, social activity, and due/overdue reminders, with optional WhatsApp deep links where helpful—not required for core flows.

**Why this priority**: Notifications close the loop so designers and customers do not fall back to scattered WhatsApp threads for status.

**Independent Test**: Triggering a stage update, measurement request, payment, or follow produces an in-app notification (and push when enabled) with correct copy and deep navigation to the related item.

**Acceptance Scenarios**:

1. **Given** an order stage change, **When** it is saved, **Then** the designer is notified and the customer is notified when that preference is enabled.
2. **Given** a measurement request or approval, **When** it occurs, **Then** the other party is notified and can open the relevant screen from the notification.
3. **Given** a payment recorded or a due date approaching/overdue, **When** those events occur, **Then** appropriate reminders appear.
4. **Given** social likes, comments, new followers, or mentions, **When** they occur, **Then** the recipient is notified.
5. **Given** notification preferences in settings, **When** the user disables a category, **Then** that category no longer sends push (in-app may still log per product rules documented in settings copy).

---

### User Story 8 - Work Offline and Export Basics (Priority: P2)

A designer on flaky connectivity can view recently loaded customers, orders, and measurements, queue safe updates (stage, notes, payments), see pending vs synced state, and export customer or order lists as CSV. Settings cover business profile, notification preferences, measurement units, and privacy.

**Why this priority**: Reliability in variable-connectivity markets is constitutionally required; exports and settings complete the “replace the spreadsheet” promise.

**Independent Test**: After loading data online, airplane mode still shows recent lists; a queued stage update syncs when back online with clear status. CSV export downloads a usable file. Settings changes persist.

**Acceptance Scenarios**:

1. **Given** recently viewed data, **When** connectivity is lost, **Then** the user can still browse cached customers, orders, and measurements.
2. **Given** offline mode, **When** the user updates stage, notes, or records a payment, **Then** the action is queued, marked pending, and syncs when connectivity returns (or shows a clear conflict/error if sync fails).
3. **Given** a designer in settings/export, **When** they export customers or orders, **Then** they receive a CSV suitable for spreadsheet use.
4. **Given** settings, **When** the user updates business profile, notification preferences, cm/inches, or privacy options, **Then** preferences apply on subsequent use.

---

### Edge Cases

- What happens when OTP delivery fails or the user changes phone numbers mid-verification? User can resend with rate limiting and clear wait messaging; phone change restarts verification.
- How does the system handle duplicate customer phones in one designer’s list? Allow save with a visible warning; search surfaces both records.
- What if Update Stage is tapped repeatedly or offline queue applies the same advance twice? Stage never skips backward unexpectedly; duplicate advances are idempotent so the order does not jump multiple stages unintentionally.
- What if Amount Paid exceeds Total Price? Balance Due shows zero (or credit) with an overpaid indicator; profit still uses Amount Paid − estimated costs.
- What if contact picker is unavailable on the device/browser? Manual customer entry remains fully available; import CTA explains the limitation.
- What if the matched Fashionista user declines linking or later revokes measurement sharing? Designer retains locally entered measurements only; shared sets become inaccessible and both parties are informed.
- What if an order is deleted or a customer with orders is deleted? Deletion requires confirmation; orders block hard-delete of customers until orders are reassigned or explicitly removed per product rule (default: soft-hide customer with orders intact).
- What if images fail to upload on slow networks? User sees retry; order/post can save without images or with partial success messaging.
- What if currency is not GH¢? MVP defaults to GH¢; additional currencies may be selected only if enabled in settings foundation without breaking existing GH¢ amounts.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: System MUST authenticate users primarily via phone number and one-time passcode, supporting Ghana (+233) and international formats. Phone is the account identity; OTP MUST be delivered via a provider abstraction (`mock` log for local/e2e, or email via Resend in configured environments). Email MAY be required for OTP delivery when the Resend provider is active and MAY be stored on the profile.
- **FR-002**: System MUST require role selection of Designer or Customer at onboarding (single active role for MVP; switching later is out of scope unless specified in a follow-on).
- **FR-003**: System MUST allow profile setup including name, photo, location, bio, and business name for designers.
- **FR-004**: System MUST allow designers to create, edit, delete, search, and filter customer records with required full name and phone, and optional email, address, gender, notes, and tags.
- **FR-005**: System MUST support importing exactly one device contact at a time into a customer form, with the privacy message: “We only read the single contact you select. Your contacts are never uploaded or shared.” Contacts MUST NOT be bulk-uploaded or shared.
- **FR-006**: System MUST show customer detail with Total Orders, Total Spent, Balance Due, contact details, Call action, + New Order, Measurements entry, Recent Orders, and Fashionista account check/link.
- **FR-007**: System MUST allow designers to store structured measurement profiles (standard body fields plus custom fields), multiple sets per customer, notes, history, and unit preference (cm or inches), including local-only sets when no account link exists.
- **FR-008**: System MUST allow linking a customer CRM record to a Fashionista user account when a match is found, and MUST restrict cross-account measurement visibility until explicit share approval.
- **FR-009**: System MUST allow designers to request measurements and customers to approve or decline sharing.
- **FR-010**: System MUST allow creating orders linked to a customer with description/style, due date, total price, amount paid, balance, estimated costs, photos, and notes.
- **FR-011**: System MUST provide a visual stage tracker with stages: New Order, Materials Bought, Cutting Started, Sewing in Progress, Fitting, Completed, Delivered, and one-tap advance to the next stage.
- **FR-012**: System MUST indicate overdue orders (past due date and not Delivered) in lists and detail.
- **FR-013**: System MUST provide order list views for Active, Completed, Overdue, and by customer, with basic search and filter.
- **FR-014**: System MUST allow recording payments (amount, method including cash and mobile money, date, notes) and maintain payment history per order and roll up per customer.
- **FR-015**: System MUST calculate Balance Due as Total Price minus Amount Paid and Profit as Amount Paid minus estimated costs, displayed on order detail.
- **FR-016**: System MUST provide simple business totals for total revenue and outstanding balances.
- **FR-017**: System MUST support designer and customer social profiles with posts (image + caption), follower/following counts, like, comment, and share/repost, plus following feed and suggested designers.
- **FR-018**: System MUST allow designers to create posts from profile, collection-oriented views, or order completion flows.
- **FR-019**: System MUST deliver in-app notifications and push notifications (when permitted) for order stage updates, measurement request/approval, payments recorded, social activity (likes, comments, new followers, mentions), and due/overdue reminders.
- **FR-020**: System MUST allow optional WhatsApp deep links from relevant notifications or contact points without making WhatsApp required for any core flow.
- **FR-021**: System MUST support photo attachments on orders and posts with user-visible failure/retry on poor connectivity.
- **FR-022**: System MUST allow calling a customer from their profile via the device dialer when a phone number exists.
- **FR-023**: System MUST allow viewing recently cached customers, orders, and measurements while offline, and MUST queue stage updates, notes, and payment records for sync with clear pending/synced status.
- **FR-024**: System MUST use GH¢ as the default currency and present amounts with localized phone/currency formatting; foundation MUST allow adding other currencies later without rewriting order history concepts.
- **FR-025**: System MUST allow exporting customer and order lists as CSV.
- **FR-026**: System MUST provide settings for business profile, notification preferences, measurement units, and privacy-related options.
- **FR-027**: System MUST present empty states with a single clear primary call to action on core list screens (customers, orders, feed).
- **FR-028**: System MUST be usable on common phone screen sizes as the primary experience, with a usable larger-screen layout for designers who prefer it.
- **FR-029**: System MUST enforce that measurement and contact-related data are only accessible to authorized parties and that consent/permission state is visible where sharing is involved.
- **FR-030**: System MUST NOT require shop-manager/assistant distinct accounts in MVP; assistants MAY operate via a shared designer login as a temporary practice (documented limitation).

### Key Entities

- **User Account**: Authenticated person identified primarily by phone; has role (Designer or Customer), profile fields, notification and unit preferences.
- **Designer Profile**: Business-facing identity (business name, bio, location, photo) used in CRM ownership and social discovery.
- **Customer (CRM Record)**: Designer-owned record of a client (name, phone, etc.), optionally linked to a User Account; aggregates orders, spend, and balance.
- **Measurement Set**: Named/dated set of standard and custom measurement fields for a customer; may be local-only or shared under permission.
- **Measurement Share Permission**: Explicit approval tying a measurement set (or customer measurements) to a designer for viewing.
- **Order**: Work item linked to a customer with style/description, due date, stage, financial fields, photos, notes.
- **Payment**: Amount applied to an order with method, date, and notes; affects amount paid, balance, and profit views.
- **Social Post**: Image + caption published by a user (typically designer), with likes, comments, and reposts/shares.
- **Follow Relationship**: Directed follow from one user to a designer (or user) for feed inclusion.
- **Notification**: User-visible event record with category, content, read state, and link to a related entity.
- **Sync Queue Item**: Offline-originated change waiting to apply (stage, note, payment) with pending/synced/failed state.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A new designer can complete sign-up, profile setup, and create their first customer in under 5 minutes on a phone.
- **SC-002**: A designer can create an order and advance it one stage in under 30 seconds from the order detail screen (excluding photo upload time).
- **SC-003**: 90% of designers in moderated usability tests successfully import one contact into a customer record on the first attempt without assistance.
- **SC-004**: On mid-range phones with typical mobile network conditions, customer and order list screens become interactive within 3 seconds for accounts with up to 50 customers and 100 active orders.
- **SC-005**: After loading data online, designers can open at least the last-viewed customer and order details in airplane mode 100% of the time in test scenarios.
- **SC-006**: Queued offline stage updates and payment records sync successfully within 30 seconds of reconnecting in at least 95% of test trials (excluding intentional conflict cases).
- **SC-007**: In measurement-sharing tests, 100% of unapproved or unlinked access attempts are blocked; approved shares are visible to the designer within 1 minute of approval.
- **SC-008**: Designers can identify balance due and profit on an order detail view without navigating elsewhere in 100% of review sessions.
- **SC-009**: At least 80% of testers rate “clearer than WhatsApp/notebooks for order status” agree/strongly agree after a guided task set covering stage updates and payments.
- **SC-010**: A designer can publish one social post with image and caption and have a follower see it in the following feed within 1 minute under normal connectivity.

## Assumptions

- MVP delivers all six product pillars at a useful depth; social (P3) may ship immediately after P1/P2 operational flows but remains in this specification’s scope.
- Single role per account at a time for MVP; dual profiles / role switching are deferred.
- Design assistants and shop managers use the designer’s account rather than separate permissions in MVP.
- Production stages are fixed as listed; making stages configurable is deferred.
- Profit formula for MVP is Amount Paid minus estimated costs (not cost-accounting inventory systems).
- Payment methods include at least cash and mobile money; additional methods may be free-text or a short preset list.
- “Check for Fashionista account” matching uses phone number as the primary match key.
- Local-only measurements on CRM records are always allowed for designers even without linking.
- English copy only for MVP; currency default GH¢; structure should not block later localization.
- Push notifications require user permission; if denied, in-app notifications still work.
- WhatsApp is optional convenience (deep links), never a system dependency.
- Contact import uses the platform’s single-contact selection capability where available; otherwise manual entry only.
- CSV export is a simple flat dump of core fields, not a full accounting export.
- Primary delivery is an installable mobile web experience with responsive larger-screen support, per project constitution (not native store apps).
- Soft-delete / confirm-on-delete protects customers that still have orders; exact retention windows follow common SaaS norms unless legal requirements dictate otherwise later.
- Mentions in social notifications are in scope only if comments support @name references; otherwise “mentions” maps to explicit tag-on-comment if implemented, or is deferred without blocking likes/comments/follows.
