import { Box } from '@mui/material';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function Layout({ children, title }) {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', background: '#0a0a0f' }}>
      <Sidebar />
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <TopBar title={title} />
        <Box
          component="main"
          sx={{
            flex: 1,
            p: 3,
            overflowY: 'auto',
            background: 'radial-gradient(ellipse at 20% 20%, rgba(99,102,241,0.04) 0%, transparent 60%)',
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
