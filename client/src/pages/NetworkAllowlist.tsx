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
  IconButton,
  Select,
  MenuItem,
  Stack,
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { loadConfig, saveConfig, NetworkMapping } from "../store/configStore";

const masks = [8, 12, 16, 20, 24, 28, 32];

export default function NetworkAllowlist() {
  const cfg = loadConfig();
  const initial: NetworkMapping = cfg.network_allowlist || {};
  const [map, setMap] = useState<NetworkMapping>(initial);
  const [selectedAccount, setSelectedAccount] = useState<string | null>(
    Object.keys(initial)[0] ?? null
  );
  const [newAccountId, setNewAccountId] = useState("");
  const [ipInput, setIpInput] = useState("");
  const [mask, setMask] = useState<number | "">(32);

  function persist(next: NetworkMapping) {
    setMap(next);
    saveConfig({ ...cfg, network_allowlist: next });
  }

  function addAccount() {
    if (!newAccountId) return;
    if (map[newAccountId]) {
      setSelectedAccount(newAccountId);
      setNewAccountId("");
      return;
    }
    const next = { ...map, [newAccountId]: [] };
    persist(next);
    setSelectedAccount(newAccountId);
    setNewAccountId("");
  }

  function addIP() {
    if (!selectedAccount || !ipInput) return;
    // If user provided a full CIDR (contains '/'), use it. Otherwise combine
    // IP + selected mask. Treat mask=32 as 'no CIDR' (single IP) and store
    // the bare IP without a /32 suffix.
    let cidr: string;
    if (ipInput.includes("/")) {
      cidr = ipInput;
    } else {
      if (mask === 32) cidr = ipInput; // single IP, no /32 appended
      else cidr = `${ipInput}/${mask}`;
    }
    const arr = map[selectedAccount] || [];
    if (arr.indexOf(cidr) !== -1) return;
    const next = { ...map, [selectedAccount]: [...arr, cidr] };
    persist(next);
    setIpInput("");
  }

  function removeCidr(account: string, cidr: string) {
    const arr = (map[account] || []).filter((c) => c !== cidr);
    const next = { ...map, [account]: arr };
    persist(next);
  }

  function removeAccount(account: string) {
    const next = { ...map } as any;
    delete next[account];
    persist(next);
    if (selectedAccount === account)
      setSelectedAccount(Object.keys(next)[0] ?? null);
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Network Allowlist
      </Typography>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Stack direction="row" spacing={2} alignItems="center">
          <TextField
            label="New Account ID"
            value={newAccountId}
            onChange={(e) => setNewAccountId(e.target.value)}
          />
          <Button variant="contained" onClick={addAccount}>
            Add Account
          </Button>
          <Button
            variant="outlined"
            onClick={() => {
              const content = JSON.stringify(map, null, 2);
              // trigger download
              const blob = new Blob([content], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const a = document.createElement("a");
              a.href = url;
              a.download = "account_id_network_allowlist.json";
              document.body.appendChild(a);
              a.click();
              a.remove();
              URL.revokeObjectURL(url);
            }}
          >
            Export JSON
          </Button>
        </Stack>
      </Paper>

      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="subtitle1">Accounts</Typography>
        <List>
          {Object.keys(map).length === 0 && <ListItem>(no accounts)</ListItem>}
          {Object.keys(map).map((acc) => (
            <ListItem
              key={acc}
              secondaryAction={
                <IconButton edge="end" onClick={() => removeAccount(acc)}>
                  <DeleteIcon />
                </IconButton>
              }
              button
              selected={selectedAccount === acc}
              onClick={() => setSelectedAccount(acc)}
            >
              <ListItemText
                primary={acc}
                secondary={`${(map[acc] || []).length} entries`}
              />
            </ListItem>
          ))}
        </List>
      </Paper>

      <Paper sx={{ p: 2 }}>
        <Typography variant="subtitle1">Selected Account</Typography>
        {!selectedAccount && <div>Select an account to edit its CIDRs</div>}
        {selectedAccount && (
          <Box>
            <Typography sx={{ mb: 1 }}>{selectedAccount}</Typography>
            <List>
              {(map[selectedAccount] || []).map((c) => (
                <ListItem
                  key={c}
                  secondaryAction={
                    <IconButton
                      edge="end"
                      onClick={() => removeCidr(selectedAccount, c)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  }
                >
                  <ListItemText primary={c} />
                </ListItem>
              ))}
            </List>

            <Stack direction="row" spacing={1} alignItems="center">
              <TextField
                label="IP"
                value={ipInput}
                onChange={(e) => setIpInput(e.target.value)}
              />
              <Select
                value={mask}
                onChange={(e) => setMask(e.target.value as number)}
                sx={{ width: 140 }}
              >
                {masks.map((m) => (
                  <MenuItem key={m} value={m}>
                    {m === 32 ? "No CIDR" : `/${m}`}
                  </MenuItem>
                ))}
              </Select>
              <Button variant="contained" onClick={addIP}>
                Add IP
              </Button>
            </Stack>
          </Box>
        )}
      </Paper>
    </Box>
  );
}
