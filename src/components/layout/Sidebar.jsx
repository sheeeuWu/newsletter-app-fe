import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Box,
  Typography,
  Divider,
  Avatar,
  Chip,
  Tooltip,
  IconButton,
  Menu,
  MenuItem,
} from "@mui/material";
import {
  Dashboard,
  People,
  Campaign,
  ListAlt,
  AutoAwesome,
  RssFeed,
  Logout,
  ChevronLeft,
  ChevronRight,
  AccountTree,
  SmartToy,
  Email,
} from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";
import KeyboardArrowDown from "@mui/icons-material/KeyboardArrowDown";

const DRAWER_WIDTH = 260;
const MINI_WIDTH = 72;

//SAIFALI

const navItems = [
  { label: "Dashboard", icon: <Dashboard />, path: "/dashboard" },
  { label: "Lists", icon: <ListAlt />, path: "/lists" },
  { label: "Subscribers", icon: <People />, path: "/subscribers" },
  { label: "Campaigns", icon: <Campaign />, path: "/campaigns" },
  { label: "Segments", icon: <AccountTree />, path: "/segments" },
  { label: "Templates", icon: <Email />, path: "/templates" },
  { label: "Automation", icon: <SmartToy />, path: "/automation" },
  { label: "RSS Feeds", icon: <RssFeed />, path: "/rss" },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [orgAnchor, setOrgAnchor] = useState(null);
  const [organizations, setOrganizations] = useState([]);

  const width = collapsed ? MINI_WIDTH : DRAWER_WIDTH;

  const activeOrgId = localStorage.getItem("organization_id");

  const activeOrganization = organizations.find((o) => o.id === activeOrgId);

  const handleOpenOrgMenu = (event) => {
    setOrgAnchor(event.currentTarget);
  };

  const handleCloseOrgMenu = () => {
    setOrgAnchor(null);
  };

  const handleSwitchOrganization = (org) => {
    localStorage.setItem("organization_id", org.id);

    // optional
    localStorage.setItem("organization_name", org.name);

    handleCloseOrgMenu();

    // easiest refresh approach for now
    window.location.reload();
  };

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("organizations") || "[]");

    setOrganizations(stored);
  }, []);

  return (
    <Drawer
      variant="permanent"
      sx={{
        width,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width,
          boxSizing: "border-box",
          background: "linear-gradient(180deg, #0d0d14 0%, #0a0a0f 100%)",
          border: "none",
          borderRight: "1px solid rgba(99,102,241,0.12)",
          overflow: "hidden",
          transition: "width 0.25s ease",
        },
      }}
    >
      {/* Logo */}
      <Box
        sx={{
          p: collapsed ? 1 : 3,
          pt: 3,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        {!collapsed && (
          <Box
            sx={{
              background: "linear-gradient(135deg, #6366f1, #06b6d4)",
              borderRadius: 2,
              width: 36,
              height: 36,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <AutoAwesome sx={{ color: "#fff", fontSize: 18 }} />
          </Box>
        )}
        {!collapsed && (
          <Box>
            <Typography
              variant="h6"
              sx={{
                color: "#f1f5f9",
                fontWeight: 800,
                lineHeight: 1,
                fontSize: "1rem",
              }}
            >
              MailFlow
            </Typography>
            <Typography
              variant="caption"
              sx={{ color: "#6366f1", fontWeight: 600 }}
            >
              Newsletter Platform
            </Typography>
          </Box>
        )}
        {collapsed && (
          <Box
            sx={{
              background: "linear-gradient(135deg, #6366f1, #06b6d4)",
              borderRadius: 2,
              width: 36,
              height: 36,
              mx: "auto",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AutoAwesome sx={{ color: "#fff", fontSize: 18 }} />
          </Box>
        )}
      </Box>

      <Divider sx={{ borderColor: "rgba(99,102,241,0.1)", mx: 2, mb: 1 }} />

      {/* Nav */}
      <List sx={{ px: 1 }}>
        {navItems.map(({ label, icon, path }) => {
          const active = location.pathname.startsWith(path);
          return (
            <Tooltip
              key={path}
              title={collapsed ? label : ""}
              placement="right"
            >
              <ListItem disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => navigate(path)}
                  sx={{
                    borderRadius: 2,
                    minHeight: 44,
                    px: collapsed ? 1.5 : 1.5,
                    justifyContent: collapsed ? "center" : "flex-start",
                    background: active
                      ? "rgba(99,102,241,0.15)"
                      : "transparent",
                    border: active
                      ? "1px solid rgba(99,102,241,0.3)"
                      : "1px solid transparent",
                    "&:hover": {
                      background: "rgba(99,102,241,0.1)",
                      border: "1px solid rgba(99,102,241,0.2)",
                    },
                  }}
                >
                  <ListItemIcon
                    sx={{
                      minWidth: collapsed ? "auto" : 36,
                      color: active ? "#818cf8" : "#64748b",
                      "& svg": { fontSize: 20 },
                    }}
                  >
                    {icon}
                  </ListItemIcon>
                  {!collapsed && (
                    <ListItemText
                      primary={label}
                      primaryTypographyProps={{
                        fontSize: "0.875rem",
                        fontWeight: active ? 600 : 400,
                        color: active ? "#f1f5f9" : "#94a3b8",
                      }}
                    />
                  )}
                  {!collapsed && active && (
                    <Box
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: "50%",
                        background: "#6366f1",
                      }}
                    />
                  )}
                </ListItemButton>
              </ListItem>
            </Tooltip>
          );
        })}
      </List>

      <Divider sx={{ borderColor: "rgba(99,102,241,0.1)", mx: 2 }} />

      {/* Select organization */}
      <Box sx={{ px: 2, paddingTop: 2, paddingBottom: 0 }}>
        {!collapsed && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              // gap: 1.5,
              p: 1.5,
              borderRadius: 2,
              background: "rgba(99,102,241,0.08)",
              border: "1px solid rgba(99,102,241,0.15)",
              // mb: 1,
            }}
          >
            <Box
              onClick={handleOpenOrgMenu}
              sx={{
                flex: 1,
                minWidth: 0,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 1,
                px: 1,
              }}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography
                  variant="body2"
                  sx={{
                    color: "#f1f5f9",
                    fontWeight: 600,
                    lineHeight: 1.2,
                  }}
                  noWrap
                >
                  {activeOrganization?.name || "Select Organization"}
                </Typography>
              </Box>

              <KeyboardArrowDown
                sx={{
                  color: "#64748b",
                  fontSize: 18,
                }}
              />
            </Box>

            <Menu
              anchorEl={orgAnchor}
              open={Boolean(orgAnchor)}
              onClose={handleCloseOrgMenu}
              PaperProps={{
                sx: {
                  background: "#13131a",
                  border: "1px solid rgba(99,102,241,0.15)",
                  minWidth: 220,
                  mt: 1,
                },
              }}
            >
              {organizations.map((org) => {
                const isActive = org.id === activeOrgId;

                return (
                  <MenuItem
                    key={org.id}
                    onClick={() => handleSwitchOrganization(org)}
                    sx={{
                      color: isActive ? "#818cf8" : "#cbd5e1",
                      background: isActive
                        ? "rgba(99,102,241,0.12)"
                        : "transparent",
                      "&:hover": {
                        background: "rgba(99,102,241,0.08)",
                      },
                    }}
                  >
                    {org.name}
                  </MenuItem>
                );
              })}
            </Menu>
          </Box>
        )}
      </Box>

      {/* User area */}
      <Box sx={{ p: 2 }}>
        {!collapsed && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              p: 1.5,
              borderRadius: 2,
              background: "rgba(99,102,241,0.08)",
              border: "1px solid rgba(99,102,241,0.15)",
              mb: 1,
              justifyContent: "space-evenly",
            }}
          >
            <Avatar
              sx={{
                width: 30,
                height: 30,
                background: "linear-gradient(135deg,#6366f1,#06b6d4)",
                fontSize: 14,
              }}
            >
              {user?.name?.[0] || user?.email?.[0] || "U"}
            </Avatar>

            <Box flex={1} overflow="hidden">
              <Chip
                label="Admin"
                size="medium"
                sx={{
                  height: 14,
                  fontSize: "0.8rem",
                  background: "rgba(99,102,241,0.3)",
                  color: "#818cf8",
                  padding: "14px",
                }}
              />
            </Box>

            {/* Logout */}
            <Tooltip title="Logout">
              <IconButton
                size="small"
                onClick={logout}
                sx={{ color: "#64748b", "&:hover": { color: "#ef4444" } }}
              >
                <Logout fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        )}
        <Box
          sx={{
            display: "flex",
            justifyContent: collapsed ? "center" : "flex-end",
          }}
        >
          <IconButton
            size="small"
            onClick={() => setCollapsed(!collapsed)}
            sx={{
              color: "#64748b",
              "&:hover": { color: "#818cf8" },
              background: "rgba(99,102,241,0.08)",
              borderRadius: 1.5,
            }}
          >
            {collapsed ? <ChevronRight /> : <ChevronLeft />}
          </IconButton>
        </Box>
      </Box>
    </Drawer>
  );
}
