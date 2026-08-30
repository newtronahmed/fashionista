1. OverviewFashionista is a mobile-first (with web companion) platform that combines a specialized CRM and order management system for fashion designers/tailors with a social network layer. Designers manage customers, measurements, orders, payments, and production stages. Customers and designers connect socially to share measurements securely, post collections, follow designers, and interact around fashion.The product originated from independent ideas in 2017 that converged into a unified application in 2026. Core value: reduce admin friction for small-to-medium fashion businesses while creating a network effect around measurements, orders, and style discovery.Primary markets initially: Ghana and similar markets (local currency support, phone number formats, WhatsApp integration patterns), with expansion potential.2. Goals and ObjectivesGive fashion designers a single tool to replace notebooks, WhatsApp threads, and spreadsheets for customer and order management.
Enable secure measurement sharing between customers and designers via linked accounts.
Create a lightweight social layer for designers to showcase work and build following.
Support end-to-end order lifecycle with clear stage tracking and financial visibility (including profit).
Drive adoption through simple onboarding, contact import, and early customer feedback loops (WhatsApp group mentioned in launch).

Success looks like high daily active use by designers for order updates, repeated measurement sharing, and organic social posts about collections.3. Target UsersPrimary: Fashion designers, tailors, and small fashion brands (solo or small teams) who take custom or made-to-order work.
Secondary: Customers who order custom clothing and want to share measurements or follow designers.
Tertiary: Design assistants or shop managers who help manage orders.Personas:Solo designer/tailor handling 10–50 active customers, tracking fabric costs, payments, and delivery dates.
Customer who has ordered before and wants to reuse measurements or discover new collections.
Growing brand posting sneak peeks and managing multiple concurrent orders.

4. Core Product PillarsCRM & Customer Management
Order & Production Tracking
Measurements
Payments & Financials
Social / Network Layer
Notifications & Communication

5. Detailed Functional Requirements5.1 Authentication & OnboardingPhone number + OTP primary auth (support +233 and international).
Optional email.
Role selection: Designer / Customer (can switch or have dual profiles later).
Profile setup: name, business name (for designers), photo, location, bio.
Contact permission request with clear privacy messaging: “We only read the single contact you select. Your contacts are never uploaded or shared.”
Import customer from device contacts.
Empty states with clear CTAs.

5.2 Customer Management (CRM)Create / edit / delete customer.
Fields: Full name (required), phone (required), email, address, gender, notes, tags.
Customer detail view: summary cards (Total Orders, Total Spent, Balance Due), contact details, Fashionista Social section (“Check for Fashionista account” to enable measurement sharing), Call button, + New Order, Measurements button, Recent Orders list.
Search and filter customers.
Ability to link a customer record to a Fashionista user account for measurement sharing and social features.

5.3 MeasurementsStructured measurement profiles (standard body measurements + custom fields).
Multiple measurement sets per customer (e.g., different styles or dates).
Secure sharing: only when both parties have linked Fashionista accounts and explicit permission.
Designer can request measurements; customer can approve/share.
History and notes on measurements.
Units preference (cm / inches).

5.4 Orders & Production PipelineCreate order linked to customer.
Order fields: description/style, due date, total price, amount paid, balance, estimated costs (for profit calculation), photos, notes.
Visual stage tracker with these stages (configurable later):New Order
Materials Bought
Cutting Started
Sewing in Progress
Fitting
Completed
Delivered

One-tap “Update Stage”.
Overdue indicator.
Order detail view showing progress, financial summary (Total Price, Amount Paid, Balance Due, Profit), Payment History, Record Payment, Add Photos.
List views: Active, Completed, Overdue, by customer.
Basic filtering and search.

5.5 Payments & FinancialsRecord payment (amount, method – cash/mobile money/etc., date, notes).
Automatic balance and profit calculation (Profit = Amount Paid – estimated costs, or simpler version in MVP).
Payment history per order and per customer.
Simple totals and reports (total revenue, outstanding balances) – expand later.

5.6 Social LayerDesigner and customer profiles with posts, followers/following counts, collections.
Feed: posts of collections, sneak peeks, finished work (image + caption).
Like, comment, share/repost actions.
Follow designers.
“Fashionista Social” integration on customer records for measurement enablement.
Ability for designers to post from order completion or collection views.
Basic discovery (following feed + suggested designers).

5.7 NotificationsOrder stage updates (to designer and optionally customer).
Measurement share requests/approvals.
Payment recorded.
Social: likes, comments, new followers, mentions.
Due date / overdue reminders.
Push + in-app + optional WhatsApp deep links where useful.

5.8 Additional Core FeaturesPhoto attachments on orders and posts.
Call customer directly from profile.
Basic offline support for viewing recent data and queuing updates (important for markets with variable connectivity).
Multi-currency foundation with primary support for GH¢ (Ghanaian cedi) and easy addition of others.
Export basic order or customer lists (CSV).
Settings: business profile, notification preferences, measurement units, privacy.

6. Non-Functional RequirementsPerformance: Fast load of customer and order lists; smooth stage updates.
Security & Privacy: Strong emphasis on measurement and contact data. Explicit consent for sharing. Data minimization on contact import.
Reliability: Handle intermittent connectivity gracefully.
Scalability: Start with individual designers; architecture should support growing order volume and social activity.
Accessibility: Reasonable contrast, readable typography, support for common screen sizes.
Localization: English first; prepare for local language support. Currency and phone formatting localized.
Platforms: iOS and Android (React Native, Flutter, or native). Responsive web app for designers who prefer larger screens.

7. User Stories (Selected High-Priority)As a designer, I can import a customer from my contacts so I don’t retype details.
As a designer, I can create an order and move it through production stages with one tap.
As a designer, I can see profit and outstanding balance on every order.
As a designer, I can check if my customer has a Fashionista account and request/share measurements securely.
As a customer, I can share my measurements with a designer I trust.
As a designer, I can post a collection sneak peek to my followers.
As a user, I receive clear notifications when an order stage changes or a measurement is shared.

