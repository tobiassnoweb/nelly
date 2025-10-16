import React, { useState } from "react";
import {
  Typography,
  Box,
  Paper,
  Button,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import RuleEditor from "../ui/RuleEditor";
import { loadConfig, saveConfig } from "../store/configStore";

export default function Rules() {
  const cfg = loadConfig();
  const [rules, setRules] = useState(cfg.rules || []);
  const [editing, setEditing] = useState<any | null>(null);

  function persist(next: any[]) {
    setRules(next);
    saveConfig({ ...cfg, rules: next });
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Rules
      </Typography>
      <Paper sx={{ p: 2, mb: 2 }}>
        <Button variant="contained" onClick={() => setEditing({})}>
          New Rule
        </Button>
      </Paper>
      <Paper sx={{ p: 2 }}>
        <List>
          {rules.map((r: any) => (
            <ListItem
              key={r.id}
              secondaryAction={
                <Button onClick={() => setEditing(r)}>Edit</Button>
              }
            >
              <ListItemText
                primary={r.name}
                secondary={`${r.limit_class} • ${r.threshold}/${r.interval_seconds}s`}
              />
            </ListItem>
          ))}
        </List>
      </Paper>

      {editing && (
        <Paper sx={{ p: 2, mt: 2 }}>
          <RuleEditor
            rule={editing}
            onSave={(newRule: any) => {
              if (!newRule.id) {
                newRule.id = String(Date.now());
                persist([...rules, newRule]);
              } else {
                persist(
                  rules.map((r: any) => (r.id === newRule.id ? newRule : r))
                );
              }
              setEditing(null);
            }}
            onCancel={() => setEditing(null)}
          />
        </Paper>
      )}
    </Box>
  );
}
