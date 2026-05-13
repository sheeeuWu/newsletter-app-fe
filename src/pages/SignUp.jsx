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
  Link,
} from "@mui/material";
import { Visibility, VisibilityOff } from "@mui/icons-material";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useAuth } from "../context/AuthContext";
import { useNotify } from "../context/NotifyContext";

const schema = yup.object({
  fullName: yup.string().required("Full name required"),
  email: yup.string().email("Invalid email").required(),
  password: yup
    .string()
    .required("Password required")
    .min(8, "Minimum 8 characters")
    .matches(/[A-Z]/, "Must contain uppercase letter")
    .matches(/[a-z]/, "Must contain lowercase letter")
    .matches(/[0-9]/, "Must contain a number")
    .matches(/[@$!%*?&]/, "Must contain a special character"),
});

export default function Signup() {
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const { register: registerUser } = useAuth();
  const { notify } = useNotify();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ resolver: yupResolver(schema) });

  //password check
  const password = watch("password") || "";

  const rules = {
    length: password.length >= 8,
    uppercase: /[A-Z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[@$!%*?&]/.test(password),
  };

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      await registerUser({
        ...data,
        organizationId: "00000000-0000-0000-0000-000000000000",
      });

      notify("Account created!");
      navigate("/login");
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

      <Card sx={{ width: 420 }}>
        <CardContent sx={{ p: 4 }}>
          <Typography variant="h5">Create Your Account</Typography>
          <Typography variant="body2" sx={{ mb: 3 }}>
            Join thousands of professionals today
          </Typography>

          <form onSubmit={handleSubmit(onSubmit)}>
            <TextField
              fullWidth
              label="Full Name"
              {...register("fullName")}
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Email Address"
              {...register("email")}
              sx={{ mb: 2 }}
            />

            <TextField
              fullWidth
              label="Password"
              type={showPass ? "text" : "password"}
              {...register("password")}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPass((p) => !p)}
                      edge="end"
                      sx={{ color: "#64748b" }}
                    >
                      {showPass ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
              sx={{ mb: 2 }}
            />

            <Box sx={{ mt: 1, mb: 2 }}>
              <Typography
                variant="caption"
                sx={{ display: "block", color: "#94a3b8" }}
              >
                Password must contain:
              </Typography>

              <Box
                sx={{
                  mt: 1,
                  mb: 2,
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: 1,
                }}
              >
                <Typography
                  variant="caption"
                  sx={{
                    color: rules.length ? "green" : "gray",
                    display: "block",
                  }}
                >
                  {rules.length ? "✔" : "•"} 8+ characters
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    color: rules.uppercase ? "green" : "gray",
                    display: "block",
                  }}
                >
                  {rules.uppercase ? "✔" : "•"} 1 uppercase letter
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    color: rules.number ? "green" : "gray",
                    display: "block",
                  }}
                >
                  {rules.number ? "✔" : "•"} 1 number
                </Typography>

                <Typography
                  variant="caption"
                  sx={{
                    color: rules.special ? "green" : "gray",
                    display: "block",
                  }}
                >
                  {rules.special ? "✔" : "•"} 1 special character (@$!%*?&)
                </Typography>
              </Box>
            </Box>

            <Button fullWidth variant="contained" type="submit">
              {loading ? <CircularProgress size={20} /> : "Create Account"}
            </Button>
          </form>

          <Box sx={{ mt: 3, textAlign: "center" }}>
            <Typography variant="body2">
              Already have an account?{" "}
              <Link component={RouterLink} to="/login">
                Sign In
              </Link>
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}
