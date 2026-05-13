import { useState, useEffect, useCallback } from "react";
import {
  Box,
  Card,
  Typography,
  Button,
  Chip,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Stepper,
  Step,
  StepLabel,
  Tabs,
  Tab,
  Tooltip,
  Alert,
  CircularProgress,
  Skeleton,
} from "@mui/material";
import {
  Add,
  Send,
  Delete,
  Campaign as CampaignIcon,
  Refresh,
  Schedule,
  Edit,
} from "@mui/icons-material";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import Layout from "../components/layout/Layout";
import { campaignsAPI, listsAPI } from "../api";
import { useNotify } from "../context/NotifyContext";
import { getActiveOrganizationId } from "../utils/tenant";

// ─── Helpers ─────────────────────────────────────────────────────────────────

const statusConfig = {
  draft: { bg: "rgba(100,116,139,0.15)", text: "#94a3b8" },
  scheduled: { bg: "rgba(245,158,11,0.15)", text: "#fbbf24" },
  sending: { bg: "rgba(6,182,212,0.15)", text: "#22d3ee" },
  sent: { bg: "rgba(16,185,129,0.15)", text: "#34d399" },
};

const normalizeCampaign = (c) => ({
  id: c.id,
  name: c.name || c.subject || "Untitled",
  subject: c.subject || "",
  content: c.content || "",
  status: c.status || "draft",
  listId: c.listId || c.list?.id || null,
  listName: c.list?.name || c.listName || "—",
  sentCount: c.sentCount ?? c.sent_count ?? 0,
  openRate: c.openRate ?? c.open_rate ?? 0,
  clickRate: c.clickRate ?? c.click_rate ?? 0,
  targetUrl: c.targetUrl || c.target_url || "",
  createdAt: c.createdAt ? new Date(c.createdAt).toLocaleDateString() : "",
});

const campaignSchema = yup.object({
  subject: yup.string().required("Subject is required"),
  content: yup.string().required("Content / body is required"),
  listId: yup.string().nullable(),
  targetUrl: yup
    .string()
    .url("Must be a valid URL")
    .nullable()
    .transform((v) => v || null),
});

const sendSchema = yup.object({
  country: yup.string().nullable(),
  tag: yup.string().nullable(),
});

const STEPS = ["Basic Info", "Content", "Preview & Send"];

function TableSkeleton() {
  return (
    <>
      {[1, 2, 3].map((i) => (
        <TableRow key={i}>
          {[1, 2, 3, 4, 5, 6, 7].map((j) => (
            <TableCell key={j}>
              <Skeleton height={20} sx={{ bgcolor: "#1a1a2e" }} />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

// ─── Main Page ───────────────────────────────────────────────────────────────

export default function Campaigns() {
  const [campaigns, setCampaigns] = useState([]);
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [sendingId, setSendingId] = useState(null);
  const [error, setError] = useState("");

  const [createOpen, setCreateOpen] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const [sendTarget, setSendTarget] = useState(null);
  const [activeStep, setActiveStep] = useState(0);
  const [tabVal, setTabVal] = useState(0);
  const [editingId, setEditingId] = useState(null);

  const { notify } = useNotify();

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    trigger,
    formState: { errors },
  } = useForm({ resolver: yupResolver(campaignSchema) });

  const {
    register: registerSend,
    handleSubmit: handleSendSubmit,
    reset: resetSend,
  } = useForm({ resolver: yupResolver(sendSchema) });

  // ── Data fetching ───────────────────────────────────────────────────────────

  const fetchCampaigns = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await campaignsAPI.getAll();
      const orgId = getActiveOrganizationId();
      const raw = Array.isArray(data) ? data : (data?.data ?? []);
      const filteredByOrg = raw.filter((l) => {
        const match = l.organization?.id === orgId;
        // console.log("CHECK:", {
        //   listId: l.id,
        //   listOrg: l.organization?.id,
        //   activeOrg: orgId,
        //   match,
        // });
        return match;
      });
      setCampaigns(filteredByOrg.map(normalizeCampaign));
    } catch (e) {
      const msg =
        e.response?.data?.message || e.message || "Failed to load campaigns";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchLists = useCallback(async () => {
    try {
      const { data } = await listsAPI.getAll();
      const orgId = getActiveOrganizationId();

      const raw = Array.isArray(data) ? data : (data?.data ?? []);
      const filteredByOrg = raw.filter((l) => l.organization?.id === orgId);

      setLists(filteredByOrg);
    } catch (err) {
      // non-fatal
      console.error("error: ", err);
    }
  }, []);

  useEffect(() => {
    const orgId = getActiveOrganizationId();
    if (!orgId) return; //prevent early empty filter run

    fetchCampaigns();
    fetchLists();
  }, [fetchCampaigns, fetchLists]);

  // ── Tabs ────────────────────────────────────────────────────────────────────

  const counts = {
    all: campaigns.length,
    draft: campaigns.filter((c) => c.status === "draft").length,
    scheduled: campaigns.filter((c) => c.status === "scheduled").length,
    sent: campaigns.filter((c) => c.status === "sent").length,
  };

  const filtered =
    tabVal === 0
      ? campaigns
      : tabVal === 1
        ? campaigns.filter((c) => c.status === "draft")
        : tabVal === 2
          ? campaigns.filter((c) => c.status === "scheduled")
          : campaigns.filter((c) => c.status === "sent");

  // ── Create ──────────────────────────────────────────────────────────────────

  const handleNext = async () => {
    let fieldsToValidate = [];

    if (activeStep === 0) {
      fieldsToValidate = ["subject", "listId", "targetUrl"];
    }

    if (activeStep === 1) {
      fieldsToValidate = ["content"];
    }

    const isValid = await trigger(fieldsToValidate);

    if (isValid) {
      setActiveStep((s) => s + 1);
    }
  };

  const onCreateSubmit = handleSubmit(async (formData) => {
    setSubmitting(true);
    try {
      const payload = {
        subject: formData.subject,
        content: formData.content,
        ...(formData.listId && { listId: formData.listId }),
        organizationId: getActiveOrganizationId(),
        ...(formData.targetUrl && { targetUrl: formData.targetUrl }),
      };

      if (editingId) {
        // 🔥 frontend-only update
        setCampaigns((prev) =>
          prev.map((c) =>
            c.id === editingId
              ? normalizeCampaign({
                  ...c,
                  ...payload,
                })
              : c,
          ),
        );
        notify("Campaign updated (local only)");
      } else {
        const { data } = await campaignsAPI.create(payload);
        setCampaigns((prev) => [normalizeCampaign(data), ...prev]);
        notify("Campaign created successfully");
      }
      setCreateOpen(false);
      setActiveStep(0);
      reset();
    } catch (e) {
      const msg = e.response?.data?.message || "Failed to create campaign";
      notify(Array.isArray(msg) ? msg.join(", ") : msg, "error");
    } finally {
      setSubmitting(false);
    }
  });

  // ── Send ────────────────────────────────────────────────────────────────────

  const openSendDialog = (campaign) => {
    setSendTarget(campaign);
    resetSend();
    setSendOpen(true);
  };

  const onSendSubmit = handleSendSubmit(async (filterData) => {
    setSendingId(sendTarget.id);
    setSendOpen(false);
    try {
      const filters = {};
      if (filterData.country?.trim())
        filters.country = filterData.country.trim();
      if (filterData.tag?.trim()) filters.tag = filterData.tag.trim();
      await campaignsAPI.send(sendTarget.id, filters);
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === sendTarget.id
            ? {
                ...c,
                status: "sent",
                sentCount: c.sentCount + 1,
              }
            : c,
        ),
      );
      notify(`"${sendTarget.name}" queued for sending`);
    } catch (e) {
      const msg = e.response?.data?.message || "Failed to send campaign";
      notify(Array.isArray(msg) ? msg.join(", ") : msg, "error");
    } finally {
      setSendingId(null);
      setSendTarget(null);
    }
  });

  const watchedSubject = watch("subject", "");
  const watchedContent = watch("content", "");

  //OPEN & CLICK TRACKING
  const updateCampaignLocal = (id, changes) => {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...changes } : c)),
    );
  };

  const toggleTracking = (id, field, currentValue) => {
    updateCampaignLocal(id, {
      [field]: !currentValue,
    });

    notify("Tracking updated (local only)");
  };

  //SCHEDULE
  const handleSchedule = (campaignId) => {
    setCampaigns((prev) =>
      prev.map((c) =>
        c.id === campaignId ? { ...c, status: "scheduled" } : c,
      ),
    );

    notify("Campaign scheduled");
  };

  return (
    <Layout title="Campaigns">
      {/* Toolbar */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Tabs
          value={tabVal}
          onChange={(_, v) => setTabVal(v)}
          sx={{
            "& .MuiTab-root": {
              color: "#64748b",
              textTransform: "none",
              fontWeight: 600,
              minHeight: 40,
            },
            "& .Mui-selected": { color: "#818cf8" },
            "& .MuiTabs-indicator": { background: "#6366f1" },
          }}
        >
          {[
            { label: "All", count: counts.all },
            { label: "Draft", count: counts.draft },
            { label: "Scheduled", count: counts.scheduled },
            { label: "Sent", count: counts.sent },
          ].map((t, i) => (
            <Tab
              key={i}
              label={
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  {t.label}
                  <Chip
                    label={t.count}
                    size="small"
                    sx={{
                      height: 18,
                      fontSize: "0.65rem",
                      background: "rgba(99,102,241,0.15)",
                      color: "#818cf8",
                    }}
                  />
                </Box>
              }
            />
          ))}
        </Tabs>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Tooltip title="Refresh">
            <IconButton
              onClick={fetchCampaigns}
              sx={{ color: "#64748b", "&:hover": { color: "#818cf8" } }}
            >
              <Refresh />
            </IconButton>
          </Tooltip>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => {
              setActiveStep(0);
              reset();
              setCreateOpen(true);
            }}
          >
            New Campaign
          </Button>
        </Box>
      </Box>

      {/* Error */}
      {error && (
        <Alert
          severity="error"
          sx={{
            mb: 2,
            background: "rgba(239,68,68,0.1)",
            color: "#fca5a5",
            border: "1px solid rgba(239,68,68,0.2)",
          }}
        >
          {error}
        </Alert>
      )}

      {/* Empty state */}
      {!loading && !error && campaigns.length === 0 && (
        <Card sx={{ p: 6, textAlign: "center" }}>
          <CampaignIcon sx={{ fontSize: 56, color: "#2d2d3a", mb: 2 }} />
          <Typography variant="h6" sx={{ color: "#475569", mb: 1 }}>
            No campaigns yet
          </Typography>
          <Typography variant="body2" sx={{ color: "#334155", mb: 3 }}>
            Create your first campaign and start reaching your subscribers.
          </Typography>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setCreateOpen(true)}
          >
            Create Campaign
          </Button>
        </Card>
      )}

      {/* Table */}
      {(loading || campaigns.length > 0) && (
        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Subject</TableCell>
                  <TableCell>List</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Sent</TableCell>
                  <TableCell>Opened</TableCell>
                  <TableCell>Open Tracking</TableCell>
                  <TableCell>Click Tracking</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {loading ? (
                  <TableSkeleton />
                ) : (
                  filtered.map((c) => (
                    <TableRow
                      key={c.id}
                      sx={{
                        "&:hover": { background: "rgba(99,102,241,0.04)" },
                      }}
                    >
                      <TableCell sx={{ maxWidth: 260 }}>
                        <Typography
                          variant="body2"
                          sx={{ color: "#f1f5f9", fontWeight: 600 }}
                          noWrap
                        >
                          {c.name}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={c.listName}
                          size="small"
                          sx={{
                            background: "rgba(99,102,241,0.1)",
                            color: "#818cf8",
                            height: 22,
                            fontSize: "0.7rem",
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={
                            c.status.charAt(0).toUpperCase() + c.status.slice(1)
                          }
                          size="small"
                          sx={{
                            height: 22,
                            fontSize: "0.7rem",
                            background:
                              statusConfig[c.status]?.bg ??
                              statusConfig.draft.bg,
                            color:
                              statusConfig[c.status]?.text ??
                              statusConfig.draft.text,
                          }}
                        />
                      </TableCell>

                      <TableCell
                        sx={{ color: "#94a3b8", fontSize: "0.875rem" }}
                      >
                        {c.sentCount.toLocaleString()}
                      </TableCell>

                      <TableCell>
                        <Typography
                          sx={{ color: "#94a3b8", fontSize: "0.875rem" }}
                        >
                          {c.opened > 0 ? c.opened : 0}
                        </Typography>
                      </TableCell>

                      <TableCell sx={{ minWidth: 90 }}>
                        <Chip
                          clickable
                          label={c.open_tracking_disabled ? "OFF" : "ON"}
                          onClick={() =>
                            toggleTracking(
                              c.id,
                              "open_tracking_disabled",
                              c.open_tracking_disabled,
                            )
                          }
                          sx={{
                            cursor: "pointer",
                            background: c.open_tracking_disabled
                              ? "rgba(239,68,68,0.15)"
                              : "rgba(16,185,129,0.15)",
                            color: c.open_tracking_disabled
                              ? "#f87171"
                              : "#34d399",
                          }}
                        />
                      </TableCell>

                      <TableCell sx={{ minWidth: 90 }}>
                        <Chip
                          clickable
                          label={c.click_tracking_disabled ? "OFF" : "ON"}
                          onClick={() =>
                            toggleTracking(
                              c.id,
                              "click_tracking_disabled",
                              c.click_tracking_disabled,
                            )
                          }
                          sx={{
                            cursor: "pointer",
                            background: c.click_tracking_disabled
                              ? "rgba(239,68,68,0.15)"
                              : "rgba(16,185,129,0.15)",
                            color: c.click_tracking_disabled
                              ? "#f87171"
                              : "#34d399",
                          }}
                        />
                      </TableCell>

                      <TableCell align="right">
                        <Box
                          sx={{
                            display: "flex",
                            gap: 0.5,
                            justifyContent: "flex-end",
                          }}
                        >
                          <Tooltip title="Schedule campaign">
                            <IconButton
                              size="small"
                              sx={{
                                color: "#64748b",
                                "&:hover": { color: "#f59e0b" },
                              }}
                              onClick={() => {
                                setEditingId(c.id);
                                reset(c);
                                setCreateOpen(true);
                              }}
                            >
                              <Edit fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Schedule campaign">
                            <IconButton
                              size="small"
                              sx={{
                                color: "#64748b",
                                "&:hover": { color: "#f59e0b" },
                              }}
                              onClick={() => handleSchedule(c.id)}
                            >
                              <Schedule fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Send campaign">
                            <span>
                              <IconButton
                                size="small"
                                disabled={sendingId === c.id}
                                sx={{
                                  color: "#64748b",
                                  "&:hover": { color: "#10b981" },
                                }}
                                onClick={() => openSendDialog(c)}
                              >
                                {sendingId === c.id ? (
                                  <CircularProgress size={16} />
                                ) : (
                                  <Send fontSize="small" />
                                )}
                              </IconButton>
                            </span>
                          </Tooltip>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      )}

      {/* CREATE DIALOG */}
      <Dialog
        open={createOpen}
        onClose={() => {
          setCreateOpen(false);
          setActiveStep(0);
          setEditingId(null);
          reset();
        }}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            background: "#13131a",
            border: "1px solid rgba(99,102,241,0.2)",
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle
          sx={{
            color: "#f1f5f9",
            borderBottom: "1px solid rgba(99,102,241,0.1)",
            pb: 2,
          }}
        >
          {editingId ? "Edit Campaign" : "Create Campaign"}
        </DialogTitle>

        <DialogContent sx={{ pt: "24px !important" }}>
          <Stepper activeStep={activeStep} sx={{ mb: 3 }}>
            {STEPS.map((s) => (
              <Step key={s}>
                <StepLabel
                  sx={{
                    "& .MuiStepLabel-label": { color: "#64748b" },
                    "& .MuiStepLabel-label.Mui-active": { color: "#f1f5f9" },
                    "& .MuiStepIcon-root.Mui-active": { color: "#6366f1" },
                    "& .MuiStepIcon-root.Mui-completed": { color: "#10b981" },
                  }}
                >
                  {s}
                </StepLabel>
              </Step>
            ))}
          </Stepper>

          {/* Step 0 */}
          {activeStep === 0 && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
              <TextField
                label="Email Subject *"
                fullWidth
                placeholder="e.g. 🚀 Your June newsletter is here!"
                {...register("subject")}
                error={!!errors.subject}
                helperText={errors.subject?.message}
              />
              <FormControl fullWidth>
                <InputLabel>Target List (optional)</InputLabel>
                <Controller
                  name="listId"
                  control={control}
                  defaultValue=""
                  render={({ field }) => (
                    <Select
                      {...field}
                      label="Target List (optional)"
                      sx={{ background: "rgba(255,255,255,0.03)" }}
                    >
                      <MenuItem value="">
                        <em>All subscribers</em>
                      </MenuItem>
                      {lists.map((l) => (
                        <MenuItem key={l.id} value={l.id}>
                          {l.name}
                          {l.subscriberCount != null && (
                            <Typography
                              component="span"
                              variant="caption"
                              sx={{ color: "#64748b", ml: 1 }}
                            >
                              ({l.subscriberCount} subs)
                            </Typography>
                          )}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
              </FormControl>
              <TextField
                label="Target URL (optional)"
                fullWidth
                placeholder="https://your-site.com/landing-page"
                {...register("targetUrl")}
                error={!!errors.targetUrl}
                helperText={
                  errors.targetUrl?.message || "Used for click tracking"
                }
              />
            </Box>
          )}

          {/* Step 1 */}
          {activeStep === 1 && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Alert
                severity="info"
                sx={{
                  background: "rgba(6,182,212,0.08)",
                  color: "#22d3ee",
                  border: "1px solid rgba(6,182,212,0.2)",
                  fontSize: "0.8rem",
                }}
              >
                Write the full HTML or plain-text body. Use{" "}
                <code>{"{{name}}"}</code> for merge tags.
              </Alert>
              <TextField
                label="Email Content / Body *"
                fullWidth
                multiline
                rows={12}
                placeholder={
                  "<!DOCTYPE html>\n<html>\n<body>\n  <h1>Hello {{name}},</h1>\n  <p>Your campaign content here...</p>\n</body>\n</html>"
                }
                {...register("content")}
                error={!!errors.content}
                helperText={errors.content?.message}
                sx={{
                  "& textarea": {
                    fontFamily: "monospace",
                    fontSize: "0.82rem",
                  },
                }}
              />
            </Box>
          )}

          {/* Step 2 */}
          {activeStep === 2 && (
            <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
              <Box
                sx={{
                  p: 2,
                  background: "rgba(99,102,241,0.06)",
                  borderRadius: 2,
                  border: "1px solid rgba(99,102,241,0.15)",
                }}
              >
                <Typography
                  variant="subtitle2"
                  sx={{
                    color: "#818cf8",
                    mb: 1.5,
                    fontWeight: 700,
                    fontSize: "0.75rem",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                  }}
                >
                  Campaign Summary
                </Typography>
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "100px 1fr",
                    rowGap: 1,
                  }}
                >
                  {[
                    ["Subject", watchedSubject || "—"],
                    [
                      "List",
                      lists.find((l) => l.id === watch("listId"))?.name ||
                        "All subscribers",
                    ],
                    [
                      "Content",
                      watchedContent ? `${watchedContent.slice(0, 80)}…` : "—",
                    ],
                  ].map(([k, v]) => (
                    <Box
                      key={k}
                      sx={{
                        display: "contents",
                      }}
                    >
                      <Typography
                        key={k + "k"}
                        variant="caption"
                        sx={{ color: "#64748b", fontWeight: 600 }}
                      >
                        {k}
                      </Typography>
                      <Typography
                        key={k + "v"}
                        variant="caption"
                        sx={{ color: "#cbd5e1" }}
                      >
                        {v}
                      </Typography>
                    </Box>
                  ))}
                </Box>
              </Box>
              {watchedContent && (
                <Box>
                  <Typography
                    variant="caption"
                    sx={{ color: "#64748b", mb: 0.5, display: "block" }}
                  >
                    Content Preview
                  </Typography>
                  <Box
                    component="iframe"
                    srcDoc={watchedContent}
                    sx={{
                      width: "100%",
                      height: 220,
                      border: "1px solid rgba(99,102,241,0.2)",
                      borderRadius: 2,
                      background: "#fff",
                    }}
                    sandbox="allow-same-origin"
                  />
                </Box>
              )}
              <Alert
                severity="success"
                sx={{
                  background: "rgba(16,185,129,0.08)",
                  color: "#34d399",
                  border: "1px solid rgba(16,185,129,0.2)",
                }}
              >
                Campaign will be saved as <strong>draft</strong>. Use the Send
                button in the table to dispatch it.
              </Alert>
            </Box>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2.5, pt: 0, gap: 1 }}>
          {activeStep > 0 && (
            <Button
              onClick={() => setActiveStep((s) => s - 1)}
              sx={{ color: "#64748b" }}
            >
              Back
            </Button>
          )}
          <Box flex={1} />
          <Button
            onClick={() => {
              setCreateOpen(false);
              setActiveStep(0);
              reset();
            }}
            sx={{ color: "#64748b" }}
          >
            Cancel
          </Button>
          {activeStep < STEPS.length - 1 ? (
            <Button variant="contained" onClick={handleNext}>
              Next
            </Button>
          ) : (
            <Button
              variant="contained"
              onClick={onCreateSubmit}
              disabled={submitting}
              startIcon={
                submitting ? (
                  <CircularProgress size={16} color="inherit" />
                ) : null
              }
            >
              {submitting
                ? editingId
                  ? "Updating…"
                  : "Creating…"
                : editingId
                  ? "Update Campaign"
                  : "Create Campaign"}
            </Button>
          )}
        </DialogActions>
      </Dialog>

      {/* SEND DIALOG */}
      <Dialog
        open={sendOpen}
        onClose={() => setSendOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            background: "#13131a",
            border: "1px solid rgba(99,102,241,0.2)",
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle sx={{ color: "#f1f5f9", pb: 1 }}>
          Send Campaign
        </DialogTitle>
        <DialogContent sx={{ pt: "16px !important" }}>
          <Typography variant="body2" sx={{ color: "#94a3b8", mb: 2.5 }}>
            Sending{" "}
            <strong style={{ color: "#f1f5f9" }}>{sendTarget?.name}</strong>.
            Optionally filter recipients before sending.
          </Typography>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField
              label="Country filter (optional)"
              size="small"
              fullWidth
              placeholder="e.g. US, IN, GB"
              {...registerSend("country")}
              helperText="Leave blank to send to all countries"
            />
            <TextField
              label="Tag filter (optional)"
              size="small"
              fullWidth
              placeholder="e.g. vip, beta"
              {...registerSend("tag")}
              helperText="Leave blank to send to all tags"
            />
          </Box>
          <Alert
            severity="warning"
            sx={{
              mt: 2.5,
              background: "rgba(245,158,11,0.08)",
              color: "#fbbf24",
              border: "1px solid rgba(245,158,11,0.2)",
              fontSize: "0.8rem",
            }}
          >
            This will immediately begin sending. This action cannot be undone.
          </Alert>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 0 }}>
          <Button onClick={() => setSendOpen(false)} sx={{ color: "#64748b" }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="success"
            startIcon={<Send />}
            onClick={onSendSubmit}
            sx={{
              background: "linear-gradient(135deg, #10b981, #059669)",
              "&:hover": { background: "#059669" },
            }}
          >
            Send Now
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}
