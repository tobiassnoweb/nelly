import React from "react";
import { Routes, Route, Link } from "react-router-dom";
import {
  Container,
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
} from "@mui/material";
import Dashboard from "./pages/Dashboard";
import Rules from "./pages/Rules";
import Allowlist from "./pages/Allowlist";
import NetworkAllowlist from "./pages/NetworkAllowlist";
import ConditionalLimits from "./pages/ConditionalLimits";

export default function App() {
  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Nelly Configuration
          </Typography>
          <Button color="inherit" component={Link} to="/">
            Dashboard
          </Button>
          <Button color="inherit" component={Link} to="/rules">
            Rules
          </Button>
          <Button color="inherit" component={Link} to="/allowlist">
            Allowlist
          </Button>
          <Button color="inherit" component={Link} to="/network-allowlist">
            Networks
          </Button>
          <Button color="inherit" component={Link} to="/conditional">
            Conditional
          </Button>
        </Toolbar>
      </AppBar>
      <Container sx={{ mt: 4 }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/rules" element={<Rules />} />
          <Route path="/allowlist" element={<Allowlist />} />
          <Route path="/network-allowlist" element={<NetworkAllowlist />} />
          <Route path="/conditional" element={<ConditionalLimits />} />
        </Routes>
      </Container>
    </Box>
  );
}
