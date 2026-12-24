# Journeys: planning or revamping a product

The Wireframes page of the showcase (https://animesh9893.github.io/quoin-ui/#wireframes) has these journeys working. Start from the closest one instead of an empty page.

## Revamp an existing product

1. **List what people come to do**, not the pages that exist. Most products have one to three jobs.
2. **Match each job to a journey below** and compare: which screens are missing, doubled, or answer nobody's question?
3. **Write one line per screen: what is the person thinking when they arrive?** Order the screen by that. Move the rest to another screen or behind a button.
4. **Show the plan as wireframes before rewriting.** `npx shadcn@latest add @quoin/wireframe`, then a `JourneyBoard` with real copy. Get the user's agreement on it.
5. **Replace one journey at a time**, data fetching unchanged. Remove the old components and their dependencies when the last screen stops using them.

## Which journey fits

| The product | Screens, in order | Blocks |
|---|---|---|
| Software does a task for someone (applications, bookings, outreach) | Review, fill the gaps, watch and send, take over, track | `swipe-deck`, `question-form`, `video-steps`, `live-handoff`, `activity-timeline` |
| Messages, alerts, an assistant that asks permission | Inbox, item, approve | `inbox-list`, `approval-request` |
| Running a system: jobs, workers, gateways, usage | Overview, failed run, fixed | `app-shell`, `attention-list`, `stat-grid`, `activity-timeline`, `log-viewer`, `data-table` |
| Lessons, recordings | Choose, watch | `video-library`, `video-steps` |
| Records: students, orders, invoices | List, one record, edit | `app-shell`, `data-table`, `settings-form` |
| Getting started, paying | Steps, finished | `onboarding`, `pricing`, `checkout`, `flow-frame` |

## Several products, one system

The Products page of the showcase (https://animesh9893.github.io/quoin-ui/#products) draws seven products this way.

- **Same person runs them:** one console (`app-shell`), one sign-in, seven places: Home, Activity, Apps, Connections, Keys, History, Settings. A new service adds rows to those places, not a new sidebar.
- **Different people use them:** keep the products separate. Share the theme, blocks, words and order of things.
- **One of each:** approval, key form, activity list, health badge. If two products draw the same thing differently, one of them is wrong.
- **Phones answer, desktops set up.** Approvals and alerts from every service arrive in one phone inbox.

## What to show, in order

- **Overview:** problems and what they affect, how to fix each, then the numbers. Charts last. A screen full of equal-sized stat cards hides the one that matters.
- **Inbox:** what needs the person, everything else, how much was held back.
- **One item:** how serious, what happens if they do nothing, the facts, why they are seeing it, the action.
- **Review:** what it is, why it fits, what doesn't fit, the choice. Always with Undo.
- **Approval:** the risk, the action in plain words, exactly what will run, Deny and Approve. Afterwards the buttons go.
- **Recorded run:** whether it was sent, the video, the steps linked to it, the problems. The full log and downloads come last.
- **Live takeover:** the one thing to do as the heading, time left, the session, Done and Not now.
- **Failed run:** the state, the failed step in plain words, the log, Retry.
- **Tracking:** the status, what happened, what is expected next.

## Every screen also needs

| State | Do |
|---|---|
| Loading | `Skeleton` in the shape of the content. Never a spinner for a whole page |
| Empty | `EmptyState`: what will appear here and how to get it. "Nothing needs you" is good news, so say it that way |
| Failed | What went wrong and what to do. Keep what was typed and the last good data |
| Out of date | Say how old the data is when live updates stop |
| Expired or already done | Remove the buttons and show the outcome |

## Rules

- **Navigation:** at most 7 places in a sidebar and 5 in phone tabs. Put the rest under Settings or inside the page they belong to.
- **Nothing real by surprise:** a button that sends, spends or deletes says so ("Send application", not "Continue"). If something may already have been sent, never retry without asking.
- **Show the working:** when software acts for someone, show what it did, what it used and what it left for them. Drafts can always be edited.
- **Headings:** a line under each screen's heading, reaching both edges.
- **Phones:** submit, approve and deny stay at the bottom of the screen at full width (`action-bar`), one column, a list row opens a full screen rather than a dialog.

## Drawing a journey

```tsx
import { Badge, Button } from "@animesh9893/quoin-react";
import { JourneyBoard } from "@/components/wireframe";

export function RefundJourney() {
  return (
    <JourneyBoard
      title="Refund an order"
      goal="Support finds an order and refunds it without asking a manager."
      screens={[
        {
          id: "order",
          title: "Order",
          device: "desktop",
          address: "example.com/orders/1042",
          wants: "Can I refund this?",
          shows: ["Whether it can be refunded", "What was paid", "Refund"],
          otherwise: "Past 30 days, say who can still approve it.",
          render: (go) => (
            <div className="flex flex-col items-start gap-4 p-6">
              <Badge tone="success">Can be refunded until 12 May</Badge>
              <Button onClick={() => go("done")}>Refund $64.00</Button>
            </div>
          ),
        },
        {
          id: "done",
          title: "Refunded",
          device: "phone",
          wants: "Did the customer hear about it?",
          shows: ["The amount", "That an email was sent"],
          otherwise: "If the bank refuses, show its reason and keep the order open.",
          render: () => <p className="p-6">$64.00 refunded. We emailed the customer.</p>,
        },
      ]}
    />
  );
}
```

Inside frames use container sizes (`@2xl:flex-row`), not screen sizes (`md:flex-row`), or a phone frame on a desktop shows the desktop layout.
