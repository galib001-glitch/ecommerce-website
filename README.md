# Eroboshop

Eroboshop is an online store for robotics parts and student projects, run
as a non-profit to support students getting into robotics. Customers can
browse and buy components, request custom part orders, or hire the team
to build a complete project, while admins run the whole operation from a
built-in dashboard — no third-party e-commerce platform required.

Built with **React 19**, **Vite**, **Tailwind CSS**, and **Firebase**
(Firestore, Auth, Hosting).

## Customer features

- **Product catalog** — browse by category, view a hero banner carousel
  and rotating announcement bar on the homepage.
- **Search & filter** — search products by name and filter by category.
- **Product details** — images, stock levels, and quantity selection;
  out-of-stock items show a **restock request** form so customers are
  notified when an item is back in stock.
- **Cart & checkout** — standard shopping cart with multiple payment
  options:
  - Cash on Delivery (free, inside BAUST campus)
  - Cash on Delivery with a required advance payment (outside BAUST)
  - Full payment via bKash or Nagad (manual transaction ID entry)
- **Custom part orders** — request specific components/models that
  aren't in the catalog, with quantity, description, budget, and
  deadline.
- **"Make My Project"** — submit a full project brief (name, features,
  description, deadline) and get it built by the team, with its own
  project cart and order tracking flow.
- **Order confirmation & tracking** — dedicated confirmation pages for
  regular orders, custom orders, and projects.
- **Accounts** — email/password registration and login, password reset,
  email verification, and an account page with order history.

## Admin dashboard

Role-based access (`customer`, `assistant`, `admin`, `service_provider`)
controls who can reach which tools:

- **Dashboard** — quick stats (total products, total orders, pending
  orders).
- **Products** — add/edit/delete products, manage stock.
- **Categories** — create categories with drag-and-drop reordering.
- **Orders** — view and update order status, export data to CSV.
- **Custom orders & projects** — review submitted requests and update
  their status through a defined workflow.
- **Restock requests** — see who asked to be notified and restock
  products directly from the request list.
- **Banners** — manage the homepage hero carousel (image + link).
- **Finance** — revenue summaries (weekly, monthly, all-time),
  collected-vs-outstanding payments, and online payment gateway charges.
- **Users** — look up accounts and grant/revoke staff roles (only a
  Service Provider can grant or revoke the Admin role).
- **Site settings** — contact info, address, Facebook page link, and
  bKash/Nagad receiving numbers and charge percentages.

## Tech stack

- **Frontend:** React 19, React Router 7, Tailwind CSS 4, Vite
- **Backend/Infra:** Firebase Authentication, Firestore, Firebase
  Hosting
- **Tooling:** oxlint for linting

## Getting started

```bash
npm install
npm run dev      # start the local dev server
npm run build    # production build
npm run preview  # preview the production build
```

Firebase configuration (Firestore rules, indexes, and hosting) lives in
`firebase.json`, `firestore.rules`, and `firestore.indexes.json`.

---

Developed by Abdullah Al Galib Tonmoy.
