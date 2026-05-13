import { useState } from 'react';
import {
  AppBar, Toolbar, Typography, Box, IconButton, Badge,
  InputBase, Avatar, Menu, MenuItem, Divider, Chip,
} from '@mui/material';
import {
  Search, Notifications, Settings, Logout, KeyboardArrowDown,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function TopBar({ title }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        background: 'rgba(10,10,15,0.8)',
        backdropFilter: 'blur(20px)',
        borderBottom: '1px solid rgba(99,102,241,0.1)',
        borderRadius: 0,
      }}
    >
      <Toolbar sx={{ gap: 2 }}>
        <Typography variant="h5" sx={{ fontWeight: 700, color: '#f1f5f9', flex: 1 }}>
          {title}
        </Typography>

        {/* Search */}
        <Box sx={{
          display: 'flex', alignItems: 'center', gap: 1,
          background: 'rgba(255,255,255,0.04)',
          border: '1px solid rgba(99,102,241,0.2)',
          borderRadius: 2, px: 2, py: 0.5,
          '&:focus-within': { border: '1px solid rgba(99,102,241,0.5)' },
        }}>
          <Search sx={{ color: '#64748b', fontSize: 18 }} />
          <InputBase
            placeholder="Search…"
            sx={{ color: '#94a3b8', fontSize: '0.875rem', width: 200 }}
          />
        </Box>

        {/* Notifications */}
        <IconButton sx={{ color: '#64748b', '&:hover': { color: '#818cf8' } }}>
          <Badge badgeContent={3} color="primary">
            <Notifications />
          </Badge>
        </IconButton>

        {/* User menu */}
        <Box
          sx={{ display: 'flex', alignItems: 'center', gap: 1, cursor: 'pointer' }}
          onClick={(e) => setAnchorEl(e.currentTarget)}
        >
          <Avatar sx={{ width: 32, height: 32, background: 'linear-gradient(135deg,#6366f1,#06b6d4)', fontSize: 13 }}>
            {user?.name?.[0] || 'U'}
          </Avatar>
          <KeyboardArrowDown sx={{ color: '#64748b', fontSize: 18 }} />
        </Box>

        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={() => setAnchorEl(null)}
          PaperProps={{
            sx: {
              background: '#13131a', border: '1px solid rgba(99,102,241,0.2)',
              borderRadius: 2, mt: 1, minWidth: 200,
            },
          }}
        >
          <Box sx={{ px: 2, py: 1.5 }}>
            <Typography variant="subtitle2" sx={{ color: '#f1f5f9', fontWeight: 600 }}>
              {'Admin'}
            </Typography>
            <Typography variant="caption" sx={{ color: '#64748b' }}>{user?.email}</Typography>
          </Box>
          <Divider sx={{ borderColor: 'rgba(99,102,241,0.1)' }} />
          <MenuItem onClick={() => { navigate('/settings'); setAnchorEl(null); }}
            sx={{ color: '#94a3b8', gap: 1, '&:hover': { background: 'rgba(99,102,241,0.1)' } }}>
            <Settings fontSize="small" /> Settings
          </MenuItem>
          <MenuItem onClick={() => { logout(); setAnchorEl(null); }}
            sx={{ color: '#ef4444', gap: 1, '&:hover': { background: 'rgba(239,68,68,0.1)' } }}>
            <Logout fontSize="small" /> Logout
          </MenuItem>
        </Menu>
      </Toolbar>
    </AppBar>
  );
}
