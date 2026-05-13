import { createContext, useContext, useState, useCallback } from 'react';
import { Snackbar, Alert } from '@mui/material';

const NotifyContext = createContext(null);

export const NotifyProvider = ({ children }) => {
  const [snack, setSnack] = useState({ open: false, msg: '', severity: 'success' });

  const notify = useCallback((msg, severity = 'success') => {
    setSnack({ open: true, msg, severity });
  }, []);

  const close = () => setSnack((s) => ({ ...s, open: false }));

  return (
    <NotifyContext.Provider value={{ notify }}>
      {children}
      <Snackbar
        open={snack.open}
        autoHideDuration={4000}
        onClose={close}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={close} severity={snack.severity} variant="filled" sx={{ borderRadius: 2 }}>
          {snack.msg}
        </Alert>
      </Snackbar>
    </NotifyContext.Provider>
  );
};

export const useNotify = () => useContext(NotifyContext);
