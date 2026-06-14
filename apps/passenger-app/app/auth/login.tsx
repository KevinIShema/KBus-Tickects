import { router } from "expo-router";

const handleLogin = () => {
  // TODO: validate login
  router.replace("/(tabs)");
  router.replace("/tabs/search");
};

