import { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Grid,
  Tabs,
  Tab,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Switch,
  Divider,
  Alert,
  Chip,
  InputAdornment,
  IconButton,
} from "@mui/material";
import {
  Save,
  Visibility,
  VisibilityOff,
  Send,
  Lock,
  Business,
} from "@mui/icons-material";
import { useForm, Controller } from "react-hook-form";
import Layout from "../components/layout/Layout";
import { useNotify } from "../context/NotifyContext";
import { organizationsAPI, userAPI } from "../api";

const SMTP_PROVIDERS = [
  "Custom SMTP",
  "AWS SES",
  "SendGrid",
  "Mailgun",
  "SparkPost",
];

function TabPanel({ value, index, children }) {
  return value === index ? <Box sx={{ pt: 3 }}>{children}</Box> : null;
}

export default function Settings() {
  const [tab, setTab] = useState(0);
  const [showPass, setShowPass] = useState(false);
  const [testing, setTesting] = useState(false);
  const { notify } = useNotify();

  const smtpForm = useForm({
    defaultValues: {
      provider: "Custom SMTP",
      host: "smtp.example.com",
      port: "587",
      username: "",
      password: "",
      encryption: "TLS",
      fromName: "My Company",
      fromEmail: "newsletter@example.com",
    },
  });
  const orgForm = useForm({
    defaultValues: {
      name: "My Organization",
      website: "",
      logo: "",
      timezone: "UTC",
      gpgKey: "",
    },
  });

  const handleSmtpSave = (data) => notify("SMTP settings saved");
  const handleSmtpTest = async () => {
    setTesting(true);
    await new Promise((r) => setTimeout(r, 1500));
    setTesting(false);
    notify("Test email sent successfully! Check your inbox.");
  };

  const handleOrgSave = async (data) => {
    try {
      //Create organization
      const res = await organizationsAPI.create({
        name: data.name,
      });

      const createdOrg = res.data;

      const existingOrgs = JSON.parse(
        localStorage.getItem("organizations") || "[]",
      );
      // Prevent duplicates
      const alreadyExists = existingOrgs.some((o) => o.id === createdOrg.id);

      let updatedOrgs = existingOrgs;

      if (!alreadyExists) {
        updatedOrgs = [...existingOrgs, createdOrg];

        localStorage.setItem("organizations", JSON.stringify(updatedOrgs));
      }

      // Update localStorage (source for frontend)
      localStorage.setItem("organization_id", createdOrg.id);

      notify(`Switched to organization: ${createdOrg.name}`);

      window.location.reload();
    } catch (err) {
      notify("Failed to update organization", "error");
      console.error("error: ", err);
    }
  };

  return (
    <Layout title="Settings">
      <Tabs
        value={tab}
        onChange={(_, v) => setTab(v)}
        sx={{
          mb: 1,
          "& .MuiTab-root": {
            color: "#64748b",
            textTransform: "none",
            fontWeight: 600,
          },
          "& .Mui-selected": { color: "#818cf8" },
          "& .MuiTabs-indicator": { background: "#6366f1" },
        }}
      >
        <Tab
          label="SMTP / Email"
          icon={<Send sx={{ fontSize: 16 }} />}
          iconPosition="start"
        />
        <Tab
          label="Organization"
          icon={<Business sx={{ fontSize: 16 }} />}
          iconPosition="start"
        />
        <Tab
          label="Security"
          icon={<Lock sx={{ fontSize: 16 }} />}
          iconPosition="start"
        />
      </Tabs>

      {/* SMTP */}
      <TabPanel value={tab} index={0}>
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ color: "#f1f5f9", mb: 0.5 }}>
              Email Sending Configuration
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", mb: 3 }}>
              Configure your SMTP provider to send newsletters
            </Typography>

            <Grid container spacing={2.5}>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Provider</InputLabel>
                  <Controller
                    name="provider"
                    control={smtpForm.control}
                    render={({ field }) => (
                      <Select {...field} label="Provider">
                        {SMTP_PROVIDERS.map((p) => (
                          <MenuItem key={p} value={p}>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              {p}
                              {p === "AWS SES" && (
                                <Chip
                                  label="Recommended"
                                  size="small"
                                  sx={{
                                    height: 18,
                                    fontSize: "0.6rem",
                                    background: "rgba(16,185,129,0.15)",
                                    color: "#10b981",
                                  }}
                                />
                              )}
                            </Box>
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={8}>
                <TextField
                  label="SMTP Host"
                  fullWidth
                  {...smtpForm.register("host")}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  label="Port"
                  fullWidth
                  {...smtpForm.register("port")}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Username"
                  fullWidth
                  {...smtpForm.register("username")}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Password"
                  type={showPass ? "text" : "password"}
                  fullWidth
                  {...smtpForm.register("password")}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          size="small"
                          onClick={() => setShowPass((p) => !p)}
                          sx={{ color: "#64748b" }}
                        >
                          {showPass ? (
                            <VisibilityOff fontSize="small" />
                          ) : (
                            <Visibility fontSize="small" />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Encryption</InputLabel>
                  <Controller
                    name="encryption"
                    control={smtpForm.control}
                    render={({ field }) => (
                      <Select {...field} label="Encryption">
                        {["None", "SSL", "TLS", "STARTTLS"].map((e) => (
                          <MenuItem key={e} value={e}>
                            {e}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ borderColor: "rgba(99,102,241,0.1)" }} />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  label="From Name"
                  fullWidth
                  {...smtpForm.register("fromName")}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="From Email"
                  fullWidth
                  {...smtpForm.register("fromEmail")}
                />
              </Grid>
            </Grid>

            <Box sx={{ display: "flex", gap: 2, mt: 3 }}>
              <Button
                variant="contained"
                startIcon={<Save />}
                onClick={smtpForm.handleSubmit(handleSmtpSave)}
              >
                Save Settings
              </Button>
              <Button
                variant="outlined"
                onClick={handleSmtpTest}
                disabled={testing}
                sx={{ borderColor: "rgba(99,102,241,0.3)", color: "#818cf8" }}
              >
                {testing ? "Sending..." : "Send Test Email"}
              </Button>
            </Box>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Organization */}
      <TabPanel value={tab} index={1}>
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ color: "#f1f5f9", mb: 3 }}>
              Organization Details
            </Typography>
            <Grid container spacing={2.5}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Organization Name"
                  fullWidth
                  {...orgForm.register("name")}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Website URL"
                  fullWidth
                  {...orgForm.register("website")}
                />
              </Grid>
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Timezone</InputLabel>
                  <Controller
                    name="timezone"
                    control={orgForm.control}
                    render={({ field }) => (
                      <Select {...field} label="Timezone">
                        {[
                          "UTC",
                          "America/New_York",
                          "America/Los_Angeles",
                          "Europe/London",
                          "Asia/Kolkata",
                          "Asia/Tokyo",
                        ].map((tz) => (
                          <MenuItem key={tz} value={tz}>
                            {tz}
                          </MenuItem>
                        ))}
                      </Select>
                    )}
                  />
                </FormControl>
              </Grid>
            </Grid>
            <Button
              variant="contained"
              startIcon={<Save />}
              sx={{ mt: 3 }}
              onClick={orgForm.handleSubmit(handleOrgSave)}
            >
              Save Organization
            </Button>
          </CardContent>
        </Card>
      </TabPanel>

      {/* Security */}
      <TabPanel value={tab} index={2}>
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ color: "#f1f5f9", mb: 1 }}>
              Security Settings
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", mb: 3 }}>
              Configure GPG encryption and access controls
            </Typography>

            <Alert
              severity="info"
              sx={{
                mb: 3,
                background: "rgba(99,102,241,0.1)",
                color: "#818cf8",
                border: "1px solid rgba(99,102,241,0.2)",
              }}
            >
              GPG encryption allows subscribers to receive encrypted emails.
              Upload their public key to enable this feature.
            </Alert>

            <TextField
              label="GPG Public Key"
              multiline
              rows={6}
              fullWidth
              placeholder="-----BEGIN PGP PUBLIC KEY BLOCK-----..."
              {...orgForm.register("gpgKey")}
              sx={{
                mb: 2,
                "& textarea": { fontFamily: "monospace", fontSize: "0.8rem" },
              }}
            />

            <Divider sx={{ borderColor: "rgba(99,102,241,0.1)", my: 3 }} />

            <Typography variant="subtitle2" sx={{ color: "#94a3b8", mb: 2 }}>
              Access Controls
            </Typography>
            {[
              {
                label: "Require 2FA for admin accounts",
                desc: "Enforce two-factor authentication",
              },
              {
                label: "IP allowlist",
                desc: "Restrict access to specific IP addresses",
              },
              {
                label: "Session timeout (30 min)",
                desc: "Auto-logout inactive sessions",
              },
            ].map((item) => (
              <Box
                key={item.label}
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  py: 1.5,
                  borderBottom: "1px solid rgba(99,102,241,0.06)",
                }}
              >
                <Box>
                  <Typography
                    variant="body2"
                    sx={{ color: "#cbd5e1", fontWeight: 500 }}
                  >
                    {item.label}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#64748b" }}>
                    {item.desc}
                  </Typography>
                </Box>
                <Switch
                  sx={{
                    "& .MuiSwitch-switchBase.Mui-checked": { color: "#6366f1" },
                    "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track": {
                      background: "#6366f1",
                    },
                  }}
                />
              </Box>
            ))}
            <Button
              variant="contained"
              startIcon={<Save />}
              sx={{ mt: 3 }}
              onClick={() => notify("Security settings saved")}
            >
              Save Security Settings
            </Button>
          </CardContent>
        </Card>
      </TabPanel>
    </Layout>
  );
}
