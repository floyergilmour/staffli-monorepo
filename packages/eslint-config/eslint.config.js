import prettier from "eslint-config-prettier"; // Add this line
import createConfig from "./create-config.js";

export default createConfig(
  ...prettier, // Add this line - it should be last to override other formatting rules
);
