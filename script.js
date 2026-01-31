const form = document.querySelector("#form");
const input = document.querySelector("#username");
const resultado = document.querySelector("#resultado");
const favoritosDiv = document.querySelector("#favoritos");

let favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];

// BUSCA USUÁRIO
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const username = input.value.trim();
  if (!username) return;

  resultado.innerHTML = `<div class="skeleton"></div>`;

  try {
    const userResponse = await fetch(`https://api.github.com/users/${username}`);
    if (!userResponse.ok) throw new Error("Usuário não encontrado");

    const user = await userResponse.json();

    const repoResponse = await fetch(user.repos_url);
    const repos = await repoResponse.json();

    renderUsuario(user, repos);
  } catch (error) {
    resultado.innerHTML = `<p>❌ ${error.message}</p>`;
  }
});

// RENDERIZA USUÁRIO
function renderUsuario(user, repos) {
  resultado.innerHTML = `
    <div class="card">
      <img src="${user.avatar_url}" alt="Avatar">
      <h2>${user.name || user.login}</h2>
      <p>${user.bio || "Usuário sem bio"}</p>

      <button onclick="favoritar('${user.login}')">⭐ Favoritar</button>

      <h3>📦 Repositórios</h3>
      <ul>
        ${repos
          .slice(0, 5)
          .map(
            repo =>
              `<li>
                <a href="${repo.html_url}" target="_blank">${repo.name}</a>
              </li>`
          )
          .join("")}
      </ul>
    </div>
  `;
}

// FAVORITAR
function favoritar(username) {
  if (!favoritos.includes(username)) {
    favoritos.push(username);
    localStorage.setItem("favoritos", JSON.stringify(favoritos));
    renderFavoritos();
  }
}

// RENDER FAVORITOS
function renderFavoritos() {
  favoritosDiv.innerHTML = "";

  favoritos.forEach(user => {
    const div = document.createElement("div");
    div.className = "favorito";
    div.textContent = user;

    div.addEventListener("click", () => {
      input.value = user;
      form.dispatchEvent(new Event("submit"));
    });

    favoritosDiv.appendChild(div);
  });
}

renderFavoritos();
