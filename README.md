# Sidegig

A full-stack gig-marketplace web application connecting local service providers with clients seeking on-demand work. Built with **Next.js**, **React**, **TypeScript**, and **CSS Modules** on the frontend, paired with a **Python**, **Django REST Framework**, and **PostgreSQL** backend deployed on **Heroku**, featuring **Amazon S3** media storage and automated builds/deployments via **GitHub Actions CI/CD**.

**[](PASTE_NETLIFY_URL_HERE)** • **[](https://github.com)**

---

## Screenshots

| Gig Listings & Search | Saved Gigs & Details | Inbox & User Profile |
| :---: | :---: | :---: |
| <img width="250" alt="Sidegig Listings" src="PASTE_LISTINGS_IMAGE_URL_HERE" /> | <img width="250" alt="Saved Gigs" src="PASTE_SAVED_IMAGE_URL_HERE" /> | <img width="250" alt="Inbox and Profile" src="PASTE_MESSAGES_IMAGE_URL_HERE" /> |

---

## Key Features

* **Account Verification & Password Recovery:** Secure user registration and authentication with email verification links (`verifybyemail`) and token-based password reset workflows (`passwordlinkverification`).
* **Gig Marketplace (Full CRUD & Geolocation):** Browse, search, post, edit, and delete local side gigs with location filtering and detailed job views (`IsOwnerOrReadOnly` permissions).
* **Saved Gigs List:** Bookmark gig listings to a personal saved list with instant optimistic state updates.
* **Direct User Messaging (Inbox):** Built-in messaging modal and inbox enabling clients and gig workers to coordinate job details directly inside the app.
* **Profile & Cloud Media Storage (AWS S3):** Customize user profiles and upload profile pictures backed by **Amazon S3**.
* **Automated CI/CD Pipeline:** Continuous integration and deployment via **GitHub Actions** automatically runs checks and builds before deploying frontend updates to **Netlify** and backend updates to **Heroku**.

---

## Tech Stack

* **Frontend:** Next.js (App Router), React, TypeScript, CSS Modules, Netlify
* **Backend & Database:** Python, Django, Django REST Framework (DRF), PostgreSQL, Heroku
* **Cloud Storage & DevOps:** Amazon Web Services (AWS S3), GitHub Actions CI/CD

---

## Project Structure

```text
├── .github/workflows/           # GitHub Actions CI/CD pipelines
├── frontend/ (or client/)       # Next.js + TypeScript Frontend
│   ├── app/                     # Next.js App Router pages & loading states
│   ├── components/              # Reusable UI components (JobForm, MessageModal, Nav, Profile)
│   └── package.json
├── sidegig-backend/             # Python + Django REST Framework Backend
│   ├── config/                  # Django project settings & root URLs
│   ├── sidegig/                 # Models, serializers, DRF ViewSets, permissions & URLs
│   ├── manage.py
│   └── requirements.txt
└── README.md
```

---


