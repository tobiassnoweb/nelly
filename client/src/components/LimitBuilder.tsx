import React from "react";
import {
  Box,
  TextField,
  IconButton,
  MenuItem,
  Stack,
  Button,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";

const operators = ["eq", "neq", "lt", "gt", "lte", "gte", "in"];

export default function LimitBuilder({ limits = [], onChange }: any) {
  const fmtOp = (op: string) => {
    switch (op) {
      case "eq":
        return "equals";
      case "neq":
        return "not equals";
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "lte":
        return "<=";
      case "gte":
        return ">=";
      case "in":
        return "in";
      default:
        return op;
    }
  };

  const makeName = (lhs: string, operator: string, rhs: string) => {
    const opText = fmtOp(operator);
    return `${lhs} ${opText} ${rhs}`.trim();
  };

  const onAdd = () => {
    const next = [
      ...limits,
      {
        condition: { name: "", lhs: "", operator: "eq", rhs: "" },
        threshold: undefined,
        interval_seconds: undefined,
      },
    ];
    onChange(next);
  };

  const onRemove = (idx: number) => {
    const next = limits.filter((_: any, i: number) => i !== idx);
    onChange(next);
  };

  const onUpdate = (idx: number, patch: any) => {
    const next = limits.map((l: any, i: number) => {
      if (i !== idx) return l;
      const merged = { ...l, ...patch };
      // ensure condition exists and compute name if missing or blank
      merged.condition = merged.condition || {};
      const c = merged.condition;
      c.name = c.name || makeName(c.lhs || "", c.operator || "", c.rhs || "");
      merged.condition = c;
      return merged;
    });
    onChange(next);
  };

  return (
    <Box>
      {limits.map((l: any, idx: number) => (
        <Stack
          key={idx}
          direction="row"
          spacing={1}
          sx={{ mb: 1 }}
          alignItems="center"
        >
          <TextField
            label="Condition name"
            value={(l.condition && l.condition.name) || ""}
            onChange={(e) =>
              onUpdate(idx, {
                condition: { ...(l.condition || {}), name: e.target.value },
              })
            }
            sx={{ minWidth: 220 }}
          />
          <TextField
            label="LHS"
            value={(l.condition && l.condition.lhs) || ""}
            onChange={(e) =>
              onUpdate(idx, {
                condition: { ...(l.condition || {}), lhs: e.target.value },
              })
            }
            sx={{ minWidth: 160 }}
          />
          <TextField
            select
            label="Op"
            value={(l.condition && l.condition.operator) || "eq"}
            onChange={(e) =>
              onUpdate(idx, {
                condition: { ...(l.condition || {}), operator: e.target.value },
              })
            }
            sx={{ width: 120 }}
          >
            {operators.map((o) => (
              <MenuItem key={o} value={o}>
                {o}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="RHS"
            value={(l.condition && l.condition.rhs) || ""}
            onChange={(e) =>
              onUpdate(idx, {
                condition: { ...(l.condition || {}), rhs: e.target.value },
              })
            }
            sx={{ minWidth: 140 }}
          />

          <TextField
            label="Threshold"
            type="number"
            value={typeof l.threshold === "number" ? l.threshold : ""}
            onChange={(e) =>
              onUpdate(idx, {
                threshold:
                  e.target.value === "" ? undefined : Number(e.target.value),
              })
            }
            sx={{ width: 120 }}
          />

          <TextField
            label="Interval (s)"
            type="number"
            value={
              typeof l.interval_seconds === "number" ? l.interval_seconds : ""
            }
            onChange={(e) =>
              onUpdate(idx, {
                interval_seconds:
                  e.target.value === "" ? undefined : Number(e.target.value),
              })
            }
            sx={{ width: 140 }}
          />

          <IconButton onClick={() => onRemove(idx)} size="small">
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Stack>
      ))}

      <Button variant="outlined" onClick={onAdd}>
        Add limit
      </Button>
    </Box>
  );
}
