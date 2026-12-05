# Features

Product surfaces in this frontend. Setup stays in [README.md](README.md).

| Area              | Routes / notes                                                                    |
| ----------------- | --------------------------------------------------------------------------------- |
| Public catalog    | `/`, `/events`, `/events/[slug]`                                                  |
| Attendee checkout | Event ticket picker → simulated pay → `/bookings`, `/tickets`                     |
| Organizer         | `/organizer`, events CRUD/publish/cancel, team, balance, payouts, sales, settings |
| POS               | `/pos` cash sale, `/pos/sales` history                                            |
| Scanner           | `/scan` manual entry, `/scan/check-in/[code]` from QR URL, `/scan/attendance`     |
| Admin             | `/admin` organizers, fees, payouts                                                |
| Auth              | `/login`, `/register`, session cookies via `/api/auth/*`                          |
