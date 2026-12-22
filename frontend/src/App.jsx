import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:8000";

export default function App() {
  const [products, setProducts] = useState([]);
  const [tab, setTab] = useState("catalog");

  // Filters
  const [category, setCategory] = useState("All");
  const [occasion, setOccasion] = useState("All");
  const [size, setSize] = useState("All");
  const [maxPrice, setMaxPrice] = useState(3000);
  const [search, setSearch] = useState("");

  // Outfit Builder
  const [outfit, setOutfit] = useState({ Top: null, Bottom: null, Footwear: null });
  const [outfitName, setOutfitName] = useState("");
  const [savedLink, setSavedLink] = useState("");

  // Size Advisor
  const [height, setHeight] = useState(170);
  const [weight, setWeight] = useState(65);
  const [fit, setFit] = useState("Regular");
  const [sizeResult, setSizeResult] = useState(null);

  // Cart & Order & Feedback
  const [cart, setCart] = useState([]);
  const [lastOrder, setLastOrder] = useState(null);
  const [fbFit, setFbFit] = useState("Perfect Fit");
  const [fbReason, setFbReason] = useState("");
  const [fbMsg, setFbMsg] = useState("");

  // Insights
  const [insights, setInsights] = useState(null);

  const fetchProducts = async () => {
    const params = new URLSearchParams();
    if (category !== "All") params.append("category", category);
    if (occasion !== "All") params.append("occasion", occasion);
    if (size !== "All") params.append("size", size);
    if (maxPrice) params.append("max_price", maxPrice);
    if (search.trim()) params.append("search", search.trim());

    const res = await fetch(`${API}/api/products?${params.toString()}`);
    const data = await res.json();
    setProducts(data.products || []);
  };

  useEffect(() => {
    fetchProducts();
  }, [category, occasion, size, maxPrice, search]);

  const fetchInsights = async () => {
    const res = await fetch(`${API}/api/insights`);
    setInsights(await res.json());
  };

  const addToOutfit = (item) => {
    setOutfit((prev) => ({ ...prev, [item.category]: item }));
  };

  const outfitItems = Object.values(outfit).filter(Boolean);
  const outfitTotal = outfitItems.reduce((sum, i) => sum + i.price, 0);

  const saveOutfit = async () => {
    if (!outfitItems.length) return;
    const res = await fetch(`${API}/api/outfits`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: outfitName || "My Custom Look",
        item_ids: outfitItems.map((i) => i.id),
        total_price: outfitTotal,
      }),
    });
    const data = await res.json();
    setSavedLink(data.share_link);
    fetchInsights();
  };

  const getSizeAdvice = async (e) => {
    e.preventDefault();
    const res = await fetch(`${API}/api/size-recommend`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        height_cm: Number(height),
        weight_kg: Number(weight),
        preferred_fit: fit,
      }),
    });
    setSizeResult(await res.json());
  };

  const addToCart = (item) => setCart((prev) => [...prev, item]);
  const cartTotal = cart.reduce((sum, i) => sum + i.price, 0);

  const placeOrder = async () => {
    if (!cart.length) return;
    const res = await fetch(`${API}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: cart, total_price: cartTotal }),
    });
    const data = await res.json();
    setLastOrder(data);
    setCart([]);
    setFbMsg("");
    fetchInsights();
  };

  const submitFeedback = async (e) => {
    e.preventDefault();
    if (!lastOrder) return;
    await fetch(`${API}/api/feedback`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        order_id: lastOrder.order_id,
        product_name: lastOrder.items[0]?.name || "Outfit Order",
        fit_result: fbFit,
        return_reason: fbReason || "None",
      }),
    });
    setFbMsg("Thanks! Fit feedback saved to Store Insights.");
    fetchInsights();
  };

  return (
    <div className="app">
      <header className="topbar">
        <div>
          <h1>Myntra Smart Outfit Builder</h1>
          <p className="subtitle">Mix &amp; Match • Size-Confidence Advisor • Fit Insights</p>
        </div>
        <nav className="tabs">
          <button className={tab === "catalog" ? "active" : ""} onClick={() => setTab("catalog")}>Catalog</button>
          <button className={tab === "outfit" ? "active" : ""} onClick={() => setTab("outfit")}>Outfit ({outfitItems.length})</button>
          <button className={tab === "size" ? "active" : ""} onClick={() => setTab("size")}>Size Advisor</button>
          <button className={tab === "cart" ? "active" : ""} onClick={() => setTab("cart")}>Cart ({cart.length})</button>
          <button className={tab === "insights" ? "active" : ""} onClick={() => { setTab("insights"); fetchInsights(); }}>Insights</button>
        </nav>
      </header>

      {tab === "catalog" && (
        <section>
          <div className="filters">
            <input placeholder="Search products..." value={search} onChange={(e) => setSearch(e.target.value)} />
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option>All</option><option>Top</option><option>Bottom</option><option>Footwear</option>
            </select>
            <select value={occasion} onChange={(e) => setOccasion(e.target.value)}>
              <option>All</option><option>Casual</option><option>Office</option><option>Ethnic</option><option>Party</option>
            </select>
            <select value={size} onChange={(e) => setSize(e.target.value)}>
              <option>All</option><option>S</option><option>M</option><option>L</option><option>XL</option>
            </select>
            <label className="range">Max ₹{maxPrice}
              <input type="range" min="500" max="3000" step="100" value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} />
            </label>
          </div>
          <div className="grid">
            {products.map((p) => (
              <div className="card" key={p.id}>
                <img src={p.image} alt={p.name} />
                <div className="card-body">
                  <span className="badge">{p.occasion} • {p.category}</span>
                  <h3>{p.name}</h3>
                  <p className="price">₹{p.price}</p>
                  <p className="sizes">Sizes: {p.sizes.join(", ")}</p>
                  <div className="actions">
                    <button onClick={() => addToOutfit(p)}>+ Outfit</button>
                    <button className="primary" onClick={() => addToCart(p)}>+ Cart</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {tab === "outfit" && (
        <section className="panel">
          <h2>Mix-and-Match Lookbook</h2>
          <div className="outfit-slots">
            {["Top", "Bottom", "Footwear"].map((slot) => (
              <div className="slot" key={slot}>
                <h4>{slot}</h4>
                {outfit[slot] ? (
                  <>
                    <img src={outfit[slot].image} alt={outfit[slot].name} />
                    <p>{outfit[slot].name}</p>
                    <p className="price">₹{outfit[slot].price}</p>
                  </>
                ) : <p className="muted">Pick a {slot} from Catalog</p>}
              </div>
            ))}
          </div>
          <h3>Combined Price: ₹{outfitTotal}</h3>
          <div className="inline-form">
            <input placeholder="Outfit name (e.g. Friday Office Look)" value={outfitName} onChange={(e) => setOutfitName(e.target.value)} />
            <button className="primary" onClick={saveOutfit}>Save &amp; Generate Share Link</button>
          </div>
          {savedLink && <p className="success">Shareable Link: <code>{savedLink}</code></p>}
        </section>
      )}

      {tab === "size" && (
        <section className="panel">
          <h2>Smart Size &amp; Fit Confidence Advisor</h2>
          <form onSubmit={getSizeAdvice} className="stack">
            <label>Height (cm)<input type="number" value={height} onChange={(e) => setHeight(e.target.value)} required /></label>
            <label>Weight (kg)<input type="number" value={weight} onChange={(e) => setWeight(e.target.value)} required /></label>
            <label>Preferred Fit
              <select value={fit} onChange={(e) => setFit(e.target.value)}>
                <option>Slim</option><option>Regular</option><option>Relaxed</option>
              </select>
            </label>
            <button className="primary" type="submit">Calculate My Size</button>
          </form>
          {sizeResult && (
            <div className="result-box">
              <h3>Recommended Size: <span className="highlight">{sizeResult.recommended_size}</span></h3>
              <p>Fit Confidence: <strong>{sizeResult.fit_confidence}%</strong> (BMI: {sizeResult.bmi})</p>
              <p>{sizeResult.reason}</p>
            </div>
          )}
        </section>
      )}

      {tab === "cart" && (
        <section className="panel">
          <h2>Cart &amp; Mock Checkout</h2>
          {cart.length === 0 ? <p className="muted">Your cart is empty.</p> : (
            <>
              {cart.map((item, idx) => (
                <div className="row" key={idx}><span>{item.name}</span><span>₹{item.price}</span></div>
              ))}
              <h3>Total: ₹{cartTotal}</h3>
              <button className="primary" onClick={placeOrder}>Place Mock Order</button>
            </>
          )}
          {lastOrder && (
            <div className="result-box">
              <h3>Order Confirmed: {lastOrder.order_id}</h3>
              <form onSubmit={submitFeedback} className="stack">
                <label>Post-Order Fit Feedback
                  <select value={fbFit} onChange={(e) => setFbFit(e.target.value)}>
                    <option>Perfect Fit</option><option>Too Tight</option><option>Too Loose</option>
                  </select>
                </label>
                <input placeholder="Optional return reason" value={fbReason} onChange={(e) => setFbReason(e.target.value)} />
                <button className="primary" type="submit">Submit Fit Feedback</button>
              </form>
              {fbMsg && <p className="success">{fbMsg}</p>}
            </div>
          )}
        </section>
      )}

      {tab === "insights" && (
        <section className="panel">
          <h2>Store Insights Dashboard</h2>
          {insights ? (
            <div className="stats">
              <div className="stat"><h3>{insights.total_orders}</h3><p>Total Orders</p></div>
              <div className="stat"><h3>{insights.total_saved_outfits}</h3><p>Saved Outfits</p></div>
              <div className="stat"><h3>{insights.total_feedback}</h3><p>Fit Feedback Logs</p></div>
            </div>
          ) : <p className="muted">Loading insights...</p>}
        </section>
      )}
    </div>
  );
}