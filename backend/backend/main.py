import json
import uuid
from pathlib import Path
from typing import List, Optional

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="Myntra Smart Outfit Builder API")

# Allow frontend (React/Vite) to talk to this backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_FILE = Path(__file__).parent / "data.json"
with open(DATA_FILE, "r", encoding="utf-8") as f:
    PRODUCTS = json.load(f)

# In-memory storage (resets on restart—super simple for 24h MVP)
SAVED_OUTFITS = []
ORDERS = []
FEEDBACK_LOGS = []


# ---------- Request Models ----------
class SizeRequest(BaseModel):
    height_cm: float
    weight_kg: float
    preferred_fit: str  # "Slim", "Regular", "Relaxed"


class OutfitRequest(BaseModel):
    name: str
    item_ids: List[int]
    total_price: int


class OrderRequest(BaseModel):
    items: List[dict]
    total_price: int


class FeedbackRequest(BaseModel):
    order_id: str
    product_name: str
    fit_result: str  # "Too Tight", "Perfect Fit", "Too Loose"
    return_reason: Optional[str] = "None"


# ---------- Endpoints ----------
@app.get("/")
def home():
    return {"status": "ok", "message": "Myntra Smart Outfit Builder API is running!"}


# 1. Interactive Fashion Catalog & Smart Filters
@app.get("/api/products")
def get_products(
    category: Optional[str] = Query(None),
    occasion: Optional[str] = Query(None),
    max_price: Optional[int] = Query(None),
    size: Optional[str] = Query(None),
    search: Optional[str] = Query(None),
):
    results = PRODUCTS
    if category and category != "All":
        results = [p for p in results if p["category"].lower() == category.lower()]
    if occasion and occasion != "All":
        results = [p for p in results if p["occasion"].lower() == occasion.lower()]
    if max_price is not None:
        results = [p for p in results if p["price"] <= max_price]
    if size and size != "All":
        results = [p for p in results if size.upper() in p["sizes"]]
    if search:
        q = search.lower()
        results = [
            p for p in results if q in p["name"].lower() or q in p["occasion"].lower()
        ]
    return {"count": len(results), "products": results}


# 2. Mix-and-Match Outfit Builder (Save & Shareable Link)
@app.post("/api/outfits")
def save_outfit(outfit: OutfitRequest):
    outfit_id = str(uuid.uuid4())[:8]
    entry = {
        "id": outfit_id,
        "name": outfit.name,
        "item_ids": outfit.item_ids,
        "total_price": outfit.total_price,
        "share_link": f"http://localhost:5173/?outfit={outfit_id}",
    }
    SAVED_OUTFITS.append(entry)
    return entry


@app.get("/api/outfits")
def get_outfits():
    return {"count": len(SAVED_OUTFITS), "outfits": SAVED_OUTFITS}


# 3. Smart Size & Fit Confidence Advisor
@app.post("/api/size-recommend")
def recommend_size(req: SizeRequest):
    # Simple BMI-based sizing + fit preference adjustment
    height_m = req.height_cm / 100.0
    if height_m <= 0:
        raise HTTPException(status_code=400, detail="Invalid height")
    bmi = req.weight_kg / (height_m ** 2)

    if bmi < 19.5:
        base_size = "S"
    elif bmi < 23.5:
        base_size = "M"
    elif bmi < 27.5:
        base_size = "L"
    else:
        base_size = "XL"

    sizes_order = ["S", "M", "L", "XL"]
    idx = sizes_order.index(base_size)

    fit = req.preferred_fit.lower()
    if fit == "relaxed" and idx < 3:
        idx += 1
        confidence = 91
    elif fit == "slim" and idx > 0:
        idx -= 1
        confidence = 87
    else:
        confidence = 94

    return {
        "recommended_size": sizes_order[idx],
        "fit_confidence": confidence,
        "bmi": round(bmi, 1),
        "reason": f"Based on {req.height_cm} cm, {req.weight_kg} kg, and {req.preferred_fit} fit preference.",
    }


# 4. Cart, Mock Checkout & Fit-Feedback Loop + Store Insights
@app.post("/api/orders")
def place_order(order: OrderRequest):
    order_id = "MYN-" + str(uuid.uuid4())[:6].upper()
    entry = {
        "order_id": order_id,
        "items": order.items,
        "total_price": order.total_price,
    }
    ORDERS.append(entry)
    return entry


@app.post("/api/feedback")
def submit_feedback(fb: FeedbackRequest):
    FEEDBACK_LOGS.append(fb.dict())
    return {"status": "saved", "feedback": fb.dict()}


@app.get("/api/insights")
def get_store_insights():
    sizing_issues = {}
    for fb in FEEDBACK_LOGS:
        if fb["fit_result"] != "Perfect Fit":
            key = fb["fit_result"]
            sizing_issues[key] = sizing_issues.get(key, 0) + 1

    return {
        "total_orders": len(ORDERS),
        "total_saved_outfits": len(SAVED_OUTFITS),
        "total_feedback": len(FEEDBACK_LOGS),
        "sizing_issues": sizing_issues,
        "top_outfits": SAVED_OUTFITS[-5:],
        "recent_feedback": FEEDBACK_LOGS[-5:],
    }