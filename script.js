const projectsContainer = document.getElementById('projects');
const readmeContainer = document.getElementById('readme');

fetch('https://api.github.com/repos/s4m256/s4m256/readme', {
  headers: { 'Accept': 'application/vnd.github.v3.raw' }
})
  .then(res => res.ok ? res.text() : Promise.reject())
  .then(markdown => fetch('https://api.github.com/markdown', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text: markdown, mode: 'gfm' })
  }))
  .then(res => res.ok ? res.text() : Promise.reject())
  .then(html => {
    const temp = document.createElement('div');
    temp.innerHTML = html;

    temp.querySelectorAll('img').forEach(img => {
      let src = img.getAttribute('src');
      if (!src) return;

      if (src.includes('github.com/s4m256/s4m256/blob/')) {
        src = src.replace(
          'github.com/s4m256/s4m256/blob/',
          'raw.githubusercontent.com/s4m256/s4m256/'
        );
      }

      if (src.startsWith('/')) {
        img.src = 'https://raw.githubusercontent.com/s4m256/s4m256/main' + src;
      } else if (!src.startsWith('http')) {
        img.src = 'https://raw.githubusercontent.com/s4m256/s4m256/main/' + src;
      } else {
        img.src = src;
      }
    });

    const htmlWithReadme = temp.innerHTML;
    const logosHTML = ` <div style="display:flex; gap:16px; margin-top:12px; justify-content:flex-start;">
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg" alt="C++" height="50" />
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg" alt="Python" height="50" />
      <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" alt="JavaScript" height="50" />
    </div>`;

    readmeContainer.innerHTML = htmlWithReadme.replace(/I code with/i, match => match + logosHTML);
  })
  .catch(() => {
    readmeContainer.textContent = 'No README found.';
  });

fetch('https://api.github.com/users/s4m256/repos')
  .then(res => res.json())
  .then(repos => {
    repos
      .filter(repo => !repo.fork && repo.name !== 's4m256' && repo.name !== 'personal-website')
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at))
      .forEach(repo => {
        const card = document.createElement('div');
        card.className = 'card';

        card.innerHTML = `
          <h3>${repo.name.replace(/[_-]+/g, ' ')}</h3>
          <p>${repo.description || 'No description provided.'}</p>
          <a href="${repo.html_url}" target="_blank">View on GitHub →</a>
        `;

        projectsContainer.appendChild(card);
      });
  })
  .catch(() => {
    projectsContainer.innerHTML = '<p>Failed to load projects.</p>';
  });
