import React, { useState } from "react";
import {
  Box,
  Typography,
  Paper,
  TextField,
  Button,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import { loadConfig, saveConfig, AllowEntry } from "../store/configStore";

export default function Allowlist() {
  const cfg = loadConfig();
  const [items, setItems] = useState<AllowEntry[]>(cfg.allowlist || []);
  const [path, setPath] = useState("");

  function add() {
    const entry: AllowEntry = { id: String(Date.now()), path };
    const next = [...items, entry];
    setItems(next);
    saveConfig({ ...cfg, allowlist: next });
    setPath("");
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Allowlist
      </Typography>
      <Paper sx={{ p: 2, mb: 2 }}>
        <TextField
          label="Path pattern"
          value={path}
          onChange={(e) => setPath(e.target.value)}
          sx={{ mr: 2 }}
        />
        <Button variant="contained" onClick={add}>
          Add
        </Button>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <List>
          {items.map((i) => (
            <ListItem key={i.id}>
              <ListItemText primary={i.path} />
            </ListItem>
          ))}
        </List>
      </Paper>
    </Box>
  );
}
