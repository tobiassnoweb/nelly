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

export default function ConditionBuilder({ conditions = [], onChange }: any) {
  const onAdd = () => {
    const next = [...conditions, { variable: "", operator: "eq", value: "" }];
    onChange(next);
  };

  const onRemove = (idx: number) => {
    const next = conditions.filter((_: any, i: number) => i !== idx);
    onChange(next);
  };

  const onUpdate = (idx: number, patch: any) => {
    const next = conditions.map((c: any, i: number) =>
      i === idx ? { ...c, ...patch } : c
    );
    onChange(next);
  };

  return (
    <Box>
      {conditions.map((c: any, idx: number) => (
        <Stack
          key={idx}
          direction="row"
          spacing={1}
          sx={{ mb: 1 }}
          alignItems="center"
        >
          <TextField
            label="Variable"
            value={c.variable}
            onChange={(e) => onUpdate(idx, { variable: e.target.value })}
            sx={{ minWidth: 160 }}
          />
          <TextField
            select
            label="Op"
            value={c.operator}
            onChange={(e) => onUpdate(idx, { operator: e.target.value })}
            sx={{ width: 120 }}
          >
            {operators.map((o) => (
              <MenuItem key={o} value={o}>
                {o}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Value"
            value={c.value}
            onChange={(e) => onUpdate(idx, { value: e.target.value })}
          />
          <IconButton onClick={() => onRemove(idx)} size="small">
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Stack>
      ))}

      <Button variant="outlined" onClick={onAdd}>
        Add condition
      </Button>
    </Box>
  );
}
