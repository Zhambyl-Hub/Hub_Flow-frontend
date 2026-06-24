import {
  type RouteConfig,
  index,
  layout,
  prefix,
  route,
} from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  layout("routes/auth/auth_layout.tsx", [
    route("login", "routes/auth/login.tsx"),
    route("register", "routes/auth/register.tsx"),
  ]),
  ...prefix("dashboard", [
    layout("routes/dashboard/dashboard_layout.tsx", [
      index("routes/dashboard/dashboard.tsx"),
      route("cohorts", "routes/dashboard/cohorts/cohorts.tsx"),
      route("cohorts/my", "routes/dashboard/cohorts/my_cohorts.tsx"),
      route("cohorts/:id", "routes/dashboard/cohorts/cohort_detail.tsx"),
      route("teams", "routes/dashboard/teams/teams.tsx"),
      route("teams/:id", "routes/dashboard/teams/team_detail.tsx"),
      route("notifications", "routes/dashboard/notifications/notifications.tsx"),
      route("profile", "routes/dashboard/profile/profile.tsx"),
      route("admin/users", "routes/dashboard/admin/users.tsx"),
    ]),
  ]),
] satisfies RouteConfig;
