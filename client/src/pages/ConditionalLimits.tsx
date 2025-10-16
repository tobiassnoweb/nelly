import React, { useState } from "react";
import { Box, Typography, Paper, Button, TextField } from "@mui/material";
import { loadConfig, saveConfig, importConfig } from "../store/configStore";

export default function ConditionalLimits() {
  const cfg = loadConfig();
  const [text, setText] = useState(
    JSON.stringify(cfg.conditional_limits || [], null, 2)
  );

  function save() {
    try {
      const parsed = JSON.parse(text);
      saveConfig({ ...cfg, conditional_limits: parsed });
      alert("Saved");
    } catch (e: any) {
      alert("Invalid JSON: " + e?.message);
    }
  }

  function doImport() {
    const res = importConfig(text);
    if (!res.ok) alert("Import error: " + res.error);
    else alert("Imported config");
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Conditional Limits
      </Typography>
      <Paper sx={{ p: 2, mb: 2 }}>
        <TextField
          multiline
          minRows={8}
          fullWidth
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Button variant="contained" sx={{ mt: 2, mr: 2 }} onClick={save}>
          Save conditional limits
        </Button>
        <Button variant="outlined" sx={{ mt: 2 }} onClick={doImport}>
          Import as full config
        </Button>
      </Paper>
    </Box>
  );
}
