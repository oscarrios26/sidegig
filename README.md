# SideGig

A full-stack local gig-marketplace web application where users can post odd jobs, browse local listings, save gigs, and message posters directly.

**[Live App](https://sidegig-app.netlify.app/)** • **[GitHub Repository](https://github.com/oscarrios26/sidegig)**

---

## Screenshots

| Login & Sign Up | Main Feed & Listings | Post & Messaging Forms | Saved Jobs & Inbox |
| :---: | :---: | :---: | :---: |
| <img width="642" height="1389" alt="IMG_3137" src="https://github.com/user-attachments/assets/db229152-52e0-4c48-851c-e08aa8be9cfe" /> <br>
<img width="642" height="1389" alt="IMG_3138" src="https://github.com/user-attachments/assets/5cb95862-c160-4e90-aa72-f7f2c838f603" />

| <img width="642" height="1389" alt="IMG_3140" src="https://github.com/user-attachments/assets/7ba3746f-1904-439b-b301-1da4f28daef6" /> <br>
<img width="642" height="1389" alt="IMG_3146" src="https://github.com/user-attachments/assets/ceedc140-0c1b-4e8f-a082-b27430763732" />

 | <img width="642" height="1389" alt="IMG_3145" src="https://github.com/user-attachments/assets/8dfeb90c-e281-4e03-acaf-234b121a3c33" /> <br>
 <img width="642" height="1389" alt="SideGig" src="https://github.com/user-attachments/assets/a0683130-4876-415d-8030-0624675d7170" />

 | <img width="642" height="1389" alt="SideGig 2" src="https://github.com/user-attachments/assets/47175854-0775-4a8f-8e6a-58f8ed988a26" /> <br>
 <img width="642" height="1389" alt="SideGig 3" src="https://github.com/user-attachments/assets/a6f48633-3942-4a3a-9041-4436541098c7" />

|

---


## Features

* **Authentication & Account Verification:** Secure user registration, email verification links, password reset flows, and JWT-based authentication.
* **Gig Listings (CRUD):** Create, browse, update, and delete local gig postings with pay rates, descriptions, and city/state details.
* **Location Detection:** Requests browser location permissions to detect the user's current city and state.
* **Saved Gigs:** Bookmark job listings to a personal saved list for quick access.
* **Direct User Messaging:** In-app messaging system allowing applicants and job posters to communicate directly.
* **Cloud Media Uploads:** Profile picture uploads stored and served via AWS S3.
* **Automated CI/CD:** Continuous deployment workflows configured via GitHub Actions.

---

## Tech Stack

### Frontend (`my-app`)
* **Framework & Language:** Next.js, React, TypeScript
* **Styling:** CSS Modules
* **Deployment:** Netlify

### Backend (`back-end`)
* **Framework & Language:** Python, Django, Django REST Framework
* **Database:** PostgreSQL
* **Cloud Storage:** AWS S3
* **Deployment:** Heroku

---

## Project Structure

```text
sidegig/
├── .github/
│   └── workflows/        # GitHub Actions CI/CD pipelines
├── back-end/             # Django REST API, models, serializers, and views
│   ├── config/           # Project settings and root URL routing
│   └── sidegig/          # Core app (jobs, users, saved gigs, messages, S3)
└── my-app/               # Next.js + TypeScript frontend application
    ├── public/           # Static assets
    └── src/              # Components, pages/routes, styles, and API services
```

---

