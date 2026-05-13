import { useState } from "react";
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  CircularProgress,
  InputAdornment,
  IconButton,
  Alert,
  Link,
} from "@mui/material";
import {
  Email,
  Lock,
  Visibility,
  VisibilityOff,
  AutoAwesome,
} from "@mui/icons-material";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useAuth } from "../context/AuthContext";
import { useNotify } from "../context/NotifyContext";

const schema = yup.object({
  email: yup.string().email("Invalid email").required("Email required"),
  password: yup
    .string()
    .matches(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
      "Password must contain uppercase, lowercase, number and symbol",
    )
    .required("Password required"),
});

export default function Login() {
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const { notify } = useNotify();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) });

  const onSubmit = async (data) => {
    setLoading(true);
    setError("");
    try {
      await login(data);
      notify("Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background:
          "radial-gradient(ellipse at 50% 0%, rgba(99,102,241,0.15) 0%, #0a0a0f 60%)",
        p: 2,
      }}
    >
      {/* Background grid */}
      <Box
        sx={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          backgroundImage:
            "linear-gradient(rgba(99,102,241,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(99,102,241,0.05) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <Box
        sx={{ position: "relative", zIndex: 1, width: "100%", maxWidth: 420 }}
      >
        {/* Logo */}
        <Box sx={{ textAlign: "center", mb: 4 }}>
          <Box
            sx={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: 56,
              height: 56,
              background: "linear-gradient(135deg, #6366f1, #06b6d4)",
              borderRadius: 3,
              mb: 2,
              boxShadow: "0 0 40px rgba(99,102,241,0.4)",
            }}
          >
            <AutoAwesome sx={{ color: "#fff", fontSize: 24 }} />
          </Box>
          <Typography variant="h4" sx={{ color: "#f1f5f9", fontWeight: 800 }}>
            MailFlow
          </Typography>
          <Typography variant="body2" sx={{ color: "#64748b", mt: 0.5 }}>
            Newsletter Platform
          </Typography>
        </Box>

        <Card sx={{ boxShadow: "0 25px 50px rgba(0,0,0,0.5)" }}>
          <CardContent sx={{ p: 4 }}>
            <Typography
              variant="h5"
              sx={{ color: "#f1f5f9", fontWeight: 700, mb: 0.5 }}
            >
              Welcome Back
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748b", mb: 3 }}>
              Sign in to your account to continue
            </Typography>

            <form onSubmit={handleSubmit(onSubmit)}>
              {error && (
                <Alert
                  severity="error"
                  sx={{
                    mb: 2,
                    background: "rgba(239,68,68,0.1)",
                    color: "#fca5a5",
                  }}
                >
                  {error}
                </Alert>
              )}

              <TextField
                label="Email Address"
                type="email"
                fullWidth
                error={!!errors.email}
                helperText={errors.email?.message}
                slotProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Email sx={{ color: "#64748b", fontSize: 18 }} />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2 }}
                {...register("email")}
              />
              <TextField
                label="Password"
                type={showPass ? "text" : "password"}
                fullWidth
                {...register("password")}
                error={!!errors.password}
                helperText={errors.password?.message}
                slotProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Lock sx={{ color: "#64748b", fontSize: 18 }} />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        size="small"
                        onClick={() => setShowPass((p) => !p)}
                        sx={{ color: "#64748b" }}
                      >
                        {showPass ? (
                          <VisibilityOff fontSize="small" />
                        ) : (
                          <Visibility fontSize="small" />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 1 }}
              />

              <Box sx={{ textAlign: "right", mb: 2 }}>
                <Link component={RouterLink} to="#">
                  Forgot your Password?
                </Link>
              </Box>

              <Button fullWidth variant="contained" type="submit">
                {loading ? <CircularProgress size={20} /> : "Sign In"}
              </Button>
            </form>

            <Box sx={{ mt: 3, textAlign: "center" }}>
              <Typography variant="body2">
                Don't have an account?{" "}
                <Link component={RouterLink} to="/signup">
                  Sign Up
                </Link>
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Box>
    </Box>
  );
}
