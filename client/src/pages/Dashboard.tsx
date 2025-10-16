import React from "react";
import { Typography, Box, Paper } from "@mui/material";

export default function Dashboard() {
  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Dashboard
      </Typography>
      <Paper sx={{ p: 2 }}>
        <Typography>
          Manage rate limit configurations for Nelly. Use the Rules page to
          add/edit rules.
        </Typography>
      </Paper>
    </Box>
  );
}
