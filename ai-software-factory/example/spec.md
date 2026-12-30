# Booking rule

Risk: low

A room holds one meeting at a time. Write `canBook(existing, next)` in `booking.ts`. It returns `true` when `next` may join the bookings in `existing`, and `false` when it may not.

- A meeting may start at the minute another one ends.
- Rooms are independent. A booking in room A never blocks room B.
- A booking must end after it starts. Refuse it if it does not.
- Out of scope: storage, accounts, and repeating meetings. Change only `booking.ts`.
