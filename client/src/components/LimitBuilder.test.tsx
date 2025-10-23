// Placeholder smoke check (keeps TS happy without test runner)
import React from "react";
import LimitBuilder from "./LimitBuilder";

export function smokeRender() {
  return React.createElement(LimitBuilder, {
    limits: [],
    onChange: () => {},
  });
}
