import { useState } from "react";
import { createPortal } from "react-dom";
import { FaRegSnowflake } from "react-icons/fa6";
import "./styles/Snowfall.css";

function Snow() {
  const [flakes] = useState(() =>
    Array.from({ length: 120 }, (_, index) => {
      const depth = Math.random();
      const duration = 26 - depth * 15;
      return (
        <span
          key={index}
          style={{
            left: Math.random() * 100 + "%",
            fontSize: 1.4 + depth * 2.8,
            opacity: 0.25 + depth * 0.55,
            animationDuration: duration + "s",
            animationDelay: -Math.random() * duration + "s",
          }}
        >
          {index % 17 === 0 && <FaRegSnowflake />}
        </span>
      );
    })
  );

  return <div className="snowfall" aria-hidden="true">{flakes}</div>;
}

export default function Snowfall() {
  const [enabled, setEnabled] = useState(true);
  return (
    <>
      <button
        type="button"
        className="snow-toggle"
        aria-label="Snowfall"
        aria-pressed={enabled}
        title={enabled ? "Turn off snowfall" : "Turn on snowfall"}
        onClick={() => setEnabled(!enabled)}
      >
        <FaRegSnowflake aria-hidden="true" />
      </button>
      {enabled && createPortal(<Snow />, document.body)}
    </>
  );
}
