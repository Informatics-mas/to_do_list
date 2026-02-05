// src/index.js
import "./styles.css";

import { loadHome } from "./home.js";
import  { loadmenu } from "./dashboard.js";

document.getElementById("homeBtn")
  .addEventListener("click", loadHome);

document.getElementById("menuBtn")
  .addEventListener("click", loadmenu);

document.getElementById("aboutBtn")
  .addEventListener("click", loadmenu);

// page par défaut
loadHome();