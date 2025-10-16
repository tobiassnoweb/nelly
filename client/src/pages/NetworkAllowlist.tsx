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
import { loadConfig, saveConfig, NetworkEntry } from "../store/configStore";

export default function NetworkAllowlist() {
  const cfg = loadConfig();
  const [items, setItems] = useState<NetworkEntry[]>(
    cfg.network_allowlist || []
  );
  const [accountId, setAccountId] = useState("");
  const [cidr, setCidr] = useState("");

  function add() {
    const entry: NetworkEntry = { account_id: accountId, cidr };
    const next = [...items, entry];
    setItems(next);
    saveConfig({ ...cfg, network_allowlist: next });
    setAccountId("");
    setCidr("");
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Network Allowlist
      </Typography>
      <Paper sx={{ p: 2, mb: 2 }}>
        <TextField
          label="Account ID"
          value={accountId}
          onChange={(e) => setAccountId(e.target.value)}
          sx={{ mr: 2 }}
        />
        <TextField
          label="CIDR"
          value={cidr}
          onChange={(e) => setCidr(e.target.value)}
          sx={{ mr: 2 }}
        />
        <Button variant="contained" onClick={add}>
          Add
        </Button>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <List>
          {items.map((i, idx) => (
            <ListItem key={idx}>
              <ListItemText primary={`${i.account_id} • ${i.cidr}`} />
            </ListItem>
          ))}
        </List>
      </Paper>
    </Box>
  );
}
