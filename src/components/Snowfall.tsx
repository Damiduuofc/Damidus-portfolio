import { useState } from "react";
import { FaRegSnowflake } from "react-icons/fa6";
import "./styles/Snowfall.css";

export default function Snowfall() {
  const [flakes] = useState(() =>
    Array.from({ length: 120 }, (_, index) => {
      const depth = Math.random();
      const duration = 26 - depth * 15;
      return (
        <span
          key={index}
          style={{
            left: Math.random() * 100 + "%",
            fontSize: 2.2 + depth * 2.8,
            opacity: 0.38 + depth * 0.48,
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
