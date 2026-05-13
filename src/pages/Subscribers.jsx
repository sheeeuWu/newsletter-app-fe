import { useState, useRef, useEffect } from "react";
import {
  Box,
  Card,
  Typography,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Tooltip,
  InputAdornment,
  Alert,
} from "@mui/material";
import {
  Add,
  Upload,
  Download,
  Delete,
  Edit,
  Search,
  Email,
} from "@mui/icons-material";
import { useForm, Controller } from "react-hook-form";
import Papa from "papaparse";
import Layout from "../components/layout/Layout";
import { useNotify } from "../context/NotifyContext";
import { subscribersAPI } from "../api";
import { getActiveOrganizationId } from "../utils/tenant";

export default function Subscribers() {
  const [subscribers, setSubscribers] = useState([]);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [importPreview, setImportPreview] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingSubscriber, setEditingSubscriber] = useState(null);
  const fileRef = useRef();
  const { notify } = useNotify();

  const {
    register,
    handleSubmit,
    reset,
    control,
    formState: { errors },
  } = useForm();

  const getStatus = (id) => {
    const statuses = ["active", "active", "active", "unsubscribed", "bounced"];

    return statuses[id?.length % statuses.length];
  };

  const getTags = (id) => {
    if (!id) return [];

    if (id.length % 3 === 0) return ["vip"];

    if (id.length % 4 === 0) return ["beta"];

    return [];
  };

  const getJoinedDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString();
  };

  const filtered = subscribers.filter(
    (s) =>
      s.email.toLowerCase().includes(search.toLowerCase()) ||
      (s.customFields?.name || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (s.customFields?.company || "")
        .toLowerCase()
        .includes(search.toLowerCase()),
  );

  const paginated = filtered.slice(
    page * rowsPerPage,
    page * rowsPerPage + rowsPerPage,
  );

  const onSubmit = async (data) => {
    try {
      setLoading(true);

      const payload = {
        email: data.email,
        organizationId: getActiveOrganizationId(),
        customFields: {
          name: data.name,
          company: data.company,
          age: data.age,
          country: data.country,
        },
      };

      //update
      if (editingSubscriber) {
        const res = await subscribersAPI.update(editingSubscriber.id, payload);

        setSubscribers((prev) =>
          prev.map((sub) => (sub.id === editingSubscriber.id ? res.data : sub)),
        );

        notify("Subscriber updated");
      } else {
        //create
        const res = await subscribersAPI.create(payload);

        setSubscribers((prev) => [res.data, ...prev]);

        notify("Subscriber added");
      }

      setOpen(false);

      setEditingSubscriber(null);

      reset();
    } catch (err) {
      console.error(err);

      notify(
        editingSubscriber
          ? "Failed to update subscriber"
          : "Failed to add subscriber",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleEditOpen = (subscriber) => {
    setEditingSubscriber(subscriber);

    reset({
      email: subscriber.email,
      name: subscriber.customFields?.name || "",
      company: subscriber.customFields?.company || "",
      age: subscriber.customFields?.age || "",
      country: subscriber.customFields?.country || "",
    });

    setOpen(true);
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (result) => {
        setImportPreview(result.data);
        setImportOpen(true);
      },
    });
  };

  const confirmImport = async () => {
    try {
      setLoading(true);
      const validSubscribers = importPreview.filter(
        (row) => row.email || row.Email,
      );

      const createdSubscribers = [];

      for (const row of validSubscribers) {
        const payload = {
          email: row.email || row.Email,

          organizationId: getActiveOrganizationId(),

          customFields: {
            name: row.name || row.Name || "",
            company: row.company || row.Company || "",
            age: row.age || row.Age || "",
            country: row.country || row.Country || "",
          },
        };

        const res = await subscribersAPI.create(payload);

        createdSubscribers.push(res.data);
      }

      setSubscribers((prev) => [...createdSubscribers, ...prev]);

      notify(`${createdSubscribers.length} subscribers imported`);

      setImportOpen(false);

      setImportPreview([]);
    } catch (err) {
      console.error(err);

      notify("Failed to import subscribers", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleExport = () => {
    if (!subscribers.length) {
      notify("No subscribers to export", "warning");

      return;
    }

    const formattedData = subscribers.map((sub) => ({
      email: sub.email || "",
      name: sub.customFields?.name || "",
      company: sub.customFields?.company || "",
      age: sub.customFields?.age || "",
      country: sub.customFields?.country || "",
      organization: sub.organization?.name || "",
      joinedAt: getJoinedDate(sub.createdAt),
    }));

    const csv = Papa.unparse(formattedData);

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;

    link.setAttribute("download", "subscribers.csv");

    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);

    notify("Subscribers exported successfully");
  };

  const handleDelete = (id) => {
    setSubscribers((prev) => prev.filter((s) => s.id !== id));
    notify("Subscriber removed");
  };

  useEffect(() => {
    const fetchSubscribers = async () => {
      try {
        setLoading(true);

        const res = await subscribersAPI.getAll(page + 1, rowsPerPage);

        const organizationId = getActiveOrganizationId();

        const filtered = (res.data.data || res.data).filter(
          (sub) =>
            sub.organizationId === organizationId ||
            sub.organization?.id === organizationId,
        );

        setSubscribers(filtered);
      } catch (err) {
        console.error(err);
        notify("Failed to load subscribers", "error");
      } finally {
        setLoading(false);
      }
    };

    fetchSubscribers();
  }, []);

  return (
    <Layout title="Subscribers">
      {/* Top */}
      <Box sx={{ display: "flex", gap: 2, mb: 3, flexWrap: "wrap" }}>
        <TextField
          size="small"
          placeholder="Search subscribers…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flex: 1, minWidth: 200 }}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: "#64748b", fontSize: 18 }} />
              </InputAdornment>
            ),
          }}
        />
        <Button
          variant="outlined"
          startIcon={<Upload />}
          onClick={() => fileRef.current.click()}
          sx={{ borderColor: "rgba(99,102,241,0.3)", color: "#818cf8" }}
        >
          Import CSV
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept=".csv"
          hidden
          onChange={handleFileChange}
        />
        <Button
          variant="outlined"
          startIcon={<Download />}
          onClick={handleExport}
          sx={{ borderColor: "rgba(99,102,241,0.3)", color: "#818cf8" }}
        >
          Export
        </Button>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setOpen(true)}
        >
          Add Subscriber
        </Button>
      </Box>

      {/* Empty Table */}
      {!loading && subscribers?.length === 0 && (
        <Box
          sx={{
            py: 8,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
          }}
        >
          <Typography variant="h6" sx={{ color: "#f1f5f9", mb: 1 }}>
            No subscribers yet
          </Typography>

          <Typography variant="body2" sx={{ color: "#64748b", mb: 3 }}>
            Add your first subscriber to start building campaigns.
          </Typography>

          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={() => setOpen(true)}
          >
            Add Subscriber
          </Button>
        </Box>
      )}

      {/* Table */}
      {subscribers?.length > 0 && (
        <Card>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Email</TableCell>
                  <TableCell>Subscriber</TableCell>
                  <TableCell>Company</TableCell>
                  <TableCell>Age</TableCell>
                  <TableCell>Country</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Tags</TableCell>
                  <TableCell>Organization</TableCell>
                  <TableCell>Joined</TableCell>
                  <TableCell align="right">Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {paginated.map((sub) => {
                  const status = getStatus(sub.id);

                  const tags = getTags(sub.id);
                  return (
                    <TableRow
                      key={sub.id}
                      sx={{
                        "&:hover": { background: "rgba(99,102,241,0.04)" },
                      }}
                    >
                      <TableCell>
                        <Box
                          sx={{ display: "flex", alignItems: "center", gap: 1 }}
                        >
                          <Email sx={{ fontSize: 14, color: "#64748b" }} />
                          <Typography variant="body2" sx={{ color: "#cbd5e1" }}>
                            {sub.email}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ color: "#94a3b8" }}>
                        {sub.customFields?.name || "-"}
                      </TableCell>

                      <TableCell sx={{ color: "#94a3b8" }}>
                        {sub.customFields?.company || "-"}
                      </TableCell>

                      <TableCell sx={{ color: "#94a3b8" }}>
                        {sub.customFields?.age || "-"}
                      </TableCell>

                      <TableCell sx={{ color: "#94a3b8" }}>
                        {sub.customFields?.country || "-"}
                      </TableCell>

                      {/* STATUS */}
                      <TableCell>
                        <Chip
                          label={status}
                          size="small"
                          sx={{
                            textTransform: "capitalize",
                            background:
                              status === "active"
                                ? "rgba(34,197,94,0.15)"
                                : status === "unsubscribed"
                                  ? "rgba(245,158,11,0.15)"
                                  : "rgba(239,68,68,0.15)",

                            color:
                              status === "active"
                                ? "#4ade80"
                                : status === "unsubscribed"
                                  ? "#fbbf24"
                                  : "#f87171",
                          }}
                        />
                      </TableCell>

                      {/* TAGS */}

                      <TableCell>
                        <Box sx={{ display: "flex", gap: 0.5 }}>
                          {tags.length === 0 && (
                            <Typography
                              variant="caption"
                              sx={{ color: "#64748b" }}
                            >
                              -
                            </Typography>
                          )}

                          {tags.map((tag) => (
                            <Chip
                              key={tag}
                              label={tag}
                              size="small"
                              sx={{
                                background: "rgba(6,182,212,0.12)",
                                color: "#22d3ee",
                                fontSize: "0.7rem",
                              }}
                            />
                          ))}
                        </Box>
                      </TableCell>

                      {/* ORGANIZATION */}

                      <TableCell>
                        <Chip
                          label={sub.organization?.name || "No Organization"}
                          size="small"
                          sx={{
                            background: "rgba(99,102,241,0.12)",
                            color: "#818cf8",
                          }}
                        />
                      </TableCell>

                      {/* JOINED */}

                      <TableCell sx={{ color: "#94a3b8" }}>
                        {getJoinedDate(sub.createdAt)}
                      </TableCell>

                      <TableCell align="right">
                        <Tooltip title="Edit">
                          <IconButton
                            size="small"
                            sx={{
                              color: "#64748b",
                              "&:hover": { color: "#818cf8" },
                            }}
                            onClick={() => handleEditOpen(sub)}
                          >
                            <Edit fontSize="small" />
                          </IconButton>
                        </Tooltip>
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            sx={{
                              color: "#64748b",
                              "&:hover": { color: "#ef4444" },
                            }}
                            onClick={() => handleDelete(sub.id)}
                          >
                            <Delete fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
          <TablePagination
            component="div"
            count={filtered.length}
            page={page}
            onPageChange={(_, p) => setPage(p)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(+e.target.value);
              setPage(0);
            }}
            sx={{
              borderTop: "1px solid rgba(255,255,255,0.05)",
              color: "#64748b",
            }}
          />
        </Card>
      )}

      {/* Add Subscriber Dialog */}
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
        <DialogTitle sx={{ color: "#f1f5f9" }}>
          {editingSubscriber ? "Update Subscriber" : "Add Subscriber"}
        </DialogTitle>{" "}
        <DialogContent sx={{ pt: "16px !important" }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <TextField
              label="Email Address"
              fullWidth
              {...register("email", { required: true })}
              error={!!errors.email}
              helperText={errors.email && "Email is required"}
            />
            {/* Custom Fields */}
            <TextField label="Name" fullWidth {...register("name")} />

            <TextField label="Company" fullWidth {...register("company")} />

            <TextField
              label="Age"
              type="number"
              fullWidth
              {...register("age")}
            />

            <TextField label="Country" fullWidth {...register("country")} />
            <FormControl fullWidth>
              <InputLabel>List</InputLabel>
              <Controller
                name="listName"
                control={control}
                defaultValue="Main Subscribers"
                render={({ field }) => (
                  <Select
                    {...field}
                    label="List"
                    sx={{ background: "rgba(255,255,255,0.03)" }}
                  >
                    {[
                      "Main Subscribers",
                      "Newsletter Opt-ins",
                      "Beta Users",
                    ].map((l) => (
                      <MenuItem key={l} value={l}>
                        {l}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 0 }}>
          <Button
            onClick={() => {
              setOpen(false);
              setEditingSubscriber(null);
              reset();
            }}
            sx={{ color: "#64748b" }}
          >
            Cancel
          </Button>
          <Button variant="contained" onClick={handleSubmit(onSubmit)}>
            {editingSubscriber ? "Update" : "Add"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Import Preview Dialog */}
      <Dialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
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
        <DialogTitle sx={{ color: "#f1f5f9" }}>CSV Import Preview</DialogTitle>
        <DialogContent>
          <Alert
            severity="info"
            sx={{ mb: 2, background: "rgba(99,102,241,0.1)", color: "#818cf8" }}
          >
            Showing first {Math.min(importPreview.length, 5)} rows. All{" "}
            {importPreview.length} rows will be imported.
          </Alert>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  {importPreview[0] &&
                    Object.keys(importPreview[0]).map((k) => (
                      <TableCell key={k}>{k}</TableCell>
                    ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {importPreview.slice(0, 5).map((row, i) => (
                  <TableRow key={i}>
                    {Object.values(row).map((v, j) => (
                      <TableCell
                        key={j}
                        sx={{ color: "#94a3b8", fontSize: "0.8rem" }}
                      >
                        {v}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 0 }}>
          <Button
            onClick={() => setImportOpen(false)}
            sx={{ color: "#64748b" }}
          >
            Cancel
          </Button>
          <Button variant="contained" onClick={confirmImport}>
            Import All
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}
