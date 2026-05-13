import { useState, useEffect } from "react";
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  CircularProgress,
  Menu,
  MenuItem,
  Tooltip,
} from "@mui/material";
import { Add, MoreVert, Delete, Edit, Lock } from "@mui/icons-material";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import Layout from "../components/layout/Layout";
import { listsAPI} from "../api";
import { useNotify } from "../context/NotifyContext";
import { getActiveOrganizationId } from "../utils/tenant";

const schema = yup.object({
  name: yup.string().required("List name is required").min(2, "Min 2 chars"),
  description: yup.string(),
});


function ListCard({ list, onEdit, onDelete }) {
  const [anchor, setAnchor] = useState(null);
  return (
    <Card sx={{ height: "100%" }}>
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1.5 }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Typography
              variant="h6"
              sx={{ color: "#f1f5f9", fontWeight: 700, fontSize: "1rem" }}
            >
              {list.name}
            </Typography>
            {list.isPrivate && (
              <Tooltip title="Private list">
                <Lock sx={{ fontSize: 14, color: "#6366f1" }} />
              </Tooltip>
            )}
          </Box>
          <IconButton
            size="small"
            sx={{ color: "#64748b" }}
            onClick={(e) => setAnchor(e.currentTarget)}
          >
            <MoreVert fontSize="small" />
          </IconButton>
        </Box>

        <Typography variant="caption" sx={{ color: "#64748b" }}>
          Org: {list.organization?.name || "Current Organization"}
        </Typography>

        {/* CUSTOM FIELDS PREVIEW */}
        <Box sx={{ mt: 1.5 }}>
          <Typography
            variant="caption"
            sx={{
              color: "#94a3b8",
              display: "block",
              mb: 1,
              fontWeight: 600,
            }}
          >
            Custom Fields
          </Typography>

          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              gap: 1,
            }}
          >
            {Object.entries(list.customFields || {}).length > 0 ? (
              Object.entries(list.customFields || {}).map(([key, value]) => (
                <Box
                  key={key}
                  sx={{
                    px: 1.2,
                    py: 0.7,
                    borderRadius: 0.5,
                    background: "rgba(99,102,241,0.12)",
                    border: "1px solid rgba(99,102,241,0.2)",
                  }}
                >
                  <Typography
                    variant="caption"
                    sx={{
                      color: "#c4b5fd",
                      fontWeight: 700,
                      display: "block",
                    }}
                  >
                    {key.charAt(0).toUpperCase() + key.slice(1)}
                  </Typography>

                  <Typography
                    variant="caption"
                    sx={{
                      color: "#e2e8f0",
                    }}
                  >
                    {String(value)}
                  </Typography>
                </Box>
              ))
            ) : (
              <Typography variant="caption" sx={{ color: "#64748b" }}>
                No custom fields
              </Typography>
            )}
          </Box>
        </Box>

        <Chip
          label={`Created ${new Date(list.createdAt).toLocaleDateString()}`}
          size="small"
          sx={{
            mt: 1.5,
            height: 22,
            fontSize: "0.65rem",
            background: "rgba(99,102,241,0.1)",
            color: "#818cf8",
          }}
        />

        <Menu
          anchorEl={anchor}
          open={Boolean(anchor)}
          onClose={() => setAnchor(null)}
          PaperProps={{
            sx: {
              background: "#13131a",
              border: "1px solid rgba(99,102,241,0.2)",
              borderRadius: 2,
            },
          }}
        >
          <MenuItem
            onClick={() => {
              onEdit(list);
              setAnchor(null);
            }}
            sx={{
              color: "#94a3b8",
              gap: 1,
              "&:hover": { background: "rgba(99,102,241,0.1)" },
            }}
          >
            <Edit fontSize="small" /> Edit
          </MenuItem>
          <MenuItem
            onClick={() => {
              onDelete(list.id);
              setAnchor(null);
            }}
            sx={{
              color: "#ef4444",
              gap: 1,
              "&:hover": { background: "rgba(239,68,68,0.1)" },
            }}
          >
            <Delete fontSize="small" /> Delete
          </MenuItem>
        </Menu>
      </CardContent>
    </Card>
  );
}

export default function Lists() {
  const [lists, setLists] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const { notify } = useNotify();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    resolver: yupResolver(schema),
  });

  const openCreate = () => {
    setEditTarget(null);
    reset({
      name: "",
    });

    setOpen(true);
  };
  const openEdit = (list) => {
    setEditTarget(list);

    const safeCustomFields =
      typeof list.customFields === "string"
        ? list.customFields
        : JSON.stringify(list.customFields || {}, null, 2);

    reset({
      name: list.name || "",
      customFields: safeCustomFields, // ✅ FIX: proper hydration
    });

    setOpen(true);
  };

  const onSubmit = async (data) => {
    setLoading(true);
    let parsedCustomFields = {};
    try {
      parsedCustomFields = data.customFields
        ? JSON.parse(data.customFields)
        : {};
      if (editTarget) {
        const res = await listsAPI.update(editTarget.id, {
          name: data.name,
          customFields: parsedCustomFields,
        });

        setLists((prev) =>
          prev.map((l) => (l.id === editTarget.id ? res.data : l)),
        );

        notify("List updated successfully!");
      } else {
        const res = await listsAPI.create({
          name: data.name,
          customFields: parsedCustomFields,
          organizationId: getActiveOrganizationId(),
        });

        setLists((prev) => [...prev, res.data]);

        notify("List created successfully!");
      }

      setOpen(false);
    } catch (err) {
      notify("Operation failed!", "error");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const onDelete = async (id) => {
    try {
      // await listsAPI.delete(id, getActiveOrganizationId());

      // setLists((prev) => prev.filter((l) => l.id !== id));
      // notify("List deleted");
      console.log("No list delete api in backend!");
    } catch {
      notify("Delete failed", "error");
    }
  };

  useEffect(() => {
    const fetchLists = async () => {
      setLoading(true);
      try {
        const organizationId = getActiveOrganizationId();
        if (!organizationId) {
          notify("Organization not selected", "error");
          return;
        }

        const res = await listsAPI.getAll(organizationId);

        setLists(res.data);
      } catch (err) {
        notify("Failed to load lists", "error");
        console.error("error: ", err);
      } finally {
        setLoading(false);
      }
    };

    fetchLists();
  }, []);

  return (
    <Layout title="Lists">
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="body2" sx={{ color: "#64748b" }}>
            {lists.length} lists — all private
          </Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={openCreate}>
          New List
        </Button>
      </Box>

      <Grid container spacing={2.5}>
        {lists.map((list) => (
          <Grid item xs={12} sm={6} lg={4} key={list.id}>
            <ListCard list={list} onEdit={openEdit} onDelete={onDelete} />
          </Grid>
        ))}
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
        <DialogTitle sx={{ color: "#f1f5f9", pb: 1 }}>
          {editTarget ? "Edit List" : "Create New List"}
        </DialogTitle>
        <DialogContent sx={{ pt: 2 }}>
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: 1 }}>
            <TextField
              label="List Name"
              fullWidth
              {...register("name")}
              error={!!errors.name}
              helperText={errors.name?.message}
            />
            <TextField
              label="Custom Fields (JSON)"
              fullWidth
              multiline
              rows={4}
              placeholder='{"name":"string","company":"string"}'
              {...register("customFields")}
            />
            <Chip
              icon={<Lock sx={{ fontSize: 14 }} />}
              label="This list will be private (visible only to you)"
              size="small"
              sx={{
                background: "rgba(99,102,241,0.1)",
                color: "#818cf8",
                alignSelf: "flex-start",
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 0 }}>
          <Button onClick={() => setOpen(false)} sx={{ color: "#64748b" }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSubmit(onSubmit)}
            disabled={loading}
          >
            {loading ? (
              <CircularProgress size={18} />
            ) : editTarget ? (
              "Update"
            ) : (
              "Create"
            )}
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}
