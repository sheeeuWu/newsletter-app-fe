import { useState, useEffect } from "react";
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Skeleton,
  Divider,
  Chip,
} from "@mui/material";
import {
  People,
  Email,
  OpenInNew,
  MouseOutlined,
  CampaignOutlined,
} from "@mui/icons-material";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import Layout from "../components/layout/Layout";
import { campaignsAPI, subscribersAPI } from "../api";
import { getActiveOrganizationId } from "../utils/tenant";
import { useNotify } from "../context/NotifyContext";

const MOCK_STATS = {
  totalSubscribers: 12847,
  activeCampaigns: 5,
  emailsSent: 98423,
  openRate: 34.2,
  clickRate: 12.8,
  unsubscribeRate: 0.4,
  totalCampaigns: 178,
};

const MOCK_CHART = [
  { month: "Jan", sent: 4200, opens: 1450, clicks: 540 },
  { month: "Feb", sent: 5800, opens: 2100, clicks: 720 },
  { month: "Mar", sent: 7200, opens: 2800, clicks: 980 },
  { month: "Apr", sent: 6500, opens: 2200, clicks: 830 },
  { month: "May", sent: 9100, opens: 3500, clicks: 1200 },
  { month: "Jun", sent: 11200, opens: 4100, clicks: 1540 },
];

const MOCK_ACTIVITY = [
  {
    id: 1,
    action: 'Campaign "Summer Sale" sent to 2,400 subscribers',
    time: "2 min ago",
    type: "campaign",
  },
  {
    id: 2,
    action: '142 new subscribers imported to "Main List"',
    time: "1 hr ago",
    type: "subscriber",
  },
  {
    id: 3,
    action: 'Segment "Active Users" updated',
    time: "3 hr ago",
    type: "segment",
  },
  {
    id: 4,
    action: 'Template "Welcome Email" created',
    time: "Yesterday",
    type: "template",
  },
  {
    id: 5,
    action: 'Automation "Onboarding Flow" activated',
    time: "Yesterday",
    type: "automation",
  },
];

const PIE_DATA = [
  { name: "Opened", value: 34.2, color: "#6366f1" },
  { name: "Clicked", value: 12.8, color: "#06b6d4" },
  { name: "Unsubscribed", value: 0.4, color: "#ef4444" },
  { name: "Unopened", value: 52.6, color: "#1e293b" },
];

const activityIcon = (type) =>
  ({
    campaign: { emoji: "📧", color: "#6366f1" },
    subscriber: { emoji: "👤", color: "#06b6d4" },
    segment: { emoji: "🔍", color: "#f59e0b" },
    template: { emoji: "📝", color: "#10b981" },
    automation: { emoji: "⚡", color: "#ec4899" },
  })[type] || { emoji: "🔔", color: "#6366f1" };

const TOP_LISTS = [
  { name: "Main Subscribers", subs: 4200, rate: 38, color: "#6366f1" },
  { name: "Newsletter Opt-ins", subs: 2100, rate: 42, color: "#06b6d4" },
  { name: "Beta Users", subs: 890, rate: 58, color: "#10b981" },
  { name: "Inactive Users", subs: 3400, rate: 13, color: "#f59e0b" },
];

function StatCard({ icon, label, value, sub, color, progress }) {
  return (
    <Card>
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: "flex", alignItems: "flex-start", gap: 2 }}>
          <Avatar
            sx={{
              background: `${color}20`,
              color,
              width: 44,
              height: 44,
              borderRadius: 2,
            }}
          >
            {icon}
          </Avatar>
          <Box flex={1}>
            <Typography
              variant="caption"
              sx={{
                color: "#64748b",
                fontWeight: 600,
                textTransform: "uppercase",
                letterSpacing: "0.08em",
                fontSize: "0.65rem",
              }}
            >
              {label}
            </Typography>
            <Typography
              variant="h4"
              sx={{ fontWeight: 800, color: "#f1f5f9", my: 0.25 }}
            >
              {value}
            </Typography>
            <Typography variant="caption" sx={{ color: "#10b981" }}>
              {sub}
            </Typography>
          </Box>
        </Box>
        {progress !== undefined && (
          <Box sx={{ mt: 2 }}>
            <LinearProgress
              variant="determinate"
              value={progress}
              sx={{ "& .MuiLinearProgress-bar": { background: color } }}
            />
          </Box>
        )}
      </CardContent>
    </Card>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <Box
        sx={{
          background: "#13131a",
          border: "1px solid rgba(99,102,241,0.3)",
          borderRadius: 2,
          p: 1.5,
        }}
      >
        <Typography
          variant="caption"
          sx={{ color: "#94a3b8", display: "block", mb: 0.5 }}
        >
          {label}
        </Typography>
        {payload.map((p) => (
          <Typography
            key={p.dataKey}
            variant="caption"
            sx={{ color: p.color, display: "block" }}
          >
            {p.name}: {p.value.toLocaleString()}
          </Typography>
        ))}
      </Box>
    );
  }
  return null;
};

export default function Dashboard() {
  const [stats] = useState(MOCK_STATS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const { notify } = useNotify();
  const [totalCampaigns, setTotalCampaigns] = useState(0);
  const [totalSubscribers, setTotalSubscribers] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const orgId = getActiveOrganizationId();
    if (!orgId) return; //prevent early empty filter run

    const fetchCampaigns = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await campaignsAPI.getAll();
        const orgId = getActiveOrganizationId();
        const raw = Array.isArray(data) ? data : (data?.data ?? []);
        const filteredByOrg = raw.filter((l) => {
          const match = l.organization?.id === orgId;
          return match;
        });
        setTotalCampaigns(filteredByOrg.length);
      } catch (e) {
        const msg =
          e.response?.data?.message || e.message || "Failed to load campaigns";
        setError(msg);
        notify(error);
      } finally {
        setLoading(false);
      }
    };

    fetchCampaigns();
  }, []);

  useEffect(() => {
    const orgId = getActiveOrganizationId();
    if (!orgId) return; 

    const fetchSubscribers = async () => {
      try {
        setLoading(true);

        const res = await subscribersAPI.getAll();

        const organizationId = getActiveOrganizationId();

        const filtered = (res.data.data || res.data).filter(
          (sub) =>
            sub.organizationId === organizationId ||
            sub.organization?.id === organizationId,
        );

        setTotalSubscribers(filtered.length);
      } catch (err) {
        console.error(err);
        notify("Subscribers: ", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSubscribers();
  }, []);

  return (
    <Layout title="Dashboard">
      <Grid container spacing={3.5}>
        {/* Stat cards */}
        {loading ? (
          [1, 2, 3, 4].map((i) => (
            <Grid item xs={12} sm={6} lg={3} key={i}>
              <Skeleton
                variant="rectangular"
                height={130}
                sx={{ borderRadius: 3, bgcolor: "#1a1a2e" }}
              />
            </Grid>
          ))
        ) : (
          <>
            {/* ── ROW 1: 4 stat cards each xs=3 ── */}
            <Grid item xs={12} sm={6} lg>
              <StatCard
                icon={<People />}
                label="Total Subscribers"
                value={totalSubscribers.toLocaleString()}
                sub="+12.5% this month"
                color="#6366f1"
                progress={72}
              />
            </Grid>
            <Grid item xs={12} sm={6} lg>
              <StatCard
                icon={<Email />}
                label="Emails Sent"
                value={stats.emailsSent.toLocaleString()}
                sub="+8.2% this month"
                color="#06b6d4"
                progress={65}
              />
            </Grid>
            <Grid item xs={12} sm={6} lg>
              <StatCard
                icon={<OpenInNew />}
                label="Open Rate"
                value={`${stats.openRate}%`}
                sub="Industry avg: 21%"
                color="#10b981"
                progress={stats.openRate}
              />
            </Grid>
            <Grid item xs={12} sm={6} lg>
              <StatCard
                icon={<MouseOutlined />}
                label="Click Rate"
                value={`${stats.clickRate}%`}
                sub="Industry avg: 2.5%"
                color="#bd63f1"
                progress={stats.clickRate * 5}
              />
            </Grid>
            <Grid item xs={12} sm={6} lg>
              <StatCard
                icon={<CampaignOutlined />}
                label="Total Campaigns"
                value={`${totalCampaigns}`}
                sub="+20.5% this month"
                color="#f59e0b"
                progress={67}
              />
            </Grid>
          </>
        )}

        {/* ── ROW 2: Campaign Performance + Recent Activity ── */}
        <Grid container spacing={3} sx={{ mb: 0.5 }}>
          <Grid item xs={12} lg={8}>
            <Card sx={{ p: 2.5, height: "100%", width: 600 }}>
              <Box
                sx={{
                  mb: 2,
                }}
              >
                <Box>
                  <Typography
                    variant="h6"
                    sx={{
                      color: "#f1f5f9",
                      fontWeight: 700,
                      lineHeight: 1,
                      mb: 2,
                    }}
                  >
                    Campaign Performance
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    width: "100%",
                  }}
                >
                  <Box>
                    <Typography variant="caption" sx={{ color: "#64748b" }}>
                      Sent · Opens · Clicks
                    </Typography>
                  </Box>
                  <Box sx={{ display: "flex", gap: 1.5 }}>
                    {[
                      ["#6366f1", "Sent"],
                      ["#06b6d4", "Opens"],
                      ["#10b981", "Clicks"],
                    ].map(([c, l]) => (
                      <Box
                        key={l}
                        sx={{ display: "flex", alignItems: "center", gap: 0.5 }}
                      >
                        <Box
                          sx={{
                            width: 8,
                            height: 8,
                            borderRadius: "50%",
                            background: c,
                          }}
                        />
                        <Typography
                          variant="caption"
                          sx={{ color: "#64748b", fontSize: "0.7rem" }}
                        >
                          {l}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Box>
              </Box>
              <ResponsiveContainer width="100%" height={320}>
                <AreaChart
                  data={MOCK_CHART}
                  margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="gSent" x1="0" y1="0" x2="0" y2="1">
                      <stop
                        offset="5%"
                        stopColor="#6366f1"
                        stopOpacity={0.25}
                      />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gOpens" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.04)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "#475569", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#475569", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="sent"
                    name="Sent"
                    stroke="#6366f1"
                    strokeWidth={2}
                    fill="url(#gSent)"
                    dot={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="opens"
                    name="Opens"
                    stroke="#06b6d4"
                    strokeWidth={2}
                    fill="url(#gOpens)"
                    dot={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="clicks"
                    name="Clicks"
                    stroke="#10b981"
                    strokeWidth={2}
                    fill="none"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
          </Grid>

          <Grid item xs={12} lg={4}>
            <Card sx={{ p: 2.5, height: "100%" }}>
              <Typography
                variant="h6"
                sx={{ color: "#f1f5f9", fontWeight: 700, mb: 2 }}
              >
                Recent Activity
              </Typography>
              <List disablePadding sx={{ width: 530 }}>
                {MOCK_ACTIVITY.map((item, i) => {
                  const { emoji, color } = activityIcon(item.type);
                  return (
                    <Box key={item.id}>
                      <ListItem
                        sx={{ px: 0, py: 1.25, alignItems: "flex-start" }}
                      >
                        <ListItemAvatar sx={{ minWidth: 42 }}>
                          <Avatar
                            sx={{
                              width: 34,
                              height: 34,
                              background: `${color}18`,
                              fontSize: 15,
                              borderRadius: 2,
                            }}
                          >
                            {emoji}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={item.action}
                          secondary={item.time}
                          primaryTypographyProps={{
                            fontSize: "0.85rem",
                            color: "#cbd5e1",
                            lineHeight: 1.4,
                          }}
                          secondaryTypographyProps={{
                            fontSize: "0.75rem",
                            color: "#475569",
                            mt: 0.25,
                          }}
                        />
                      </ListItem>
                      {i < MOCK_ACTIVITY.length - 1 && (
                        <Divider
                          sx={{
                            borderColor: "rgba(255,255,255,0.04)",
                            ml: 5.5,
                          }}
                        />
                      )}
                    </Box>
                  );
                })}
              </List>
            </Card>
          </Grid>
        </Grid>

        {/* ── ROW 3: Engagement + Monthly Emails Sent + Top Lists — each lg=4 ── */}

        {/* Engagement */}
        <Grid container spacing={3} sx={{ mb: 0.5 }}>
          <Grid item xs={12} md={12} lg={6}>
            <Card
              sx={{
                p: 2.5,
                height: "100%",
                display: "flex",
                flexDirection: "column",
                width: 300,
              }}
            >
              <Typography
                variant="h6"
                sx={{
                  color: "#f1f5f9",
                  fontWeight: 700,
                  lineHeight: 1,
                  mb: 1.5,
                }}
              >
                Engagement
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: "#64748b", mb: 1, display: "block" }}
              >
                Breakdown by interaction
              </Typography>
              <Box sx={{ display: "flex", justifyContent: "center" }}>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={PIE_DATA}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                      strokeWidth={0}
                    >
                      {PIE_DATA.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v) => `${v}%`}
                      contentStyle={{
                        background: "#1e1e2e",
                        border: "1px solid rgba(99,102,241,0.25)",
                        borderRadius: 8,
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
              <Divider
                sx={{ borderColor: "rgba(255,255,255,0.06)", my: 1.5 }}
              />
              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 1.5,
                  mt: 1.5,
                }}
              >
                {PIE_DATA.map((d) => (
                  <Box
                    key={d.name}
                    sx={{ display: "flex", alignItems: "center", gap: 1 }}
                  >
                    <Box
                      sx={{
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: d.color,
                        flexShrink: 0,
                      }}
                    />
                    <Box>
                      <Typography
                        variant="caption"
                        sx={{
                          color: "#94a3b8",
                          display: "block",
                          lineHeight: 1.2,
                          fontSize: "0.7rem",
                        }}
                      >
                        {d.name}
                      </Typography>
                      <Typography
                        sx={{
                          color: "#f1f5f9",
                          fontWeight: 700,
                          fontSize: "0.85rem",
                        }}
                      >
                        {d.value}%
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Card>
          </Grid>

          {/* Monthly Emails Sent */}
          <Grid item xs={12} md={12} lg={6}>
            <Card sx={{ p: 2.5, height: "100%", width: 450 }}>
              <Typography
                variant="h6"
                sx={{
                  color: "#f1f5f9",
                  fontWeight: 700,
                  lineHeight: 1,
                  mb: 1.5,
                }}
              >
                Monthly Emails Sent
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: "#64748b", display: "block", mb: 2 }}
              >
                Volume per month
              </Typography>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart
                  data={MOCK_CHART}
                  barSize={24}
                  margin={{ top: 4, right: 4, left: -20, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#4f46e5" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.04)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "#475569", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#475569", fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    content={<CustomTooltip />}
                    cursor={{ fill: "rgba(99,102,241,0.06)" }}
                  />
                  <Bar
                    dataKey="sent"
                    name="Sent"
                    fill="url(#barGrad)"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
              <Divider sx={{ borderColor: "rgba(255,255,255,0.06)", my: 2 }} />
              <Box
                sx={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 1 }}
              >
                {[
                  { label: "Total Sent", value: "53,000", color: "#6366f1" },
                  { label: "Avg/Month", value: "8,833", color: "#06b6d4" },
                  { label: "Best Month", value: "Jun", color: "#10b981" },
                  { label: "Growth", value: "+166%", color: "#f59e0b" },
                ].map((s) => (
                  <Box
                    key={s.label}
                    sx={{
                      p: 1.25,
                      background: "rgba(255,255,255,0.03)",
                      borderRadius: 2,
                      border: "1px solid rgba(255,255,255,0.05)",
                      textAlign: "center",
                    }}
                  >
                    <Typography
                      variant="caption"
                      sx={{
                        color: "#64748b",
                        display: "block",
                        fontSize: "0.6rem",
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                      }}
                    >
                      {s.label}
                    </Typography>
                    <Typography
                      sx={{
                        color: s.color,
                        fontWeight: 800,
                        fontSize: "0.95rem",
                        mt: 0.25,
                      }}
                    >
                      {s.value}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Card>
          </Grid>

          {/* Top Lists */}
          <Grid item xs={12} md={12} lg={6}>
            <Card sx={{ p: 2.5, height: "100%", width: 400 }}>
              <Typography
                variant="h6"
                sx={{
                  color: "#f1f5f9",
                  fontWeight: 700,
                  lineHeight: 1,
                  mb: 0.5,
                }}
              >
                Top Lists
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: "#64748b", display: "block", mb: 2.5 }}
              >
                By open rate performance
              </Typography>
              <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
                {TOP_LISTS.map((list, i) => (
                  <Box key={list.name}>
                    <Box
                      sx={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        mb: 0.75,
                      }}
                    >
                      <Box
                        sx={{ display: "flex", alignItems: "center", gap: 1 }}
                      >
                        <Box
                          sx={{
                            width: 22,
                            height: 22,
                            borderRadius: 1,
                            background: `${list.color}20`,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexShrink: 0,
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: "0.65rem",
                              fontWeight: 800,
                              color: list.color,
                            }}
                          >
                            {i + 1}
                          </Typography>
                        </Box>
                        <Typography
                          sx={{
                            color: "#cbd5e1",
                            fontWeight: 600,
                            fontSize: "0.85rem",
                          }}
                        >
                          {list.name}
                        </Typography>
                      </Box>
                      <Chip
                        label={`${list.rate}%`}
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: "0.65rem",
                          fontWeight: 700,
                          background: `${list.color}18`,
                          color: list.color,
                        }}
                      />
                    </Box>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <LinearProgress
                        variant="determinate"
                        value={list.rate}
                        sx={{
                          flex: 1,
                          height: 5,
                          borderRadius: 3,
                          background: "rgba(255,255,255,0.05)",
                          "& .MuiLinearProgress-bar": {
                            background: list.color,
                            borderRadius: 3,
                          },
                        }}
                      />
                      <Typography
                        variant="caption"
                        sx={{
                          color: "#475569",
                          fontSize: "0.7rem",
                          minWidth: 50,
                          textAlign: "right",
                        }}
                      >
                        {list.subs.toLocaleString()} subs
                      </Typography>
                    </Box>
                  </Box>
                ))}
              </Box>
            </Card>
          </Grid>
        </Grid>
      </Grid>
    </Layout>
  );
}
