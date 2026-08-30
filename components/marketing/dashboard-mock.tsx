/** Stylized Studio chrome — not a real screenshot. */
export function DashboardMock() {
  return (
    <div className="mkt-chrome" aria-hidden="true">
      <div className="mkt-chrome__bar">
        <span className="mkt-dot" style={{ background: "#E07A6A" }} />
        <span className="mkt-dot" style={{ background: "#E0C36A" }} />
        <span className="mkt-dot" style={{ background: "#7BBF8A" }} />
        <span className="meta" style={{ marginLeft: "0.5rem", color: "#8A8278" }}>
          fashionista.app / studio
        </span>
      </div>
      <div className="mkt-chrome__body">
        <aside className="mkt-chrome__side">
          <div className="mkt-chrome__rail" style={{ width: "72%" }} />
          <div className="mkt-chrome__rail" />
          <div className="mkt-chrome__rail" style={{ width: "64%" }} />
          <div className="mkt-chrome__rail" style={{ width: "80%", background: "#C2622D" }} />
          <div className="mkt-chrome__rail" style={{ width: "58%" }} />
        </aside>
        <div className="mkt-chrome__main">
          <div className="mkt-stat">
            <div>
              <span className="meta">Orders</span>
              <strong>24</strong>
            </div>
            <div>
              <span className="meta">Due</span>
              <strong>6</strong>
            </div>
            <div>
              <span className="meta">Outstanding</span>
              <strong>GH¢1.8k</strong>
            </div>
          </div>
          <div className="mkt-row" />
          <div className="mkt-row" style={{ width: "86%" }} />
          <div className="mkt-row" style={{ width: "72%" }} />
        </div>
      </div>
    </div>
  );
}
