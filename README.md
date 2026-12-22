# Myntra Smart Outfit Builder

A full-stack fashion web app that helps shoppers build complete outfits, pick the right size with confidence, and log post-order fit feedback to reduce returns.

## Features
- **Product Catalog & Filters:** Search and filter by category, occasion, size, and max price.
- **Mix-and-Match Outfit Builder:** Combine a Top, Bottom, and Footwear item, view the combined price, save looks, and generate a shareable link.
- **Smart Size & Fit Confidence Advisor:** Recommends a size based on height, weight, and preferred fit, showing BMI and a fit confidence score.
- **Cart & Mock Checkout:** Add items to cart, place a mock order, and submit post-order fit feedback.
- **Store Insights Dashboard:** Tracks total orders, saved outfits, and fit feedback logs.

## Tech Stack
- **Backend:** FastAPI, Uvicorn (Python) — `http://localhost:8000`
- **Frontend:** React (Vite) — `http://localhost:5173`

## Team Roles & Contributions
| Member | GitHub | Role & Contributions |
| :--- | :--- | :--- |
| **Avani Sharma** | `@Avanisharma123` | Backend (`backend` branch): FastAPI server, product catalog API, outfit builder, size advisor, orders/feedback endpoints, and repo management |
| **Om Aditya Singh** | `@ommaditya18` | Frontend (`frontend` branch): React (Vite) UI, catalog filters, outfit builder view, size advisor form, cart/feedback flow, and insights dashboard |

## How to Run Locally

### 1. Start the Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
