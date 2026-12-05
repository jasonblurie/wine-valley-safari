# Case study: Wine Valley Safari website

## The business

Wine Valley Safari is a wine-tour company based in Montagu, running guided tours of the Langeberg wine region around Robertson and Montagu in South Africa. Its tours include the Classic Golden Mile, the Golden Mile Deluxe, the Golden Ticket VIP, private and custom "VIP Voyage" tours, picnics, and a Cape Town day trip. The site also features the wineries visited and local things to do.

## The site

The site at <https://www.winevalleysafari.com> is built in Wix. Its job is simple: help a visitor choose a tour and book it. The menu is organised by tour type, then winery, then practical pages (fleet, FAQ, contact, terms). A shared "Book a tour" button leads to the booking page.

## Problems the tools solve

1. **"Which pages actually lead to bookings?"** The owner wanted a simple weekly answer to this. The *click tracker* logs each click on the shared button with the page it was on, and a script turns that into a weekly count for the Friday review. The data stays in the owner's Wix CMS; the repo contains no click data.
2. **"I do not know where to base myself, or which tour fits us."** Visitors to a region with five small towns need help planning. The *visitor planner quiz* asks eight short questions, and returns a suggested base, a tour and a rough itinerary for 1 to 7 days, clearly labelled as a suggestion, not a reservation. It is deliberate about safeguards: no wine tastings for under-18s or alcohol-free groups, and no invented availability or prices.

## How it is run

A team of Grok Bots does the repeated work, each with one job and one boss, and a human approves anything that leaves the building (publishing, sending, booking). That way of working is written up in the [Bot Besotted playbook](https://github.com/jasonblurie/bot-besotted).

## What was left out

Customer and guest data, booking records, the Wix site and account identifiers, internal handover notes, photography, and the page glue for the quiz are not published.
