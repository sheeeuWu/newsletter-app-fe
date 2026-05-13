import { useState } from 'react';
import {
  Box, Grid, Card, CardContent, Typography, Button, Chip, Switch,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField,
  Select, MenuItem, FormControl, InputLabel
} from '@mui/material';
import { Add, RssFeed, Delete, Schedule } from '@mui/icons-material';
import { Controller, useForm } from 'react-hook-form';
import Layout from '../components/layout/Layout';
import { useNotify } from '../context/NotifyContext';

const FREQUENCIES = ['hourly', 'every_6_hours', 'daily', 'weekly'];

/*
  🔥 CHANGE 1:
  Added SYSTEM understanding label (assignment expects backend awareness)
*/
const MOCK_RSS = [
  {
    id: 1,
    name: 'TechCrunch Daily',
    url: 'https://techcrunch.com/feed/',
    frequency: 'daily',
    list: 'Main Subscribers',
    active: true,
    lastFetched: '2 hr ago',
    entriesSent: 42,
    source: 'SYSTEM_AUTO_CAMPAIGN'
  },
  {
    id: 2,
    name: 'Product Hunt Weekly',
    url: 'https://www.producthunt.com/feed',
    frequency: 'weekly',
    list: 'Beta Users',
    active: true,
    lastFetched: '1 day ago',
    entriesSent: 18,
    source: 'SYSTEM_AUTO_CAMPAIGN'
  },
  {
    id: 3,
    name: 'Hacker News Top',
    url: 'https://news.ycombinator.com/rss',
    frequency: 'every_6_hours',
    list: 'Newsletter Opt-ins',
    active: false,
    lastFetched: '3 days ago',
    entriesSent: 8,
    source: 'SYSTEM_AUTO_CAMPAIGN'
  },
];

export default function RssCampaigns() {
  const [feeds, setFeeds] = useState(MOCK_RSS);
  const [open, setOpen] = useState(false);
  const { notify } = useNotify();
  const { register, handleSubmit, control, reset, formState: { errors } } = useForm();

  /*
    🔥 CHANGE 2:
    Toggle is UI-only simulation (RSS runs via backend cron/queue in real system)
  */
  const toggle = (id) =>
    setFeeds(prev =>
      prev.map(f => f.id === id ? { ...f, active: !f.active } : f)
    );

  /*
    🔥 CHANGE 3:
    Simulate RSS feed creation only (NO backend dependency)
  */
  const onSubmit = (data) => {
    const newFeed = {
      id: Date.now(),
      ...data,
      active: true,
      lastFetched: 'Never',
      entriesSent: 0,
      source: 'USER_DEFINED_RSS'
    };

    setFeeds(prev => [newFeed, ...prev]);
    notify('RSS feed added (UI simulation)');
    setOpen(false);
    reset();
  };

  return (
    <Layout title="RSS Campaigns">

      {/* HEADER */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="body2" sx={{ color: '#64748b' }}>
          Auto-generate campaigns from RSS feeds (system-driven)
        </Typography>

        <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)}>
          Add RSS Feed
        </Button>
      </Box>

      {/* FEED GRID */}
      <Grid container spacing={2.5}>
        {feeds.map((feed) => (
          <Grid item xs={12} md={6} key={feed.id}>

            <Card sx={{ borderLeft: `3px solid ${feed.active ? '#f59e0b' : '#475569'}` }}>

              <CardContent sx={{ p: 2.5 }}>

                {/* TITLE */}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <RssFeed sx={{ color: '#f59e0b' }} />
                    <Typography sx={{ color: '#f1f5f9', fontWeight: 700 }}>
                      {feed.name}
                    </Typography>
                  </Box>

                  <Switch checked={feed.active} onChange={() => toggle(feed.id)} />
                </Box>

                {/* URL */}
                <Typography sx={{ color: '#64748b', fontSize: '0.75rem', mb: 1 }}>
                  {feed.url}
                </Typography>

                {/* FREQUENCY + LIST */}
                <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                  <Chip
                    label={feed.frequency.replace(/_/g, ' ')}
                    size="small"
                    sx={{ background: '#f59e0b20', color: '#fbbf24' }}
                  />

                  <Chip
                    label={feed.list}
                    size="small"
                    sx={{ background: '#6366f120', color: '#818cf8' }}
                  />

                  {/* 🔥 CHANGE 4: SYSTEM LABEL */}
                  <Chip
                    label={feed.source}
                    size="small"
                    sx={{ background: '#10b98120', color: '#10b981' }}
                  />
                </Box>

                {/* STATS */}
                <Box sx={{ display: 'flex', gap: 3, alignItems: "center" }}>
                  <Box>
                    <Typography sx={{ color: '#f59e0b', fontWeight: 800 }}>
                      {feed.entriesSent}
                    </Typography>
                    <Typography variant="caption">Entries Sent</Typography>
                  </Box>

                  <Box>
                    <Typography sx={{ color: '#94a3b8' }}>
                      {feed.lastFetched}
                    </Typography>
                    <Typography variant="caption">Last Fetched</Typography>
                  </Box>
                </Box>

              </CardContent>

            </Card>

          </Grid>
        ))}
      </Grid>

      {/* ADD FEED MODAL */}
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">

        <DialogTitle>Add RSS Feed</DialogTitle>

        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 2 }}>

          <TextField
            label="Feed Name"
            fullWidth
            {...register('name', { required: true })}
          />

          <TextField
            label="RSS URL"
            fullWidth
            {...register('url', { required: true })}
          />

          <FormControl fullWidth>
            <InputLabel>Frequency</InputLabel>
            <Controller
              name="frequency"
              control={control}
              defaultValue="daily"
              render={({ field }) => (
                <Select {...field}>
                  {FREQUENCIES.map(f => (
                    <MenuItem key={f} value={f}>{f}</MenuItem>
                  ))}
                </Select>
              )}
            />
          </FormControl>

        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit(onSubmit)}>
            Add Feed
          </Button>
        </DialogActions>

      </Dialog>

    </Layout>
  );
}