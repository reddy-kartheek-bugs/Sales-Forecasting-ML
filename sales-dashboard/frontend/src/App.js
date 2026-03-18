import { useState, useEffect, useRef } from "react";
import axios from "axios";
import CountUp from "react-countup";
import confetti from "canvas-confetti";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faChartLine, faMicrochip, faUsers, faBullseye,
  faShoppingCart, faBoxesStacked, faTag, faBoxOpen, faCalendarDays,
  faCalculator, faReceipt, faLayerGroup, faBolt, faSpinner,
  faTrophy, faIndianRupeeSign, faCircleMinus, faCircleHalfStroke,
  faCircleArrowUp, faCrown, faRobot, faStar, faDatabase,
  faCircleExclamation
} from "@fortawesome/free-solid-svg-icons";
import "./App.css";

/* ── Animated Background Component ── */
function ParticleBackground() {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animId;
    let particles = [];
    const count = 100;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", resize);
    resize();

    const handleMouseMove = (e) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener("mousemove", handleMouseMove);

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight * 2 - window.innerHeight,
        size: 12 + Math.random() * 20, // 12px - 32px
        baseOpacity: 0.03 + Math.random() * 0.09, // 0.03 - 0.12
        speed: 0.3 + Math.random() * 0.9, // 0.3 - 1.2
        drift: (Math.random() - 0.5) * 0.2
      });
    }

    const draw = () => {
      ctx.fillStyle = "#0a0e1a"; // redrawn each frame
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const mx = mouseRef.current.x;
      const my = mouseRef.current.y;

      particles.forEach(p => {
        // Mouse interaction
        let opacity = p.baseOpacity;
        const dx = p.x - mx;
        const dy = p.y - my;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 120) {
          p.x += dx * 0.05;
          p.y += dy * 0.05;
        }
        if (dist < 80) {
          opacity = Math.min(p.baseOpacity * 3, 0.36);
        }

        p.y += p.speed;
        p.x += p.drift;

        // Reset
        if (p.y > canvas.height + 40) {
          p.y = -40;
          p.x = Math.random() * canvas.width;
        }

        ctx.save();
        ctx.globalAlpha = opacity;
        ctx.font = `bold ${p.size}px Inter`;
        ctx.fillStyle = "#e2e8f0";
        ctx.fillText("₹", p.x, p.y);
        ctx.restore();
      });

      animId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      cancelAnimationFrame(animId);
    };
  }, []);

  return <canvas ref={canvasRef} style={{ position: "fixed", top: 0, left: 0, zIndex: -1, width: "100%", height: "100%" }} />;
}


/* ── Main App ── */
export default function App() {
  const [form, setForm] = useState({
    total_orders: "",
    total_items: "",
    avg_unit_price: "",
    unique_products: "",
    days_active: ""
  });
  
  const [derived, setDerived] = useState({
    orders_per_day: "",
    items_per_order: "",
    avg_order_value: ""
  });

  const [typewriterText, setTypewriterText] = useState("");
  const fullText = "Enter customer behaviour data to get an instant AI-powered revenue forecast";

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [resultVisible, setResultVisible] = useState(false);
  
  const [toast, setToast] = useState({ show: false, message: "" });
  const [ripples, setRipples] = useState([]);

  // Typewriter effect
  useEffect(() => {
    let index = 0;
    const interval = setInterval(() => {
      index++;
      setTypewriterText(fullText.slice(0, index));
      if (index >= fullText.length) clearInterval(interval);
    }, 40);
    return () => clearInterval(interval);
  }, []);

  // Calculate derived fields
  useEffect(() => {
    const to = Number(form.total_orders);
    const ti = Number(form.total_items);
    const aup = Number(form.avg_unit_price);
    const da = Number(form.days_active);

    const calc = {
      orders_per_day: "",
      items_per_order: "",
      avg_order_value: ""
    };

    if (to > 0 && da > 0) {
      calc.orders_per_day = (to / da).toFixed(2);
    }
    if (to > 0 && ti > 0) {
      calc.items_per_order = (ti / to).toFixed(2);
    }
    if (to > 0 && ti >= 0 && aup >= 0) {
      calc.avg_order_value = ((ti * aup) / to).toFixed(2);
    }
    
    setDerived(calc);
  }, [form.total_orders, form.total_items, form.avg_unit_price, form.days_active]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const showError = (message) => {
    setToast({ show: true, message });
    setTimeout(() => {
      setToast(t => ({ ...t, show: false }));
    }, 4000);
  };

  const isFormValid = () => {
    return Object.values(form).every(val => val !== "" && !isNaN(val));
  };

  const submitPrediction = async (e) => {
    // Add ripple
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - 150;
    const y = e.clientY - rect.top - 150;
    const id = Date.now();
    setRipples(old => [...old, { id, x, y }]);
    setTimeout(() => setRipples(old => old.filter(r => r.id !== id)), 600);

    if (!isFormValid()) return;

    setLoading(true);
    setResultVisible(false);

    const payload = {
      total_orders:    Number(form.total_orders),
      total_items:     Number(form.total_items),
      avg_unit_price:  Number(form.avg_unit_price),
      unique_products: Number(form.unique_products),
      days_active:     Number(form.days_active),
      avg_order_value: Number(derived.avg_order_value || 0),
      orders_per_day:  Number(derived.orders_per_day || 0),
      items_per_order: Number(derived.items_per_order || 0),
    };

    try {
      const response = await axios.post("http://localhost:5000/predict", payload);
      setResult(response.data.predicted_revenue);
      setResultVisible(true);
      
      confetti({
        particleCount: 120,
        spread: 70,
        colors: ['#4f8ef7','#a855f7','#f59e0b','#10b981'],
        zIndex: 50
      });

    } catch (err) {
      showError("Could not connect to prediction server");
    } finally {
      setLoading(false);
    }
  };

  const renderTierBadge = () => {
    const rev = result || 0;
    let label = "Low";
    let icon = faCircleMinus;
    let cls = "low";
    let scale = Math.min((rev / 10000) * 100, 100);

    if (rev >= 300 && rev < 1000) { label = "Medium"; icon = faCircleHalfStroke; cls = "medium"; }
    else if (rev >= 1000 && rev <= 5000) { label = "High"; icon = faCircleArrowUp; cls = "high"; }
    else if (rev > 5000) { label = "VIP"; icon = faCrown; cls = "vip"; }

    return (
      <>
        <div className={`tier-badge tier-${cls}`}>
          <FontAwesomeIcon icon={icon} />
          {label} Tier
        </div>
        <div className="tier-track">
          <div className={`tier-fill tier-${cls}-fill`} style={{ width: `${scale}%` }}></div>
        </div>
      </>
    );
  };

  const inputConfig = [
    { name: "total_orders", label: "Total Orders", icon: faShoppingCart, min: 1, max: 200, step: 1 },
    { name: "total_items", label: "Total Items", icon: faBoxesStacked, min: 1, max: 5000, step: 1 },
    { name: "avg_unit_price", label: "Avg Unit Price (₹)", icon: faTag, min: 0.5, max: 200, step: 0.5 },
    { name: "unique_products", label: "Unique Products", icon: faBoxOpen, min: 1, max: 500, step: 1 },
    { name: "days_active", label: "Days Active", icon: faCalendarDays, min: 1, max: 365, step: 1 },
  ];

  return (
    <>
      <ParticleBackground />
      <div className="app-wrapper">
        
        {/* Navbar */}
        <nav className="navbar">
          <div className="nav-brand">
            <FontAwesomeIcon icon={faChartLine} />
            <span>SalesIQ</span>
          </div>
          <div className="nav-badge">
            <FontAwesomeIcon icon={faMicrochip} />
            Powered by ML
          </div>
        </nav>

        {/* Hero */}
        <div className="hero">
          <h1 className="hero-title">Predict Customer Revenue</h1>
          <div className="hero-subtitle">
            {typewriterText}<span className="typewriter-cursor"></span>
          </div>
          <div className="hero-pills">
            <div className="stat-pill"><FontAwesomeIcon icon={faUsers} /><CountUp end={4338} duration={2} separator="," /> Customers Analysed</div>
            <div className="stat-pill"><FontAwesomeIcon icon={faBullseye} /><CountUp end={97} duration={2} suffix="%" /> Model Accuracy</div>
          </div>
        </div>

        {/* Main Content */}
        <div className="main-container">
          
          <div className="glass-outer-card">
            
            {/* User Inputs */}
            <div className="input-grid">
              {inputConfig.map(f => (
                <div key={f.name}>
                  <div className="field-wrapper">
                    <FontAwesomeIcon icon={f.icon} className="field-icon" />
                    <input
                      type="number"
                      id={f.name}
                      name={f.name}
                      className="input-field"
                      placeholder=" "
                      value={form[f.name]}
                      onChange={handleInputChange}
                      min={f.min}
                      max={f.max}
                      step={f.step}
                    />
                    <label htmlFor={f.name} className="floating-label">{f.label}</label>
                  </div>
                  <div className="field-hint">Range: {f.min} – {f.max}</div>
                </div>
              ))}
            </div>

            {/* Calculated Fields */}
            <div className="calc-section-label">
              <FontAwesomeIcon icon={faCalculator} /> Auto-Calculated Fields
            </div>
            <div className="calc-grid">
              <div className="calc-field-wrapper">
                <FontAwesomeIcon icon={faReceipt} className="field-icon" style={{position: 'absolute', left: 14}} />
                <label className="calc-label">Avg Order Value (₹)</label>
                <div className={`calc-value ${derived.avg_order_value ? '' : 'placeholder'}`}>
                  {derived.avg_order_value ? `₹${derived.avg_order_value}` : "—"}
                </div>
              </div>
              <div className="calc-field-wrapper">
                <FontAwesomeIcon icon={faChartLine} className="field-icon" style={{position: 'absolute', left: 14}} />
                <label className="calc-label">Orders Per Day</label>
                <div className={`calc-value ${derived.orders_per_day ? '' : 'placeholder'}`}>
                  {derived.orders_per_day ? derived.orders_per_day : "—"}
                </div>
              </div>
              <div className="calc-field-wrapper">
                <FontAwesomeIcon icon={faLayerGroup} className="field-icon" style={{position: 'absolute', left: 14}} />
                <label className="calc-label">Items Per Order</label>
                <div className={`calc-value ${derived.items_per_order ? '' : 'placeholder'}`}>
                  {derived.items_per_order ? derived.items_per_order : "—"}
                </div>
              </div>
            </div>

            {/* Predict Button */}
            <button 
              className="btn-predict" 
              onClick={submitPrediction}
              disabled={loading || !isFormValid()}
            >
              <FontAwesomeIcon icon={loading ? faSpinner : faBolt} spin={loading} />
              {loading ? "Analysing..." : "Predict Revenue"}
              {ripples.map(r => (
                <span key={r.id} className="btn-ripple" style={{ left: r.x, top: r.y, width: 300, height: 300 }}></span>
              ))}
            </button>
          </div>

          {/* Result Card */}
          <div className={`result-card ${resultVisible ? 'visible' : ''}`}>
             <div className="result-title">
               <FontAwesomeIcon icon={faTrophy} style={{color: '#f59e0b'}} />
               Revenue Forecast
             </div>
             <div className="result-value-container">
               <FontAwesomeIcon icon={faIndianRupeeSign} className="result-currency" />
               <div className="result-amount">
                  {resultVisible && <CountUp end={result} duration={2} separator="," decimals={2} />}
               </div>
             </div>
             {result !== null && renderTierBadge()}
          </div>

          {/* Metrics Row */}
          <div className="metrics-row">
            <div className="metric-card">
              <div className="metric-icon-wrap" style={{color: 'var(--primary)'}}><FontAwesomeIcon icon={faRobot} /></div>
              <div className="metric-value">Gradient Boosting</div>
              <div className="metric-label">Best Model</div>
            </div>
            <div className="metric-card">
              <div className="metric-icon-wrap" style={{color: 'var(--accent)'}}><FontAwesomeIcon icon={faStar} /></div>
              <div className="metric-value">97.3%</div>
              <div className="metric-label">R² Score</div>
            </div>
            <div className="metric-card">
              <div className="metric-icon-wrap" style={{color: 'var(--secondary)'}}><FontAwesomeIcon icon={faDatabase} /></div>
              <div className="metric-value">4,338</div>
              <div className="metric-label">Customers Trained</div>
            </div>
          </div>

        </div>
      </div>

      {toast.show && (
        <div className="error-toast show">
           <FontAwesomeIcon icon={faCircleExclamation} />
           <span>{toast.message}</span>
        </div>
      )}
    </>
  );
}