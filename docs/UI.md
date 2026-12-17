# UI checklist

<!-- Exercise 4 hands this in. Tick an item only when you have checked it, and replace
     the "how I checked" line with what you actually did. An unticked box is not a
     failure: it is a gap you then write into READINESS.md. A ticked box you cannot
     demonstrate at the defence is worse than an unticked one. -->

"Modern" is not a style. It is a short list of things a user notices when they are
missing: the screen tells you what is happening, you can get through it with a keyboard,
the text is readable, and nothing jumps around while it loads.

## Layout and typography

- [x] **One spacing scale and one type scale.** Sizes come from a small set of design tokens, not from numbers typed where they were needed.
  - how I checked: Read `:root` in `public/styles.css`; spacing and text sizes use the listed CSS variables.
- [x] **Responsive at 380, 768 and 1280 pixels wide.** No horizontal scrollbar, no text running under another element.
  - how I checked: Chromium checked 380, 768 and 1280 pixels with no horizontal scrolling.
- [x] **Nothing jumps while the page loads.** Images and cards reserve their space before their content arrives.
  - how I checked: Delayed the response for three demo cards in a local Chromium check at 380, 768 and 1280 pixels. The Account section moved 623 pixels before the fix and 0 pixels after it. The event list now keeps its space and scrolls inside it.

## The four states, on every screen

A screen that only handles "it worked" is a screen that lies to the user on the day it matters.

- [x] **Loading.** Something tells the user the app is working, within about 100 ms.
  - how I checked: Delayed the event response and saw Loading events.
- [x] **Empty.** The screen says what this list is for and what to do next, instead of showing nothing.
  - how I checked: Returned an empty list and saw the no-upcoming-events message.
- [x] **Error.** A sentence a person can read. Never a raw JSON body, never a stack trace, never just "Error".
  - how I checked: Interrupted the request and saw the retry message.
- [x] **Success.** The user can see that what they did took effect, without reloading the page to find out.
  - how I checked: Created an account, signed in, registered for an event and cancelled it.

## Keyboard and accessibility

- [x] **The main flow works with the keyboard alone.** Sign in, do the core action, sign out, without touching the mouse.
  - how I checked: Ran `scripts/browser-check.js` in Codespaces against a local test database on December 17. Account creation, sign-in, joining, cancelling and signing out passed using keyboard inputs once focus was placed on each control. This was not a live Google sign-in test.
- [x] **The focused element is visible.** A `:focus-visible` outline that is not switched off.
  - how I checked: Tabbed to Sign out and checked its outline in Chromium.
- [x] **Text contrast is at least 4.5:1.** Name the tool you measured with.
  - how I checked: A small JavaScript calculation using the WCAG relative-luminance formula gave 14.09:1 for body text, 8.53:1 for green text and white buttons, and 8.36:1 for navigation text.
- [x] **Every input has a label** a screen reader reads, not just placeholder text.
  - how I checked: Inspected `public/index.html`; every input and textarea has a matching visible `label for`.
- [x] **The page has a correct `<title>` and `lang`.**
  - how I checked: Inspected the document head; the title is “Campus Club Events” and the document language is `en`.
- [x] **Touch targets are at least 44 pixels.**
  - how I checked: Inspected the shared input, textarea, button, and link CSS rule; each has `min-height: 44px`.

## The model feature

- [x] **It shows that it is thinking.** A model call is slow and a free service may have been asleep; a frozen button is the worst possible answer.
  - how I checked: Delayed the model response and saw Finding suggestions.
- [x] **It shows when it failed,** and the rest of the screen still works.
  - how I checked: Simulated an unavailable provider and saw the upcoming-event fallback.
- [x] **The user can tell the model's suggestion from a fact.** It is labelled as a suggestion, not presented as data the app knows.
  - how I checked: The suggestions section is titled “Event suggestions” and the result says “Suggested events.”

## Decisions

- [x] **Dark mode, or a written decision not to have one.**
  - what I decided and why: Keep one light theme in this first version so the interface stays simple. Revisit dark mode if users need it and it can be checked for contrast too.

## Evidence

<!-- Screenshots of at least the four states of one screen, and of the model feature
     thinking and failing. A link to them is enough; they do not have to be in the repo. -->

[Browser screenshots](screenshots/)

Screenshots are local browser evidence. Three labeled demo events were verified on the live site on December 17.

![Model fallback after a failed request](screenshots/suggestions-fallback.png)
