import { loadmenu } from './dashboard.js';

export function loadHome() {
  const content = document.getElementById("content");
  content.innerHTML = "";

  const left = document.createElement("div");
  left.className = "left";

  const title = document.createElement("h1");
  title.textContent = "Welcome into your To-Do-List";

  const button = document.createElement("button");
  button.id ="menuBtn";
  button.textContent = "View your Dashboard";
  button.addEventListener('click', () => loadmenu());

  // Ajouter les éléments à la card principale
  left.appendChild(title);
  left.appendChild(button);

  content.appendChild(left);
}
