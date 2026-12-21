# Example: a class booking app

A test run translated from Korean and shortened. The user was played by a second model that knew only the facts below and gave them only when asked.

**Request:** `/design-by-asking I run a Pilates studio alone and want a booking app. Design it.`

| Step | What the question brought out | Decision log |
|---|---|---|
| 1 Requirements | Sign-ups come through a group chat, copied into a calendar by hand. 34 members, 6 seats a class | Try an existing booking service first. A custom app comes last |
| 2 Existing assets | Chat and calendar are already in use | Chat stays for notices, calendar for viewing. Sign-up and seat count move to the tool |
| 3 Constraints | The basement loses internet. Half the members are over 60 and won't install or sign up | Only services that book from a link. Save the class list to the phone the night before |
| 4 Scope cut | 80% of bookings are the same weekly slot | Fixed seats, released only when someone is away. Shared passes and automatic waitlist are out of v1 |
| 5 Definitions | "Regular" means the seat is already theirs | Two people on one pass are two members. The owner counts sessions |
| 6 Failure modes | "Notices stay in chat" conflicted with step 3 | Two people on the last seat: one confirmed, one refused. A missed notice never cancels a booking |
| 7 Spike | Nobody knows if older members will tap a link | Seven small tests. One: 5 members over 60 book alone, 3 or more must finish |

**Result:** a one-page `design.md`. The decision was to test two or three existing services before building anything.
