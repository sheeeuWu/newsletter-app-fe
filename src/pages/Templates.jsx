import { useState, useEffect } from 'react';
import {
  Box, Grid, Card, CardContent, CardActions, Typography, Button,
  Chip, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Tooltip, Divider, CircularProgress,
} from '@mui/material';
import { Add, Edit, Delete, ContentCopy, Visibility, Email, Send } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import Layout from '../components/layout/Layout';
import { useNotify } from '../context/NotifyContext';
import { emailsAPI } from '../api';

const STORAGE_KEY = 'mailflow_templates';

const STARTER_HTML = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    body { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; }
    .header { background: #6366f1; color: white; padding: 30px; text-align: center; }
    .content { padding: 30px; }
    .footer { background: #f1f5f9; padding: 20px; text-align: center; font-size: 12px; }
    .btn { background: #6366f1; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; }
  </style>
</head>
<body>
  <div class="header">
    <h1>{{company_name}}</h1>
    <p>{{header_text}}</p>
  </div>
  <div class="content">
    <h2>Hello {{subscriber_name}},</h2>
    <p>{{email_body}}</p>
    <a href="{{cta_url}}" class="btn">{{cta_text}}</a>
  </div>
  <div class="footer">
    <p>You're receiving this because you subscribed to our newsletter.</p>
    <p><a href="{{unsubscribe_url}}">Unsubscribe</a></p>
  </div>
</body>
</html>`;

const CARD_COLORS = ['#6366f1', '#06b6d4', '#f59e0b', '#10b981', '#ec4899', '#8b5cf6'];

const loadTemplates = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch { return []; }
};

const saveTemplates = (templates) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
};

function TemplateCard({ template, onEdit, onDelete, onDuplicate, onTestSend }) {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{
        height: 140,
        background: `linear-gradient(135deg, ${template.preview}20, ${template.preview}08)`,
        borderBottom: `1px solid ${template.preview}30`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative',
      }}>
        <Email sx={{ fontSize: 48, color: template.preview, opacity: 0.5 }} />
        <Chip label={template.category || 'General'} size="small" sx={{
          position: 'absolute', top: 10, right: 10,
          background: `${template.preview}20`, color: template.preview,
          height: 22, fontSize: '0.65rem',
        }} />
      </Box>

      <CardContent sx={{ p: 2, flex: 1 }}>
        <Typography variant="subtitle1" sx={{ color: '#f1f5f9', fontWeight: 700, mb: 0.5 }}>
          {template.name}
        </Typography>
        <Typography variant="caption" sx={{ color: '#64748b' }}>
          Modified {template.lastModified} · Used {template.uses}x
        </Typography>
      </CardContent>

      <Divider sx={{ borderColor: 'rgba(99,102,241,0.08)' }} />

      <CardActions sx={{ p: 1.5, gap: 0.5 }}>
        <Button size="small" startIcon={<Edit />} onClick={() => onEdit(template)}
          sx={{ color: '#818cf8', fontSize: '0.75rem' }}>Edit</Button>
        <Button size="small" startIcon={<ContentCopy />} onClick={() => onDuplicate(template)}
          sx={{ color: '#64748b', fontSize: '0.75rem' }}>Clone</Button>
        <Tooltip title="Test Send">
          <IconButton size="small" sx={{ color: '#64748b', '&:hover': { color: '#10b981' } }}
            onClick={() => onTestSend(template)}>
            <Send fontSize="small" />
          </IconButton>
        </Tooltip>
        <Box flex={1} />
        <Tooltip title="Delete">
          <IconButton size="small" sx={{ color: '#475569', '&:hover': { color: '#ef4444' } }}
            onClick={() => onDelete(template.id)}>
            <Delete fontSize="small" />
          </IconButton>
        </Tooltip>
      </CardActions>
    </Card>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function Templates() {
  const [templates, setTemplates] = useState(loadTemplates);
  const [open, setOpen]           = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [htmlContent, setHtmlContent] = useState(STARTER_HTML);
  const [previewMode, setPreviewMode] = useState(false);

  // Test Send dialog
  const [sendOpen, setSendOpen]     = useState(false);
  const [sendTarget, setSendTarget] = useState(null);
  const [sending, setSending]       = useState(false);

  const { notify } = useNotify();

  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const {
    register: regSend,
    handleSubmit: handleSendSubmit,
    reset: resetSend,
    formState: { errors: sendErrors },
  } = useForm();

  // Persist to localStorage whenever templates change
  useEffect(() => {
    saveTemplates(templates);
  }, [templates]);


  const openCreate = () => {
    setEditTarget(null);
    setHtmlContent(STARTER_HTML);
    setPreviewMode(false);
    reset({ name: '', category: '' });
    setOpen(true);
  };

  const openEdit = (t) => {
    setEditTarget(t);
    setHtmlContent(t.htmlContent || STARTER_HTML);
    setPreviewMode(false);
    reset({ name: t.name, category: t.category });
    setOpen(true);
  };

  const onSubmit = (data) => {
    if (editTarget) {
      // UPDATE 
      setTemplates(prev => prev.map(t =>
        t.id === editTarget.id
          ? { ...t, name: data.name, category: data.category, htmlContent, lastModified: new Date().toLocaleDateString() }
          : t
      ));
      notify('Template updated');
    } else {
      // CREATE
      const newTemplate = {
        id: Date.now(),
        name: data.name,
        category: data.category || 'General',
        htmlContent,
        lastModified: new Date().toLocaleDateString(),
        preview: CARD_COLORS[templates.length % CARD_COLORS.length],
        uses: 0,
      };
      setTemplates(prev => [newTemplate, ...prev]);
      notify('Template created');
    }
    // Clear form and close
    reset({ name: '', category: '' });
    setHtmlContent(STARTER_HTML);
    setPreviewMode(false);
    setOpen(false);
  };

  const handleDuplicate = (t) => {
    const clone = {
      ...t,
      id: Date.now(),
      name: `${t.name} (Copy)`,
      uses: 0,
      lastModified: new Date().toLocaleDateString(),
    };
    setTemplates(prev => [clone, ...prev]);
    notify('Template duplicated');
  };

  const handleDelete = (id) => {
    setTemplates(prev => prev.filter(t => t.id !== id));
    notify('Template deleted');
  };


  const openTestSend = (template) => {
    setSendTarget(template);
    resetSend({ to: '', subject: template.name });
    setSendOpen(true);
  };

  const onSendSubmit = handleSendSubmit(async (data) => {
    setSending(true);
    try {
      await emailsAPI.send({
        to:      data.to,
        subject: data.subject,
        text:    sendTarget.htmlContent || STARTER_HTML,
      });
      // Increment uses count
      setTemplates(prev => prev.map(t =>
        t.id === sendTarget.id ? { ...t, uses: (t.uses || 0) + 1 } : t
      ));
      notify(`Test email sent to ${data.to}`);
      setSendOpen(false);
    } catch (e) {
      const msg = e.response?.data?.message || 'Failed to send email';
      notify(msg, 'error');
    } finally {
      setSending(false);
    }
  });


  return (
    <Layout title="Templates">
      <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
        <Typography variant="body2" sx={{ color: '#64748b' }}>{templates.length} templates</Typography>
        <Button variant="contained" startIcon={<Add />} onClick={openCreate}>New Template</Button>
      </Box>

      {templates.length === 0 && (
        <Card sx={{ p: 6, textAlign: 'center' }}>
          <Email sx={{ fontSize: 56, color: '#2d2d3a', mb: 2 }} />
          <Typography variant="h6" sx={{ color: '#475569', mb: 1 }}>No templates yet</Typography>
          <Button variant="contained" startIcon={<Add />} onClick={openCreate}>Create Template</Button>
        </Card>
      )}

      <Grid container spacing={2.5}>
        {templates.map((t) => (
          <Grid item xs={12} sm={6} md={4} lg={3} key={t.id}>
            <TemplateCard
              template={t}
              onEdit={openEdit}
              onDelete={handleDelete}
              onDuplicate={handleDuplicate}
              onTestSend={openTestSend}
            />
          </Grid>
        ))}
      </Grid>

      {/* ── Create / Edit Dialog ── */}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        maxWidth="lg"
        fullWidth
        PaperProps={{ sx: { background: '#13131a', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 3, height: '90vh' } }}
      >
        <DialogTitle sx={{ color: '#f1f5f9', display: 'flex', alignItems: 'center', gap: 2 }}>
          {editTarget ? 'Edit Template' : 'Create Template'}
          <Box flex={1} />
          <Button
            size="small"
            variant={previewMode ? 'contained' : 'outlined'}
            startIcon={<Visibility />}
            onClick={() => setPreviewMode(p => !p)}
            sx={{ borderColor: 'rgba(99,102,241,0.3)', color: previewMode ? '#fff' : '#818cf8' }}
          >
            {previewMode ? 'Edit' : 'Preview'}
          </Button>
        </DialogTitle>

        {/* Scrollable content */}
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, overflowY: 'auto'}}>
          <Box sx={{ display: 'flex', gap: 2, paddingTop: 1 }}>
            <TextField
              label="Template Name"
              size="small"
              sx={{ flex: 1 }}
              {...register('name', { required: 'Name is required' })}
              error={!!errors.name}
              helperText={errors.name?.message}
            />
            <TextField
              label="Category"
              size="small"
              sx={{ width: 200 }}
              {...register('category')}
            />
          </Box>

          {/* Editor / Preview */}
          <Box sx={{ flex: 1, minHeight: 280, border: '1px solid rgba(99,102,241,0.15)', borderRadius: 2, overflow: 'hidden'}}>
            {previewMode ? (
              <Box
                component="iframe"
                srcDoc={htmlContent}
                sx={{ width: '100%', height: '100%', minHeight: 400, border: 'none', borderRadius: 2, background: '#fff' }}
                sandbox="allow-same-origin"
              />
            ) : (
              <TextField
                multiline
                fullWidth
                value={htmlContent}
                onChange={(e) => setHtmlContent(e.target.value)}
                sx={{
                  '& .MuiInputBase-root': {
                    alignItems: 'flex-start',
                    fontFamily: 'monospace',
                    fontSize: '0.8rem',
                    background: '#0a0a0f',
                    borderRadius: 2,
                    overflowY: 'auto',
                    maxHeight: 400,
                  },
                  '& fieldset': { border: 'none' },
                }}
              />
            )}
          </Box>

          <Typography variant="caption" sx={{ color: '#64748b' }}>
            Merge tags: {'{{subscriber_name}}'}, {'{{subscriber_email}}'}, {'{{unsubscribe_url}}'}, {'{{company_name}}'}
          </Typography>
        </DialogContent>

        <DialogActions sx={{ p: 2.5, pt: 0 }}>
          <Button onClick={() => setOpen(false)} sx={{ color: '#64748b' }}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit(onSubmit)}>
            {editTarget ? 'Update Template' : 'Create Template'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ── Test Send Dialog ── */}
      <Dialog
        open={sendOpen}
        onClose={() => setSendOpen(false)}
        maxWidth="xs"
        fullWidth
        PaperProps={{ sx: { background: '#13131a', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 3 } }}
      >
        <DialogTitle sx={{ color: '#f1f5f9', pb: 1 }}>
          Test Send — {sendTarget?.name}
        </DialogTitle>
        <DialogContent sx={{ pt: '16px !important' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Send To *"
              size="small"
              fullWidth
              placeholder="recipient@example.com"
              {...regSend('to', { required: 'Email is required' })}
              error={!!sendErrors.to}
              helperText={sendErrors.to?.message}
            />
            <TextField
              label="Subject *"
              size="small"
              fullWidth
              {...regSend('subject', { required: 'Subject is required' })}
              error={!!sendErrors.subject}
              helperText={sendErrors.subject?.message}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 0 }}>
          <Button onClick={() => setSendOpen(false)} sx={{ color: '#64748b' }}>Cancel</Button>
          <Button
            variant="contained"
            startIcon={sending ? <CircularProgress size={16} color="inherit" /> : <Send />}
            disabled={sending}
            onClick={handleSendSubmit(onSendSubmit)}
            sx={{ background: 'linear-gradient(135deg,#10b981,#059669)', '&:hover': { background: '#059669' } }}
          >
            {sending ? 'Sending…' : 'Send'}
          </Button>
        </DialogActions>
      </Dialog>
    </Layout>
  );
}