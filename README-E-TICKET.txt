LORDS SAHYADRI RESORT - PAYMENT COLLECTION & E-TICKET UPDATE

Included updates:
- Admin dashboard now has a "Mark Payment Collected" button.
- A unique ticket number is generated once and stored in SQLite.
- Ticket number is displayed in the dashboard and included in Excel export.
- An approved WhatsApp template is used to send the e-ticket to the guest.
- If WhatsApp delivery fails, the same ticket number is retained and the button allows a retry.
- Once WhatsApp succeeds, the action is disabled to prevent duplicate tickets.

INSTALL
1. Stop the current server (Ctrl+C).
2. Back up your existing form folder.
3. Extract this ZIP into your existing project folder, replacing the included files.
4. DO NOT delete or replace your existing .env or database/booking.db.
5. Run: npm install
6. Add the following to your existing .env:
   WHATSAPP_TICKET_TEMPLATE_NAME=your_approved_ticket_template_name
   WHATSAPP_TEMPLATE_LANGUAGE=en

WHATSAPP TEMPLATE
Create and get approval for a WhatsApp Cloud API template whose body has exactly five text placeholders in this order:
1. Guest name
2. Unique ticket number
3. Package
4. Stay dates (or Not applicable)
5. Amount (INR)

The existing WhatsApp Cloud API credentials must also be present in .env:
WHATSAPP_ACCESS_TOKEN
WHATSAPP_PHONE_NUMBER_ID
WHATSAPP_API_VERSION (optional; defaults to v23.0)

The booking confirmation template and e-ticket template are separate. Ticket delivery will not work until the ticket template is approved and the credentials are configured. The booking/payment record and ticket number are saved even if WhatsApp delivery fails.

START
Run: node server.js
Open the admin dashboard and test with a test booking before using it for real payments.

SECURITY
This ZIP intentionally excludes .env, the SQLite database, and node_modules. Keep your existing private .env and database. Never share your .env file.
