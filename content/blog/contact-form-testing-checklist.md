---
title: How to test a website contact form from click to inbox
slug: contact-form-testing-checklist
date: 2027-01-01
author: WebDone Co. Team
category: Website care
excerpt: Run one labelled test enquiry, check where it lands and find the gap if the visitor gets a thank-you message but your team gets no email.
image: assets/studio/blog-v1/inbox.webp
alt: Connected blocks showing a route to a confirmed delivery
cover: Enquiry testing
theme: design
topics: form email inbox missing lead CRM enquiries test QA WordPress contact
prompt: Our form says sent but the inbox is empty
section: trace-the-missing-message
step: Find a single labelled enquiry in the form provider’s log, then use the same label to locate the actual message in the receiving inbox.
brief: care
action: Get help with a broken form
destination: /website-fixes
tasks: Agree on a test inbox and label | Check the empty and invalid states | Submit one approved test on mobile | Confirm inbox delivery and reply address | Check the owner and CRM entry | Exclude the test from sales reports
---
A thank-you message confirms what the visitor saw. The sales team still needs a readable enquiry, a working reply address and someone responsible for the follow-up.

A good test follows **one clearly labelled message** through every step. Use a form you own or have permission to test. Agree with the receiving team first, especially if the form can start a sales sequence.

## Set up a traceable enquiry

Use an inbox you control. Create a short reference that no real enquiry would include, such as `FORM-QA-042`. Add it to the message alongside the page name, the service you selected and the words “Internal test, no reply needed”.

If the form normally triggers an appointment, a text message or a paid action, test that part in a sandbox. Keep customer details out of the test. Use the [test log template (CSV)](/assets/resources/enquiry-test-v1.csv) to record each check without storing the message itself.

## Try the form on a phone

Start from the page a visitor would use. Follow the quote button and check that the form still describes the service you selected. Open the keyboard and try to reach the submit button without losing your draft.

- Leave a required field blank. The error should tell you what to fix.
- Enter an incomplete email. Check that your other answers stay in place.
- Correct the email and check the available reply options. A visitor who supplies two contact methods should be able to see which one the team will use first.

Use the live submit button once when the team is ready. Record the time and the message shown on screen. A slow response is a reason to check the next stage before you submit again.

## Trace the missing message

Follow the same reference through the system. The first place where it disappears tells you where to investigate.

- **No request leaves the page.** Check validation, the submit button and browser errors. Try the same steps without a saved autofill entry.
- **The provider rejects the request.** Check the response and the provider’s configuration for the live domain. Keep private keys and customer messages out of shared screenshots.
- **The provider accepts the request but the mailbox is empty.** Check the configured recipient, spam, quarantine and forwarding rules. If the site uses Web3Forms, start with its [delivery troubleshooting guide](https://docs.web3forms.com/getting-started/troubleshooting).
- **The inbox has the message but sales cannot find it.** Check filters, the shared inbox and the [CRM assignment rules](/crm-solutions). Confirm that the enquiry reached the team responsible for that service.

## Check what the team receives

Open the test message. Compare the service, enquiry text and reply preference with what you entered. Click Reply without sending anything. Check the proposed recipient. A valid notification can still send a reply back to the notification service.

If you use a CRM, look for one new record with the correct owner and follow-up task. Check for duplicates and confirm that the test did not start an unintended customer sequence. Label it as a test in the team’s reports.

## Keep the test repeatable

Write down the form URL, date, device, result and who checked the destination. Repeat the test after a form update, mailbox move or [website redesign](/blog/website-redesign-seo-checklist). Include a separate test for any route that goes to a different mailbox.

If a live enquiry fails, offer visitors an alternative way to contact you while the team investigates. Our [website care service](/website-maintenance) covers recurring checks and the handover notes that make them repeatable.
