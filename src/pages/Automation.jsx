
import { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, Chip, Switch,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Select, MenuItem, FormControl, InputLabel, Divider, Tooltip,
} from '@mui/material';
import { Add, Delete } from '@mui/icons-material';
import { Controller, useForm } from 'react-hook-form';
import Layout from '../components/layout/Layout';
import { useNotify } from '../context/NotifyContext';

const SYSTEM_AUTOMATIONS = [
  {
    id: 1,
    name: 'Monthly Report Reminder',
    trigger: 'cron (1st day 9 AM)',
    action: 'send_email',
    active: true,
    runs: 1,
    lastRun: 'system cron job',
  },
  {
    id: 2,
    name: 'Welcome Email Flow',
    trigger: 'subscriber_joins_list',
    action: 'send_email',
    active: true,
    runs: 342,
    lastRun: 'queue event',
  },
  {
    id: 3,
    name: 'Click Tracking Automation',
    trigger: 'subscriber_clicks_link',
    action: 'track_click_stats',
    active: true,
    runs: 89,
    lastRun: 'realtime event',
  },
];

const triggerColors = {
  'cron (1st day 9 AM)': '#f59e0b',
  subscriber_joins_list: '#6366f1',
  subscriber_clicks_link: '#06b6d4',
};

export default function Automation() {
  const [automations, setAutomations] = useState(SYSTEM_AUTOMATIONS);

  const [open, setOpen] = useState(false);
  const { notify } = useNotify();
  const { register, handleSubmit, control, reset, formState: { errors } } = useForm();


  const toggle = (id) => {
    setAutomations(prev =>
      prev.map(a =>
        a.id === id ? { ...a, active: !a.active } : a
      )
    );
  };

  const onSubmit = (data) => {
    const newAutomation = {
      id: Date.now(),
      ...data,
      active: false,
      runs: 0,
      lastRun: 'manual trigger',
    };

    setAutomations(prev => [newAutomation, ...prev]);

    notify('Automation created (UI simulation)');
    setOpen(false);
    reset();
  };

  return (
    <Layout title="Automation">

      {/* HEADER */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="body2" sx={{ color: '#64748b' }}>
          {automations.filter(a => a.active).length} active system automations
        </Typography>

        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => setOpen(true)}
        >
          New Automation
        </Button>
      </Box>

      {/* AUTOMATION GRID */}
      <Grid container spacing={2.5}>
        {automations.map((auto) => {
          const trigColor = triggerColors[auto.trigger] || '#6366f1';

          return (
            <Grid item xs={12} md={6} key={auto.id}>

              <Card sx={{ borderLeft: `3px solid ${auto.active ? trigColor : '#475569'}` }}>

                <CardContent sx={{ p: 2.5 }}>

                  {/* TITLE + SWITCH */}
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1.5 }}>

                    <Typography sx={{ color: '#f1f5f9', fontWeight: 700 }}>
                      {auto.name}
                    </Typography>

                    <Switch
                      size="small"
                      checked={auto.active}
                      onChange={() => toggle(auto.id)}
                    />

                  </Box>

                  {/* FLOW VISUAL (IMPORTANT FOR ASSIGNMENT) */}
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 2 }}>

                    <Chip
                      label={`⚡ ${auto.trigger}`}
                      size="small"
                      sx={{
                        background: `${trigColor}20`,
                        color: trigColor,
                      }}
                    />

                    <Typography sx={{ color: '#475569' }}>→</Typography>

                    <Chip
                      label={`✉ ${auto.action}`}
                      size="small"
                      sx={{
                        background: 'rgba(16,185,129,0.1)',
                        color: '#10b981',
                      }}
                    />

                  </Box>

                  <Divider sx={{ mb: 1.5 }} />

                  {/* STATS */}
                  <Box sx={{ display: 'flex', gap: 3 }}>

                    <Box>
                      <Typography sx={{ color: trigColor, fontWeight: 800 }}>
                        {auto.runs}
                      </Typography>
                      <Typography variant="caption">Runs</Typography>
                    </Box>

                    <Box>
                      <Typography sx={{ color: '#94a3b8' }}>
                        {auto.lastRun}
                      </Typography>
                      <Typography variant="caption">Last Run</Typography>
                    </Box>

                    <Chip
                      label={auto.active ? 'Active' : 'Paused'}
                      size="small"
                      color={auto.active ? 'success' : 'default'}
                    />

                  </Box>

                </CardContent>

              </Card>

            </Grid>
          );
        })}
      </Grid>

      {/* CREATE AUTOMATION MODAL */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">

        <DialogTitle>Create Automation</DialogTitle>

        <DialogContent sx={{ pt: 2 }}>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>

            {/* NAME */}
            <TextField
              label="Automation Name"
              fullWidth
              {...register('name', { required: true })}
              error={!!errors.name}
            />

            {/* TRIGGER */}
            <FormControl fullWidth>
              <InputLabel>Trigger</InputLabel>

              <Controller
                name="trigger"
                control={control}
                defaultValue="subscriber_joins_list"
                render={({ field }) => (
                  <Select {...field} label="Trigger">
                    {Object.keys(triggerColors).map(t => (
                      <MenuItem key={t} value={t}>
                        {t}
                      </MenuItem>
                    ))}
                  </Select>
                )}
              />
            </FormControl>

            {/* ACTION */}
            <FormControl fullWidth>
              <InputLabel>Action</InputLabel>

              <Controller
                name="action"
                control={control}
                defaultValue="send_email"
                render={({ field }) => (
                  <Select {...field} label="Action">
                    <MenuItem value="send_email">Send Email</MenuItem>
                    <MenuItem value="track_click_stats">Track Clicks</MenuItem>
                    <MenuItem value="add_tag">Add Tag</MenuItem>
                  </Select>
                )}
              />
            </FormControl>

          </Box>

        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>

          <Button variant="contained" onClick={handleSubmit(onSubmit)}>
            Create
          </Button>
        </DialogActions>

      </Dialog>

    </Layout>
  );
}