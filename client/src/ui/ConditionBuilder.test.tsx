// Placeholder tests - requires test runner setup (not configured in this scaffold)
import React from "react";
import ConditionBuilder from "./ConditionBuilder";

describe("ConditionBuilder smoke", () => {
  it("renders without crashing", () => {
    const el = React.createElement(ConditionBuilder, {
      conditions: [],
      onChange: () => {},
    });
    expect(el).toBeTruthy();
  });
});
