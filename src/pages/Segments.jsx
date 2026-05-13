import { useEffect, useState } from "react";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  Divider,
  FormControl,
  InputLabel,
} from "@mui/material";
import { Add, Delete, AccountTree, People } from "@mui/icons-material";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import Layout from "../components/layout/Layout";
import { useNotify } from "../context/NotifyContext";
import { listsAPI, subscribersAPI } from "../api";
import { getActiveOrganizationId } from "../utils/tenant";

const OPERATORS = [
  "equals",
  "not equals",
  "contains",
  "not contains",
  "greater than",
  "less than",
];
const FIELDS = ["email", "name", "country", "company", "tags"];

const MOCK_SEGMENTS = [
  {
    id: 1,
    name: "Active Openers",
    description: "Opened at least 3 emails in 30 days",
    rules: [{ field: "opens_count", operator: "greater than", value: "3" }],
    listName: "Main Subscribers",
  },
  {
    id: 2,
    name: "VIP Users",
    description: "Tagged as VIP",
    rules: [{ field: "tags", operator: "contains", value: "vip" }],
    listName: "Main Subscribers",
  },
  {
    id: 3,
    name: "US Subscribers",
    description: "Located in the United States",
    rules: [{ field: "country", operator: "equals", value: "US" }],
    listName: "Newsletter Opt-ins",
  },
  {
    id: 4,
    name: "Engaged Beta Users",
    description: "Beta users who clicked links",
    rules: [
      { field: "clicks_count", operator: "greater than", value: "0" },
      { field: "tags", operator: "contains", value: "beta" },
    ],
    listName: "Beta Users",
  },
];

function RuleChip({ rule }) {
  const label = Array.isArray(rule.value)
    ? `${rule.field} ${rule.operator} [${rule.value.join(", ")}]`
    : `${rule.field} ${rule.operator} "${rule.value}"`;

  return (
    <Chip
      size="small"
      label={label}
      sx={{
        height: 22,
        fontSize: "0.65rem",
        background: "rgba(6,182,212,0.1)",
        color: "#22d3ee",
        mr: 0.5,
        mb: 0.5,
      }}
    />
  );
}

export default function Segments() {
  const [segments, setSegments] = useState(MOCK_SEGMENTS);
  const [subscribers, setSubscribers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const { notify } = useNotify();
  const [lists, setLists] = useState([]);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      rules: [{ field: "email", operator: "equals", value: "" }],
    },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "rules" });

  const onSubmit = (data) => {
    const newSeg = {
      id: Date.now(),
      ...data,
    };

    setSegments((prev) => [newSeg, ...prev]);

    notify("Segment created");
    setOpen(false);

    reset({
      name: "",
      description: "",
      listName: "",
      rules: [{ field: "email", operator: "equals", value: "" }],
    });
  };

  //All subscribers
  useEffect(() => {
    const fetchSubscribers = async () => {
      try {
        setLoading(true);

        const res = await subscribersAPI.getAll();
        const raw = res.data.data || res.data || [];

        const orgId = getActiveOrganizationId();

        const normalized = raw
          .filter((s) => {
            const subscriberOrgId =
              s.organization?.id || s.organizationId || null;

            return subscriberOrgId === orgId;
          })
          .map((s) => {
            const cf = s.customFields || {};

            return {
              id: s.id,
              email: s.email,

              customFields: {
                name: cf.name || "",
                company: cf.company || "",
                country: cf.country || "",
                age: cf.age ? Number(cf.age) : undefined,
                tags: Array.isArray(cf.tags) ? cf.tags : [],
              },
            };
          });

        console.log("normalized subscribers:", normalized);

        setSubscribers(normalized);
      } catch (err) {
        console.error(err);
        notify("Failed to load subscribers", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchSubscribers();
  }, []);

  //All lists
  useEffect(() => {
    const fetchLists = async () => {
      try {
        const res = await listsAPI.getAll();

        const raw = res.data.data || res.data || [];

        const orgId = getActiveOrganizationId();

        const filtered = raw.filter((l) => l.organization?.id === orgId);

        console.log("filtered lists:", filtered);

        setLists(filtered);
      } catch (err) {
        console.error(err);
        notify("Failed to load lists", "error");
      }
    };

    fetchLists();
  }, []);

  const getFieldValue = (subscriber, field) => {
    // direct fields
    if (subscriber[field] !== undefined) {
      return subscriber[field];
    }

    // custom fields
    if (subscriber.customFields?.[field] !== undefined) {
      return subscriber.customFields[field];
    }

    return undefined;
  };

  const evaluateRule = (subscriber, rule) => {
    const value = getFieldValue(subscriber, rule.field);

    if (value === undefined || value === null) return false;

    switch (rule.operator) {
      case "equals":
        return String(value).toLowerCase() === String(rule.value).toLowerCase();

      case "not equals":
        return String(value).toLowerCase() !== String(rule.value).toLowerCase();

      case "contains":
        if (Array.isArray(value)) {
          return value
            .map((v) => String(v).toLowerCase())
            .includes(String(rule.value).toLowerCase());
        }

        return String(value)
          .toLowerCase()
          .includes(String(rule.value).toLowerCase());

      case "not contains":
        if (Array.isArray(value)) {
          return !value
            .map((v) => String(v).toLowerCase())
            .includes(String(rule.value).toLowerCase());
        }

        return !String(value)
          .toLowerCase()
          .includes(String(rule.value).toLowerCase());

      case "greater than":
        return Number(value ?? 0) > Number(rule.value);

      case "less than":
        return Number(value ?? 0) < Number(rule.value);

      default:
        return false;
    }
  };

  const evaluateSegment = (rules) => {
    return subscribers.filter((sub) =>
      rules.every((rule) => evaluateRule(sub, rule)),
    );
  };

  return (
    <Layout title="Segments">
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 3 }}>
        <Typography variant="body2" sx={{ color: "#64748b" }}>
          {segments.length} segments
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setOpen(true)}
        >
          New Segment
        </Button>
      </Box>

      <Grid container spacing={2.5}>
        {segments.map((seg) => {
          const listName =
            lists.find((l) => l.id === seg.listId)?.name ||
            seg.listName ||
            "Unknown List";
          return (
            <Grid item xs={12} sm={6} lg={4} key={seg.id}>
              <Card>
                <CardContent sx={{ p: 2.5 }}>
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      mb: 1,
                    }}
                  >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <AccountTree sx={{ color: "#6366f1", fontSize: 18 }} />
                      <Typography
                        variant="subtitle1"
                        sx={{ color: "#f1f5f9", fontWeight: 700 }}
                      >
                        {seg.name}
                      </Typography>
                    </Box>
                    <IconButton
                      size="small"
                      sx={{ color: "#475569", "&:hover": { color: "#ef4444" } }}
                      onClick={() => {
                        setSegments((prev) =>
                          prev.filter((s) => s.id !== seg.id),
                        );
                        notify("Segment deleted");
                      }}
                    >
                      <Delete fontSize="small" />
                    </IconButton>
                  </Box>

                  <Typography
                    variant="body2"
                    sx={{ color: "#64748b", mb: 2, fontSize: "0.8rem" }}
                  >
                    {seg.description}
                  </Typography>

                  <Box sx={{ mb: 2 }}>
                    {seg.rules.map((r, i) => (
                      <RuleChip key={i} rule={r} />
                    ))}
                  </Box>

                  <Divider
                    sx={{ borderColor: "rgba(99,102,241,0.08)", mb: 2 }}
                  />

                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Box
                      sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                    >
                      <People sx={{ fontSize: 16, color: "#6366f1" }} />
                      <Typography
                        variant="h6"
                        sx={{ color: "#6366f1", fontWeight: 800 }}
                      >
                        {evaluateSegment(seg.rules).length.toLocaleString()}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#64748b" }}>
                        subscribers
                      </Typography>
                    </Box>
                    <Chip
                      label={listName}
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: "0.65rem",
                        background: "rgba(99,102,241,0.1)",
                        color: "#818cf8",
                      }}
                    />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            background: "#13131a",
            border: "1px solid rgba(99,102,241,0.2)",
            borderRadius: 3,
          },
        }}
      >
        <DialogTitle sx={{ color: "#f1f5f9" }}>Create Segment</DialogTitle>
        <DialogContent sx={{ pt: "16px !important" }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField
              label="Segment Name"
              fullWidth
              {...register("name", { required: true })}
              error={!!errors.name}
            />
            <TextField
              label="Description"
              fullWidth
              {...register("description")}
            />
            <FormControl fullWidth>
              <InputLabel>List</InputLabel>

              <Select label="List" {...register("listId")} defaultValue="">
                {lists.map((list) => (
                  <MenuItem key={list.id} value={list.id}>
                    {list.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <Divider sx={{ borderColor: "rgba(99,102,241,0.1)" }} />
            <Typography variant="subtitle2" sx={{ color: "#818cf8" }}>
              Filter Rules
            </Typography>

            {fields.map((field, i) => (
              <Box
                key={field.id}
                sx={{ display: "flex", gap: 1, alignItems: "center" }}
              >
                <Controller
                  name={`rules.${i}.field`}
                  control={control}
                  render={({ field: f }) => (
                    <Select
                      {...f}
                      size="small"
                      sx={{ flex: 1, background: "rgba(255,255,255,0.03)" }}
                    >
                      {FIELDS.map((opt) => (
                        <MenuItem key={opt} value={opt}>
                          {opt}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
                <Controller
                  name={`rules.${i}.operator`}
                  control={control}
                  render={({ field: f }) => (
                    <Select
                      {...f}
                      size="small"
                      sx={{ flex: 1, background: "rgba(255,255,255,0.03)" }}
                    >
                      {OPERATORS.map((op) => (
                        <MenuItem key={op} value={op}>
                          {op}
                        </MenuItem>
                      ))}
                    </Select>
                  )}
                />
                <TextField
                  size="small"
                  placeholder="value"
                  sx={{ flex: 1 }}
                  {...register(`rules.${i}.value`)}
                />
                {fields.length > 1 && (
                  <IconButton
                    size="small"
                    onClick={() => remove(i)}
                    sx={{ color: "#ef4444" }}
                  >
                    <Delete fontSize="small" />
                  </IconButton>
                )}
              </Box>
            ))}

            <Button
              variant="outlined"
              size="small"
              onClick={() =>
                append({ field: "email", operator: "equals", value: "" })
              }
              sx={{
                alignSelf: "flex-start",
                borderColor: "rgba(99,102,241,0.3)",
                color: "#818cf8",
              }}
            >
              + Add Rule
            </Button>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 0 }}>
          <Button onClick={() => setOpen(false)} sx={{ color: "#64748b" }}>
            Cancel
          </Button>
          <Button variant="contained" onClick={handleSubmit(onSubmit)}>
            Create Segment
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}
