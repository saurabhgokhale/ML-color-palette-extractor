const fs = require("fs");
const path = require("path");

const src  = path.resolve(__dirname, "../../model");
const dest = path.resolve(__dirname, "../public/model");

if (!fs.existsSync(src)) {
  console.error("ERROR: ../model/ directory not found. Run the notebook first.");
  process.exit(1);
}

fs.mkdirSync(dest, { recursive: true });
fs.cpSync(src, dest, { recursive: true });
console.log("Copied model artifacts to public/model/");
